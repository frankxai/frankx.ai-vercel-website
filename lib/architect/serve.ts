import { gateway } from 'ai'
import type { z } from 'zod'

import programs from '@/data/affiliate/programs.json'
import { getOutboundLink } from '@/data/outbound-links'
import { createRedisClient } from '@/lib/redis-client'
import { redisRestConfig } from '@/lib/redis-env'
import { recordsFromPrograms } from '@/lib/tools/record'

import { admitCall, isSameOrigin, readBody } from './guard'
import { openOfferIds, resolveOffer } from './offers'

const DEFAULT_MODEL = 'anthropic/claude-sonnet-5.6'

const redisConfig = redisRestConfig()
export const counter = redisConfig.url && redisConfig.token ? createRedisClient(redisConfig) : null
export const deployed = Boolean(process.env.VERCEL)
const records = recordsFromPrograms(programs.programs)
const outbound = (slug: string) => getOutboundLink(slug)?.destination

export const refuse = (status: number, reason: 'closed' | 'slow-down' | 'invalid') =>
  Response.json({ reason }, { status, headers: { 'Cache-Control': 'no-store' } })

/** The checks every architect route makes before it spends anything. */
export async function readInput<Schema extends z.ZodType>(request: Request, schema: Schema, maxBytes: number):
Promise<{ input: z.infer<Schema> } | { refused: Response }> {
  if (!isSameOrigin(request.headers)) return { refused: refuse(403, 'invalid') }

  // On Vercel the gateway signs in with the deployment's own identity.
  const canCallModel = Boolean(process.env.AI_GATEWAY_API_KEY || process.env.VERCEL)
  if (process.env.ARCHITECT_ENABLED === 'false' || !canCallModel) return { refused: refuse(503, 'closed') }

  const body = await readBody(request, maxBytes)
  if (body === null) return { refused: refuse(413, 'invalid') }
  let json: unknown
  try {
    json = JSON.parse(body)
  } catch {
    return { refused: refuse(400, 'invalid') }
  }
  const parsed = schema.safeParse(json)
  return parsed.success ? { input: parsed.data } : { refused: refuse(400, 'invalid') }
}

export const modelSettings = () => ({
  model: gateway(process.env.ARCHITECT_MODEL || DEFAULT_MODEL),
  offerIds: openOfferIds(records, outbound),
  resolve: (id: string) => resolveOffer(id, records, outbound),
  admitCall: () => admitCall({ counter, deployed }),
  providerOptions: {
    gateway: { disallowPromptTraining: true },
    anthropic: { effort: 'low' },
  },
})

/** Newline-delimited JSON, one event per line. */
export function streamEvents(events: AsyncGenerator<unknown>) {
  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { value, done } = await events.next()
        if (done) controller.close()
        else controller.enqueue(encoder.encode(`${JSON.stringify(value)}\n`))
      } catch (error) {
        // The message can quote the visitor, so only the kind of failure is logged.
        console.error('AI Architect failed:', error instanceof Error ? error.name : 'unknown')
        controller.enqueue(encoder.encode(`${JSON.stringify({ type: 'error' })}\n`))
        controller.close()
      }
    },
    async cancel() {
      await events.return(undefined)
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
