/**
 * Validation for a correction sent from /agent-studio. Nothing here stores anything:
 * the route answers `persisted: false` until a reviewed feedback table exists.
 */

export const RATINGS = ['worked', 'missed'] as const
export const SCOPES = ['run', 'step'] as const
export const REASONS = [
  'wrong-tool',
  'wrong-arguments',
  'stopped-too-early',
  'made-something-up',
  'too-slow',
  'right-tool',
  'clear-result',
  'other',
] as const

export const NOTE_MAX = 500
export const MAX_REASONS = 3
export const MAX_BODY_BYTES = 4096

export type ReadBodyResult =
  | { ok: true; text: string; bytes: number }
  | { ok: false; code: 'body_too_large' }

/**
 * Reads a request body while enforcing a strict UTF-8 byte cap during streaming
 * (plus a Content-Length pre-check), never counting UTF-16 code units after buffering.
 */
export async function readBodyWithinBytes(request: Request, maxBytes: number): Promise<ReadBodyResult> {
  const declaredRaw = request.headers.get('content-length')
  if (declaredRaw !== null) {
    const declared = Number(declaredRaw)
    if (Number.isFinite(declared) && declared > maxBytes) {
      return { ok: false, code: 'body_too_large' }
    }
  }

  if (!request.body) {
    const text = await request.text()
    const bytes = Buffer.byteLength(text, 'utf8')
    return bytes > maxBytes ? { ok: false, code: 'body_too_large' } : { ok: true, text, bytes }
  }

  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let totalBytes = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      if (!value) continue
      totalBytes += value.byteLength
      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => undefined)
        return { ok: false, code: 'body_too_large' }
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }

  const combined = new Uint8Array(totalBytes)
  let offset = 0
  for (const chunk of chunks) {
    combined.set(chunk, offset)
    offset += chunk.byteLength
  }
  const text = new TextDecoder('utf-8').decode(combined)
  const verifiedBytes = Buffer.byteLength(text, 'utf8')
  if (verifiedBytes > maxBytes) return { ok: false, code: 'body_too_large' }
  return { ok: true, text, bytes: verifiedBytes }
}

export type Feedback = {
  runId: string
  rating: (typeof RATINGS)[number]
  scope: (typeof SCOPES)[number]
  reasons: Array<(typeof REASONS)[number]>
  note: string
}

export type FeedbackIssue = { field: string; message: string }

export type FeedbackResult =
  | { ok: true; feedback: Feedback }
  | { ok: false; code: 'invalid_feedback' | 'credential_like_text'; issues: FeedbackIssue[] }

export type FeedbackOutcome =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'checked'; reason: string }
  | { kind: 'refused'; messages: string[] }
  | { kind: 'failed' }

export type FeedbackRequestTracker = {
  seqRef: { current: number }
  abortRef: { current: AbortController | null }
}

/** Cancels and invalidates any in-flight feedback submission. */
export function cancelPendingFeedback(tracker: FeedbackRequestTracker): void {
  tracker.seqRef.current += 1
  tracker.abortRef.current?.abort()
  tracker.abortRef.current = null
}

/**
 * Submits one correction guarded by a monotonic sequence number and AbortController so
 * an out-of-order earlier response, an edit, a close, a run switch or unmount can never
 * overwrite newer drawer state.
 */
export async function submitFeedbackRequest(
  tracker: FeedbackRequestTracker,
  payload: { runId: string; rating: string; scope: 'run'; reasons: string[]; note: string },
  onOutcome: (outcome: FeedbackOutcome) => void,
  send: (url: string, init: RequestInit) => Promise<Response>,
): Promise<void> {
  const seq = ++tracker.seqRef.current
  tracker.abortRef.current?.abort()
  const controller = new AbortController()
  tracker.abortRef.current = controller
  onOutcome({ kind: 'sending' })
  try {
    const response = await send('/api/agent/learning-feedback', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
    if (seq !== tracker.seqRef.current) return
    const body = (await response.json()) as { accepted?: boolean; reason?: string; issues?: Array<{ message: string }> }
    if (seq !== tracker.seqRef.current) return
    if (response.ok && body.accepted) onOutcome({ kind: 'checked', reason: body.reason ?? 'Checked.' })
    else onOutcome({ kind: 'refused', messages: body.issues?.map((issue) => issue.message) ?? ['The correction was refused.'] })
  } catch {
    if (seq !== tracker.seqRef.current || controller.signal.aborted) return
    onOutcome({ kind: 'failed' })
  } finally {
    if (tracker.abortRef.current === controller) tracker.abortRef.current = null
  }
}

// Only sample runs exist, so only their ids are accepted.
const RUN_ID = /^sample_[a-f0-9]{12}$/

/**
 * Shapes that look like a secret. A note is free text typed by a visitor, so a pasted key is the
 * realistic accident. The rules are deliberately broad: refusing a harmless long token costs one
 * retry, keeping a real one costs a rotation.
 */
const CREDENTIAL_SHAPES: ReadonlyArray<{ name: string; pattern: RegExp }> = [
  { name: 'provider key prefix', pattern: /\b(?:sk|pk|rk)[-_][A-Za-z0-9_-]{16,}/ },
  { name: 'platform token prefix', pattern: /\b(?:gh[pousr]|github_pat|glpat|xox[abprs]|shp[a-z]{2})[-_][A-Za-z0-9_-]{16,}/ },
  { name: 'cloud access key id', pattern: /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/ },
  { name: 'bearer token', pattern: /\bbearer\s+[A-Za-z0-9._~+/-]{20,}/i },
  { name: 'signed token', pattern: /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/ },
  { name: 'private key block', pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: 'assigned secret', pattern: /\b(?:api[_-]?key|secret|token|password|passwd)\s*[:=]\s*\S{8,}/i },
  { name: 'long opaque string', pattern: /\b(?=[A-Za-z0-9_-]*[0-9])(?=[A-Za-z0-9_-]*[A-Za-z])[A-Za-z0-9_-]{40,}\b/ },
]

/** The name of the first matching shape, never the matched text. */
export function credentialShape(text: string): string | null {
  return CREDENTIAL_SHAPES.find(({ pattern }) => pattern.test(text))?.name ?? null
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value)
}

export function validateFeedback(input: unknown): FeedbackResult {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, code: 'invalid_feedback', issues: [{ field: 'body', message: 'Send a JSON object.' }] }
  }
  const { runId, rating, scope, reasons = [], note = '', ...unknown } = input as Record<string, unknown>
  const issues: FeedbackIssue[] = []

  for (const field of Object.keys(unknown)) issues.push({ field, message: 'Unknown field.' })
  if (typeof runId !== 'string' || !RUN_ID.test(runId)) issues.push({ field: 'runId', message: 'Use the run id shown in the studio.' })
  if (!oneOf(rating, RATINGS)) issues.push({ field: 'rating', message: `Use one of: ${RATINGS.join(', ')}.` })
  if (!oneOf(scope, SCOPES)) issues.push({ field: 'scope', message: `Use one of: ${SCOPES.join(', ')}.` })

  const reasonList = Array.isArray(reasons) ? reasons : null
  if (!reasonList || reasonList.length > MAX_REASONS || !reasonList.every((reason) => oneOf(reason, REASONS)) || new Set(reasonList).size !== reasonList.length) {
    issues.push({ field: 'reasons', message: `Pick up to ${MAX_REASONS} different reasons from the list.` })
  }
  if (typeof note !== 'string' || note.length > NOTE_MAX) {
    issues.push({ field: 'note', message: `Keep the note to ${NOTE_MAX} characters.` })
  }
  if (issues.length) return { ok: false, code: 'invalid_feedback', issues }

  const shape = credentialShape(note as string)
  if (shape) {
    return {
      ok: false,
      code: 'credential_like_text',
      issues: [{ field: 'note', message: `The note looks like it contains a credential (${shape}). Remove it and send again. Nothing was kept.` }],
    }
  }

  return {
    ok: true,
    feedback: {
      runId: runId as string,
      rating: rating as Feedback['rating'],
      scope: scope as Feedback['scope'],
      reasons: reasonList as Feedback['reasons'],
      note: (note as string).trim(),
    },
  }
}
