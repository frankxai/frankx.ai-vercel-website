import { readBodyWithinBytes } from '@/lib/agent-studio/feedback'
import { liveGate } from '@/lib/agent-studio/live-gate'
import { buildSampleRun, isScenarioId, SCENARIO_IDS, toEventStream } from '@/lib/agent-studio/sample-run'
import { getClientIdentifier, mcpRatelimit } from '@/lib/ratelimit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 10

const MAX_BODY_BYTES = 1024

function problem(status: number, code: string, detail: string, extra: Record<string, unknown> = {}): Response {
  return Response.json(
    { code, detail, ...extra },
    { status, headers: { 'content-type': 'application/problem+json', 'cache-control': 'no-store' } },
  )
}

/**
 * AG-UI event stream for /agent-studio. Every run is a scripted sample: no model is called, no
 * tool is executed and nothing is stored. The live gate is read so the response can say why a
 * live run did not happen; it is closed in this release whatever the environment holds.
 */
export async function POST(request: Request): Promise<Response> {
  const { success } = await mcpRatelimit.limit(`agui:ip:${getClientIdentifier(request)}`)
  if (!success) {
    return problem(429, 'rate_limited', 'Too many runs. Try again in a minute.')
  }

  const read = await readBodyWithinBytes(request, MAX_BODY_BYTES)
  if (!read.ok) return problem(413, 'body_too_large', 'Send only a scenario id.')

  let body: unknown
  try {
    body = JSON.parse(read.text)
  } catch {
    return problem(400, 'invalid_json', 'Send a JSON object with a scenario id.')
  }

  const scenario = body && typeof body === 'object' && !Array.isArray(body) ? (body as { scenario?: unknown }).scenario : undefined
  if (!isScenarioId(scenario)) {
    return problem(400, 'unknown_scenario', 'Pick one of the listed scenarios.', { scenarios: [...SCENARIO_IDS] })
  }

  const gate = liveGate(process.env)
  return new Response(toEventStream(buildSampleRun(scenario)), {
    status: 200,
    headers: {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-store',
      'x-agent-studio-mode': 'sample',
      // Never "open" in this release; see lib/agent-studio/live-gate.ts.
      'x-agent-studio-live': gate.open ? 'open' : gate.reason,
    },
  })
}

export function GET(): Response {
  return Response.json(
    {
      name: 'FrankX agent studio',
      protocol: 'AG-UI over server-sent events',
      method: 'POST',
      mode: 'sample',
      scenarios: [...SCENARIO_IDS],
      note: 'Every run is a scripted sample. No model is called and no tool is executed.',
      page: 'https://www.frankx.ai/agent-studio',
    },
    { headers: { 'cache-control': 'public, max-age=300' } },
  )
}
