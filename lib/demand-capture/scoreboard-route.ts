import { createHash, timingSafeEqual } from 'node:crypto'
import { parseSignals, tally, toMarkdown } from '../../scripts/waitlist/scoreboard-core.mjs'
import type { ProductConfig } from './handler.ts'
import { redisRestConfig } from '../redis-env.ts'

/**
 * Server-side waitlist scoreboard. The daily workflow calls this route with a
 * dedicated bearer token instead of holding a database credential: the Upstash
 * token stays in the app's environment, and the route only ever returns the
 * aggregate counts from scoreboard-core (never addresses or answer fields).
 */
type Options = {
  products: ProductConfig[]
  /** Dedicated read token. Defaults to WAITLIST_SCOREBOARD_TOKEN when omitted. */
  token?: string
  kvConfig?: () => { url: string; token: string }
  fetchImpl?: typeof fetch
  /** Upstash read timeout. The workflow curl gives up at 30 s, so this replies 502 first. */
  timeoutMs?: number
}

const NO_STORE = { 'Cache-Control': 'no-store' }

// Prefer a read-only Upstash token when the environment provides one; production
// currently has only the integration's writable token, which this route uses for
// the single fixed hgetall command rather than failing closed on a missing variant.
const defaultKvConfig = () => {
  const base = redisRestConfig()
  const readOnly = process.env.KV_REST_API_READ_ONLY_TOKEN || process.env.UPSTASH_REDIS_REST_READ_ONLY_TOKEN || ''
  return { url: base.url, token: readOnly || base.token }
}

const sameToken = (given: string, expected: string) => {
  // Hash both sides so the comparison is fixed-length and does not leak length.
  const a = createHash('sha256').update(given).digest()
  const b = createHash('sha256').update(expected).digest()
  return timingSafeEqual(a, b)
}

export function createScoreboardRoute({
  products,
  token,
  kvConfig = defaultKvConfig,
  fetchImpl = fetch,
  timeoutMs = 10_000,
}: Options) {
  const readToken = () => token ?? process.env.WAITLIST_SCOREBOARD_TOKEN ?? ''
  const reply = (body: unknown, status: number) => Response.json(body, { status, headers: NO_STORE })

  async function GET(req: Request) {
    const expected = readToken()
    if (!expected) return reply({ error: 'Service unavailable' }, 503)

    // Header only: never a query parameter, which would land in logs and history.
    const given = req.headers.get('authorization')?.match(/^Bearer\s+(.+)$/i)?.[1] ?? ''
    if (!given || !sameToken(given, expected)) return reply({ error: 'Unauthorized' }, 401)

    const requested = new URL(req.url).searchParams.get('productId') ?? products[0]?.id ?? ''
    const product = products.find((row) => row.id === requested)
    if (!product) return reply({ error: 'Unknown product' }, 404)

    const { url: kvUrl, token: kvToken } = kvConfig()
    if (!kvUrl || !kvToken) return reply({ error: 'Scoreboard store is not configured' }, 503)

    try {
      const res = await fetchImpl(kvUrl, {
        method: 'POST',
        headers: { Authorization: `Bearer ${kvToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(['hgetall', `waitlist:${product.id}:signals`]),
        cache: 'no-store',
        signal: AbortSignal.timeout(timeoutMs),
      })

      // Upstash reports a refused database as HTTP 200 with a single { error } object,
      // and a proxy or outage can return HTML or an empty object. None of those may be
      // mistaken for an empty waitlist.
      if (!res.ok) {
        console.error(`[waitlist/scoreboard] store answered HTTP ${res.status}`)
        return reply({ error: 'Scoreboard read failed' }, 502)
      }
      let body: unknown
      try {
        body = await res.json()
      } catch {
        console.error('[waitlist/scoreboard] store replied with non-JSON')
        return reply({ error: 'Scoreboard read failed' }, 502)
      }
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        console.error('[waitlist/scoreboard] store replied with an unexpected envelope')
        return reply({ error: 'Scoreboard read failed' }, 502)
      }
      if ('error' in body && (body as { error?: unknown }).error) {
        console.error('[waitlist/scoreboard] store refused the read')
        return reply({ error: 'Scoreboard read failed' }, 502)
      }
      if (!('result' in body)) {
        console.error('[waitlist/scoreboard] store reply had no result')
        return reply({ error: 'Scoreboard read failed' }, 502)
      }

      const raw = (body as { result?: unknown }).result
      let values: unknown[]
      if (raw === null || raw === undefined) {
        values = []
      } else if (Array.isArray(raw)) {
        values = raw.filter((_, index) => index % 2 === 1)
      } else if (typeof raw === 'object') {
        values = Object.values(raw as Record<string, unknown>)
      } else {
        console.error('[waitlist/scoreboard] store result had an unexpected shape')
        return reply({ error: 'Scoreboard read failed' }, 502)
      }

      const { signals, skipped } = parseSignals(values)
      if (skipped) console.error(`[waitlist/scoreboard] skipped ${skipped} malformed stored row(s)`)
      if (values.length > 0 && signals.length === 0) {
        console.error('[waitlist/scoreboard] every stored row was malformed')
        return reply({ error: 'Scoreboard read failed' }, 502)
      }

      return new Response(toMarkdown(product.id, tally(signals), { skipped }), {
        status: 200,
        headers: { ...NO_STORE, 'Content-Type': 'text/markdown; charset=utf-8' },
      })
    } catch (error) {
      console.error('[waitlist/scoreboard] read failed', error instanceof Error ? error.message : 'unknown')
      return reply({ error: 'Scoreboard read failed' }, 502)
    }
  }

  return { GET }
}
