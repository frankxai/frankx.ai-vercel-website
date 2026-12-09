import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { routeOwnsMarkdown, wantsMarkdownNotFound } from '@/lib/agent-not-found'

// Pages that have a /de/ version available
const deAvailablePages = ['/valentines-day']


export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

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

  // ─── 1b. Accept: text/markdown negotiation ────────────────
  // Unknown URLs only. /docs negotiates markdown in its own route handler;
  // rewriting it here answers "page not found" for a document that exists.
  if (
    pathname !== '/' &&
    !routeOwnsMarkdown(pathname) &&
    (request.method === 'GET' || request.method === 'HEAD') &&
    wantsMarkdownNotFound(request.headers.get('accept'))
  ) {
    const url = request.nextUrl.clone()
    url.pathname = '/api/md'
    url.searchParams.set('path', pathname)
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
      return response
    }
  }

  // ─── 3. Auth protection (existing) ────────────────────────
  // /api/admin/upload and /api/admin/verify implement their own ADMIN_SECRET
  // header/body check — they stay out of the session gate below.
  const selfGatedApiPaths = ['/api/admin/upload', '/api/admin/verify']
  const protectedPaths = [
    '/dashboard',
    '/admin',
    '/command-center',
    '/content-studio',
    '/api/dashboard',
    '/api/leads',
    '/api/admin',
    '/partnerships/proposal',
    '/partnerships/van-ede',
  ]
  // Exact-segment match — `startsWith` alone would also catch a future
  // public route like /admin-settings or /dashboard-assets.
  const matchesPath = (path: string) => pathname === path || pathname.startsWith(path + '/')
  // This exact, public-safe discussion draft is unlisted rather than session-private.
  // Preserve authentication for every other proposal and all descendant paths.
  const isPublicDiscussionDraft = pathname === '/partnerships/proposal/uva-rec-impact'
  const isProtectedRoute =
    !isPublicDiscussionDraft &&
    !selfGatedApiPaths.some(matchesPath) &&
    protectedPaths.some(matchesPath)

  if (isProtectedRoute) {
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
  // 5. Agent content negotiation: a request that asks for markdown gets the same
  // page as markdown, distilled from its own HTML by /agent-md. The branch above
  // already answers unknown URLs with the fuzzy-404 document, so reaching here
  // means the page exists and has passed the auth gate.
  if (
    (request.method === 'GET' || request.method === 'HEAD') &&
    wantsMarkdownNotFound(request.headers.get('accept')) &&
    !pathname.startsWith('/agent-md') &&
    !pathname.startsWith('/.well-known') &&
    !/\.[a-z0-9]{2,5}$/i.test(pathname)
  ) {
    const url = request.nextUrl.clone()
    url.pathname = `/agent-md${pathname === '/' ? '' : pathname}`
    return NextResponse.rewrite(url)
  }

  const response = NextResponse.next()
  response.headers.set('x-pathname', pathname)
  return response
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
    // `.+` rather than `.*`: the homepage `/` is left out. None of the branches above act on `/`
    // (markdown negotiation skips it, it is not gated or localised), so running the proxy there only
    // added a function invocation in front of a prerendered page.
    // `.*` rather than `.+`: the homepage `/` is included so markdown negotiation
    // works there too. Every branch above is inert on `/` except that rewrite.
    '/((?!api/|_next/static|_next/image|_next/data|favicon.ico|robots.txt|sitemap.xml|llms.txt|llms-full.txt|images/|fonts/).*)',
  ],
}
