import { createLocalLimiter } from '@/lib/local-ratelimit'
import {
  CompileError,
  ENGINE_VERSION,
  MAX_CONSTRAINTS,
  MAX_FIELD_CHARS,
  MAX_INTENTION_CHARS,
  TARGETS,
  TARGET_LAYOUTS,
  compilePrompt,
  type CompileInput,
} from '@/lib/prompt-engine'
import { getClientIdentifier } from '@/lib/ratelimit'

// Open by design: no key, no account, any origin. The engine calls no model, so
// a request costs one function invocation. The limiter only stops a tight loop;
// it counts per serverless instance and is not a quota.
const REQUESTS_PER_MINUTE = 60
const MAX_BODY_BYTES = 32_768
const allow = createLocalLimiter(REQUESTS_PER_MINUTE, 60_000)

const HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Accept, Content-Type',
}

function json(body: unknown, status = 200, extra: HeadersInit = {}): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...HEADERS, ...extra } })
}

function problem(status: number, code: string, detail: string, extra: HeadersInit = {}): Response {
  return json({ error: { code, detail } }, status, extra)
}

const optionalString = (value: unknown): value is string | undefined => value === undefined || typeof value === 'string'

export function GET() {
  return json({
    name: 'Prompt engine',
    version: ENGINE_VERSION,
    description:
      'Turns a plain-language intention into a structured prompt. Deterministic: no model is called and the same input returns the same output. Nothing in the request is stored or logged.',
    request: {
      method: 'POST',
      contentType: 'application/json',
      body: {
        intention: `string, required, up to ${MAX_INTENTION_CHARS} characters`,
        target: `optional, one of: ${TARGETS.join(', ')}. Default claude.`,
        context: `optional string, up to ${MAX_FIELD_CHARS} characters`,
        audience: 'optional string',
        format: 'optional string',
        constraints: `optional array of strings, first ${MAX_CONSTRAINTS} used`,
        doneWhen: 'optional string',
      },
    },
    response: {
      prompt: 'The structured prompt. Parts you did not state appear as {{placeholders}}.',
      slots: 'The six parts with status stated or missing.',
      questions: 'One question per missing part.',
      variables: 'The placeholder names left in the prompt.',
      coverage: 'How many of the six parts were stated. It counts parts and does not rate quality.',
    },
    targets: TARGET_LAYOUTS,
    limits: `${REQUESTS_PER_MINUTE} requests per minute per address. A 429 means wait and retry.`,
    example: { intention: 'Write a cold email for busy founders. Keep it under 120 words.', target: 'claude' },
  })
}

export async function POST(request: Request) {
  if (!allow(getClientIdentifier(request))) {
    return problem(429, 'rate_limited', 'Too many requests. Wait a minute and retry.', { 'Retry-After': '60' })
  }

  const raw = await request.text()
  if (raw.length > MAX_BODY_BYTES) return problem(413, 'body_too_large', `The body limit is ${MAX_BODY_BYTES} bytes.`)

  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return problem(400, 'invalid_json', 'Send a JSON object with an "intention" string.')
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return problem(400, 'invalid_json', 'Send a JSON object with an "intention" string.')
  }

  const { intention, target, context, audience, format, constraints, doneWhen } = body as Record<string, unknown>
  const constraintsValid =
    constraints === undefined || (Array.isArray(constraints) && constraints.every((item) => typeof item === 'string'))
  if (
    typeof intention !== 'string' ||
    !optionalString(target) ||
    !optionalString(context) ||
    !optionalString(audience) ||
    !optionalString(format) ||
    !optionalString(doneWhen) ||
    !constraintsValid
  ) {
    return problem(
      400,
      'invalid_field',
      '"intention" must be a string. "target", "context", "audience", "format" and "doneWhen" must be strings when present. "constraints" must be an array of strings.',
    )
  }

  try {
    return json(compilePrompt({ intention, target, context, audience, format, constraints, doneWhen } as CompileInput))
  } catch (error) {
    if (error instanceof CompileError) return problem(400, error.code, error.message)
    throw error
  }
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: HEADERS })
}
