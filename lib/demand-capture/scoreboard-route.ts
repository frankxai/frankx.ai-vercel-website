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
}

const NO_STORE = { 'Cache-Control': 'no-store' }

const sameToken = (given: string, expected: string) => {
  // Hash both sides so the comparison is fixed-length and does not leak length.
  const a = createHash('sha256').update(given).digest()
  const b = createHash('sha256').update(expected).digest()
  return timingSafeEqual(a, b)
}

export function createScoreboardRoute({
  products,
  token,
  kvConfig = redisRestConfig,
  fetchImpl = fetch,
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
      })
      const body = (await res.json().catch(() => ({}))) as { result?: unknown; error?: unknown }
      // Upstash reports a refused database as HTTP 200 with a single { error } object.
      if (!res.ok || (body && typeof body === 'object' && 'error' in body && body.error)) {
        console.error(`[waitlist/scoreboard] store refused the read (${res.status})`)
        return reply({ error: 'Scoreboard read failed' }, 502)
      }

      const raw = body.result
      const values: unknown[] = Array.isArray(raw)
        ? raw.filter((_, index) => index % 2 === 1)
        : raw && typeof raw === 'object'
          ? Object.values(raw as Record<string, unknown>)
          : []
      const { signals, skipped } = parseSignals(values)
      if (skipped) console.error(`[waitlist/scoreboard] skipped ${skipped} malformed stored row(s)`)

      return new Response(toMarkdown(product.id, tally(signals)), {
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
