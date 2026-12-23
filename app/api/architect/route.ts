import { gateway } from 'ai'

import programs from '@/data/affiliate/programs.json'
import { getOutboundLink } from '@/data/outbound-links'
import { admitRetry, admitTurn, isSameOrigin } from '@/lib/architect/guard'
import { openOfferIds, resolveOffer } from '@/lib/architect/offers'
import { MAX_BODY_BYTES, requestSchema } from '@/lib/architect/schema'
import { runTurn } from '@/lib/architect/turn'
import { getClientIdentifier } from '@/lib/ratelimit'
import { createRedisClient } from '@/lib/redis-client'
import { redisRestConfig } from '@/lib/redis-env'
import { recordsFromPrograms } from '@/lib/tools/record'

export const maxDuration = 60

const DEFAULT_MODEL = 'anthropic/claude-sonnet-5.6'

const redisConfig = redisRestConfig()
const counter = redisConfig.url && redisConfig.token ? createRedisClient(redisConfig) : null
const records = recordsFromPrograms(programs.programs)
const outbound = (slug: string) => getOutboundLink(slug)?.destination

const refuse = (status: number, reason: 'closed' | 'slow-down' | 'invalid') =>
  Response.json({ reason }, { status, headers: { 'Cache-Control': 'no-store' } })

export async function POST(request: Request) {
  if (!isSameOrigin(request.headers)) return refuse(403, 'invalid')

  // On Vercel the gateway signs in with the deployment's own identity.
  const canCallModel = Boolean(process.env.AI_GATEWAY_API_KEY || process.env.VERCEL)
  if (process.env.ARCHITECT_ENABLED === 'false' || !canCallModel) return refuse(503, 'closed')

  const body = await request.text()
  if (body.length > MAX_BODY_BYTES) return refuse(413, 'invalid')
  let input: unknown
  try {
    input = JSON.parse(body)
  } catch {
    return refuse(400, 'invalid')
  }
  const parsed = requestSchema.safeParse(input)
  if (!parsed.success) return refuse(400, 'invalid')

  const deployed = Boolean(process.env.VERCEL)
  const admitted = await admitTurn({
    counter,
    deployed,
    visitor: getClientIdentifier(request),
  })
  if (admitted !== 'ok') return refuse(admitted === 'closed' ? 503 : 429, admitted)

  const turn = runTurn({
    model: gateway(process.env.ARCHITECT_MODEL || DEFAULT_MODEL),
    entries: parsed.data.entries,
    offerIds: openOfferIds(records, outbound),
    resolve: id => resolveOffer(id, records, outbound),
    admitRetry: () => admitRetry({ counter, deployed }),
    providerOptions: {
      gateway: { disallowPromptTraining: true },
      anthropic: { effort: 'low' },
    },
    abortSignal: request.signal,
  })

  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { value, done } = await turn.next()
        if (done) controller.close()
        else controller.enqueue(encoder.encode(`${JSON.stringify(value)}\n`))
      } catch (error) {
        // The message can quote the visitor, so only the kind of failure is logged.
        console.error('AI Architect turn failed:', error instanceof Error ? error.name : 'unknown')
        controller.enqueue(encoder.encode(`${JSON.stringify({ type: 'error' })}\n`))
        controller.close()
      }
    },
    async cancel() {
      await turn.return(undefined)
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-store, no-transform',
      'X-Accel-Buffering': 'no',
    },
  })
}
