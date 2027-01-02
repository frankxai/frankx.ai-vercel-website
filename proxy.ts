import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { routeOwnsMarkdown, wantsMarkdownNotFound } from '@/lib/agent-not-found'
import { isProtectedRoute, isSelfGatedPage } from '@/lib/agent-ready/protected'

// Pages that have a /de/ version available
const deAvailablePages = ['/valentines-day']


export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Apex host, when it reaches the app, permanently consolidates on www.
  // Live 307s today are issued by the Vercel domain setting, which this
  // branch cannot change. See docs/seo-aeo-week1.md.
  if (request.nextUrl.hostname === 'frankx.ai') {
    const url = request.nextUrl.clone()
    url.hostname = 'www.frankx.ai'
    url.protocol = 'https:'
    return NextResponse.redirect(url, 308)
  }

  const varyByAccept = (response: NextResponse): NextResponse => {
    const vary = response.headers.get('vary')
    if (!vary) response.headers.set('vary', 'Accept')
    else if (!/\baccept\b/i.test(vary)) response.headers.set('vary', `${vary}, Accept`)
    return response
  }

  // ─── 0. /links → /linktree redirect ─────────────────────
  if (pathname === '/links') {
    const url = request.nextUrl.clone()
    url.pathname = '/linktree'
    return NextResponse.redirect(url, 301)
  }

  // ─── 1. /md Markdown endpoint (terminal rewrite) ──────────
  if (pathname.endsWith('/md') && pathname !== '/md') {
    const contentPath = pathname.slice(0, -3)
    const url = request.nextUrl.clone()
    url.pathname = '/api/md'
    url.searchParams.set('path', contentPath)
    return NextResponse.rewrite(url)
  }

  // ─── 1b. Agent content negotiation ────────────────────────
  // A request that accepts markdown gets the same page as markdown, distilled
  // from its own HTML by /agent-md. Runs before the language-banner early return
  // so an explicit markdown request is never answered with HTML. Protected paths
  // are excluded so the session gate handles them and no signed-in page leaks
  // through the cookie-less internal fetch.
  if (
    (request.method === 'GET' || request.method === 'HEAD') &&
    wantsMarkdownNotFound(request.headers.get('accept')) &&
    !routeOwnsMarkdown(pathname) &&
    !isProtectedRoute(pathname) &&
    !isSelfGatedPage(pathname) &&
    !pathname.startsWith('/agent-md') &&
    !pathname.startsWith('/.well-known') &&
    !/\.[a-z0-9]{2,5}$/i.test(pathname)
  ) {
    const url = request.nextUrl.clone()
    url.pathname = `/agent-md${pathname === '/' ? '' : pathname}`
    return NextResponse.rewrite(url)
  }

  // ─── 2. German language detection (pass-through) ──────────
  if (deAvailablePages.includes(pathname)) {
    const acceptLang = request.headers.get('accept-language') || ''
    const prefersGerman = /de(?:-[A-Z]{2})?/i.test(acceptLang)
    const hasLangPref = request.cookies.get('lang-pref')

    if (prefersGerman && !hasLangPref) {
      const response = NextResponse.next()
      response.cookies.set('x-show-lang-banner', 'de', {
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
      })
      response.headers.set('x-pathname', pathname)
      return varyByAccept(response)
    }
  }

  // ─── 3. Auth protection (existing) ────────────────────────
  // The protected path list and the /agent-md prefix handling live in
  // lib/agent-ready/protected.ts so the markdown route applies the same gate.
  if (isProtectedRoute(pathname)) {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    if (!token) {
      const signInUrl = new URL('/auth/signin', request.url)
      signInUrl.searchParams.set('callbackUrl', request.url)
      return NextResponse.redirect(signInUrl)
    }
  }

  // ─── 4. Forward pathname for soft-404 routing ──────────────
  // The 404 page (app/not-found.tsx) runs server-side fuzzy match against
  // data/route-index.json to suggest the most likely intended page. It needs
  // the requested pathname, which Next.js doesn't expose to server components
  // by default — so we forward it via header.
  const response = NextResponse.next()
  response.headers.set('x-pathname', pathname)
  // Markdown negotiation varies on Accept; shared caches must key on it too or
  // they can reuse a cached HTML response for a text/markdown request.
  return varyByAccept(response)
}

export const config = {
  // Match all paths except API routes, static files, and Next.js internals.
  // Auth-gated paths (/dashboard, /admin, /api/dashboard, /api/leads, /api/admin) and
  // language/redirect logic still trigger via the explicit checks inside
  // the proxy function above — they don't need to be in the matcher.
  //
  // Exceptions:
  //   - /api/dashboard, /api/leads, /api/admin stay protected via explicit matcher entries
  //   - everything under /api/* (except those three), static assets, and Next
  //     internals are excluded for perf reasons.
  matcher: [
    '/api/dashboard/:path*',
    '/api/leads/:path*',
    '/api/admin/:path*',
    // `.*` rather than `.+`: the homepage `/` is included so markdown negotiation
    // works there too. Every branch above is inert on `/` except that rewrite.
    '/((?!api/|_next/static|_next/image|_next/data|favicon.ico|robots.txt|sitemap.xml|llms.txt|llms-full.txt|images/|fonts/).*)',
  ],
}
