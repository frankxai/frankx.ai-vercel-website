import { readEvent } from '../../../lib/resource-studio/events.ts'
import { headFor, retiredRedirect } from '../../../lib/resource-studio/routes.ts'
import { passedAccess, type AccessConfig } from './access.ts'

type Env = AccessConfig & {
  /**
   * `private` serves signed-in people only. `retired` redirects to frankx.ai once the pages live
   * there. There is no public phase: opening this host needs a reviewed code change.
   */
  PHASE?: string
  ASSETS: { fetch(request: Request): Promise<Response> }
  EVENTS?: { writeDataPoint(point: { indexes: string[]; blobs: string[]; doubles: number[] }): void }
}

const SECURITY: Record<string, string> = {
  'x-robots-tag': headFor('home', 'experiment').robots,
  'content-security-policy':
    "default-src 'none'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'",
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-content-type-options': 'nosniff',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'cross-origin-opener-policy': 'same-origin',
  'strict-transport-security': 'max-age=31536000',
}
const MAX_EVENT_BYTES = 512

function withHeaders(response: Response, extra: Record<string, string> = {}): Response {
  const out = new Response(response.body, response)
  for (const [k, v] of Object.entries({ ...SECURITY, ...extra })) out.headers.set(k, v)
  return out
}
const plain = (status: number, text: string) => withHeaders(new Response(text, { status, headers: { 'content-type': 'text/plain; charset=utf-8' } }), { 'cache-control': 'no-store' })

async function recordEvent(request: Request, url: URL, env: Env): Promise<Response> {
  if (request.method !== 'POST') return plain(405, 'Method not allowed')
  if (request.headers.get('origin') !== url.origin) return plain(403, 'Forbidden')
  // Turn a large or unsized body away before reading it.
  if (Number(request.headers.get('content-length') ?? Infinity) > MAX_EVENT_BYTES) return plain(413, 'Too large')
  const body = await request.arrayBuffer()
  if (body.byteLength > MAX_EVENT_BYTES) return plain(413, 'Too large')
  let parsed: unknown = null
  try {
    parsed = JSON.parse(new TextDecoder().decode(body))
  } catch {
    return plain(400, 'Not an event')
  }
  const event = readEvent(parsed)
  if (!event) return plain(400, 'Not an event')
  // The event name and its listed values. No address, cookie, user agent or signed-in identity.
  env.EVENTS?.writeDataPoint({ indexes: [event.name], blobs: [event.name, JSON.stringify(event.props)], doubles: [1] })
  return withHeaders(new Response(null, { status: 204 }), { 'cache-control': 'no-store' })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (env.PHASE === 'retired') return Response.redirect(retiredRedirect(url.pathname), 301)
    if (env.PHASE !== 'private' || !(await passedAccess(request, env))) return plain(403, 'This site is private.')
    if (url.pathname === '/api/event') return recordEvent(request, url, env)
    if (request.method !== 'GET' && request.method !== 'HEAD') return plain(405, 'Method not allowed')

    const response = await env.ASSETS.fetch(request)
    const hashed = url.pathname.startsWith('/assets/') && response.status === 200
    return withHeaders(response, { 'cache-control': hashed ? 'private, max-age=31536000, immutable' : 'private, no-cache' })
  },
}
