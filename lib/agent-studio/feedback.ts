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
