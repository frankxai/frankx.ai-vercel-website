import { htmlToMarkdown, resolveAgentTarget } from '@/lib/agent-ready'
import { agentNotFoundResponse } from '@/lib/agent-not-found'
import { isProtectedRoute, isSelfGatedPage } from '@/lib/agent-ready/protected'
import { xMarkdownForPath } from '@/lib/x-drops-markdown'

export const dynamic = 'force-dynamic'

function markdown(body: string, status = 200, cache = 'no-store') {
  return new Response(body, {
    status,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': cache,
      Vary: 'Accept',
      // Alternate representation of the canonical HTML page: never index this URL,
      // including pages whose HTML layout sets noindex.
      'X-Robots-Tag': 'noindex',
    },
  })
}

/**
 * The markdown surface. Middleware rewrites here when a request carries
 * Accept: text/markdown. We fetch our own page as HTML with a distinct Accept
 * so this never loops, then distil it.
 *
 * Every fetch target is rebuilt from the request origin with validated,
 * encoded segments. Redirects are never followed or cached; protected routes
 * are never fetched from here (the session gate lives in proxy.ts).
 */
export async function GET(request: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params
  const url = new URL(request.url)
  const target = resolveAgentTarget(url.origin, slug, url.search)
  if (!target) {
    return markdown('# Bad request\n\nThe requested path is not a valid page address.\n', 400)
  }
  const path = target.pathname === '/' ? '/' : target.pathname.replace(/\/+$/, '')
  if (isProtectedRoute(path)) {
    return markdown(
      `# Not available\n\nThe page ${path} is not published as public markdown.\n`,
      404,
    )
  }
  if (isSelfGatedPage(path)) {
    return markdown(
      `# Not available\n\nThe page ${path} requires its own admin header and is not published as public markdown.\n`,
      404,
    )
  }

  // Drop pages are written from the catalog, so an agent gets the commands and
  // the prompt without the site navigation. Deep links (?drop=, ?post=) still
  // go through the page, which resolves them.
  const xMarkdown = target.search ? null : xMarkdownForPath(path)
  if (xMarkdown) return markdown(xMarkdown, 200, 'public, max-age=300')

  const res = await fetch(target, {
    headers: { accept: 'text/html', 'user-agent': 'StarlightMarkdown/1.0' },
    cache: 'no-store',
    redirect: 'manual',
  })
  if (res.status >= 300 && res.status < 400) {
    const headers = new Headers()
    const location = res.headers.get('location')
    if (location) headers.set('Location', location)
    const retryAfter = res.headers.get('retry-after')
    if (retryAfter) headers.set('Retry-After', retryAfter)
    headers.set('Cache-Control', 'no-store')
    try {
      await res.body?.cancel()
    } catch {
      /* body already consumed */
    }
    // Keep the redirect for the caller to follow; do not turn it into a 404.
    return new Response(null, { status: res.status, headers })
  }
  if (!res.ok) {
    try {
      await res.body?.cancel()
    } catch {
      /* body already consumed */
    }
    if (res.status === 404 || res.status === 410) {
      return agentNotFoundResponse(request.method, path)
    }
    return markdown(
      `# Upstream error\n\nThe page ${path} returned ${res.status}. Retry shortly rather than treating the page as missing.\n`,
      res.status,
    )
  }

  // Some routes on this site already serve non-HTML (JSON downloads, native
  // markdown). Pass those through unchanged instead of converting them.
  const contentType = res.headers.get('content-type') || ''
  if (!/text\/html/i.test(contentType)) {
    const body = await res.arrayBuffer()
    const headers = new Headers()
    for (const name of ['content-type', 'content-disposition', 'etag', 'last-modified', 'x-robots-tag']) {
      const value = res.headers.get(name)
      if (value) headers.set(name, value)
    }
    headers.set('Cache-Control', 'no-store')
    headers.set('Vary', 'Accept')
    return new Response(body, { status: res.status, headers })
  }

  const html = await res.text()
  const title = (html.match(/<title[^>]*>([^<]{1,200})/i) || [])[1]?.trim() || null
  const md = htmlToMarkdown(html, { title, url: target.toString() })

  return markdown(md, 200, 'public, max-age=300')
}
