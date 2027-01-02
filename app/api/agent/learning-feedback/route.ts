import { MAX_BODY_BYTES, readBodyWithinBytes, validateFeedback } from '@/lib/agent-studio/feedback'
import { getClientIdentifier, mcpRatelimit } from '@/lib/ratelimit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 10

const NO_STORE = { 'cache-control': 'no-store' }

function refuse(status: number, code: string, issues: Array<{ field: string; message: string }>): Response {
  return Response.json({ accepted: false, persisted: false, code, issues }, { status, headers: NO_STORE })
}

/**
 * Receives a correction from /agent-studio, checks it, and keeps nothing. There is no feedback
 * table yet, so the honest answer is `persisted: false`. The note is never logged or echoed:
 * a visitor who pastes a key by accident must not find it in a response or a log line.
 */
export async function POST(request: Request): Promise<Response> {
  const { success } = await mcpRatelimit.limit(`feedback:ip:${getClientIdentifier(request)}`)
  if (!success) {
    return refuse(429, 'rate_limited', [{ field: 'body', message: 'Too many requests. Try again in a minute.' }])
  }

  const read = await readBodyWithinBytes(request, MAX_BODY_BYTES)
  if (!read.ok) {
    return refuse(413, 'body_too_large', [{ field: 'body', message: 'The request is larger than a correction needs.' }])
  }

  let body: unknown
  try {
    body = JSON.parse(read.text)
  } catch {
    return refuse(400, 'invalid_json', [{ field: 'body', message: 'Send a JSON object.' }])
  }

  const result = validateFeedback(body)
  if (!result.ok) return refuse(result.code === 'credential_like_text' ? 422 : 400, result.code, result.issues)

  const { runId, rating, scope, reasons, note } = result.feedback
  return Response.json(
    {
      accepted: true,
      persisted: false,
      reason: 'No feedback store is connected yet, so this correction was checked and then discarded.',
      received: { runId, rating, scope, reasons, noteLength: note.length },
    },
    { status: 200, headers: NO_STORE },
  )
}
