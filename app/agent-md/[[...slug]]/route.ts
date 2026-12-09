import { htmlToMarkdown } from '@/lib/agent-ready'

export const dynamic = 'force-dynamic'

/**
 * The markdown surface. Middleware rewrites here when a request carries
 * Accept: text/markdown. We fetch our own page as HTML with a distinct Accept
 * so this never loops, then distil it.
 */
export async function GET(request: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params
  const url = new URL(request.url)
  const path = '/' + (slug && slug.length ? slug.join('/') : '')
  const target = new URL(path + (url.search || ''), url.origin)

  const res = await fetch(target, {
    headers: { accept: 'text/html', 'user-agent': 'StarlightMarkdown/1.0' },
    cache: 'no-store',
  })
  if (!res.ok) {
    return new Response(`# Not found

The page ${path} returned ${res.status} as HTML and has no markdown rendering.
`, {
      status: 404,
      headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
    })
  }

  const html = await res.text()
  const title = (html.match(/<title[^>]*>([^<]{1,200})/i) || [])[1]?.trim() || null
  const md = htmlToMarkdown(html, { title, url: target.toString() })

  return new Response(md, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
      Vary: 'Accept',
    },
  })
}
