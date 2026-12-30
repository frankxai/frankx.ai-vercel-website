/**
 * The single auth-gate path list for the proxy and the /agent-md markdown route.
 * /agent-md/<path> is judged as the page <path> it represents, so a direct request
 * to /agent-md/dashboard cannot bypass the session gate on /dashboard.
 */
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

// Endpoints that enforce their own ADMIN_SECRET header/body check stay out of the session gate.
const selfGatedApiPaths = ['/api/admin/upload', '/api/admin/verify']

// Exact-segment match: startsWith alone would also catch a future public route
// like /admin-settings or /dashboard-assets.
const matchesPath = (pathname: string, path: string): boolean =>
  pathname === path || pathname.startsWith(`${path}/`)

export function isProtectedRoute(pathname: string): boolean {
  const target =
    pathname === '/agent-md'
      ? '/'
      : pathname.startsWith('/agent-md/')
        ? pathname.slice('/agent-md'.length)
        : pathname

  // This exact, public-safe discussion draft is unlisted rather than session-private.
  // Preserve authentication for every other proposal and all descendant paths.
  if (target === '/partnerships/proposal/uva-rec-impact') return false
  if (selfGatedApiPaths.some((path) => matchesPath(target, path))) return false
  return protectedPaths.some((path) => matchesPath(target, path))
}

/**
 * Pages under /ops verify an ADMIN_SECRET header themselves; the internal
 * markdown fetch never carries it, so negotiation must leave them alone.
 */
export function isSelfGatedPage(pathname: string): boolean {
  const target = pathname === '/agent-md' ? '/' : pathname.startsWith('/agent-md/') ? pathname.slice('/agent-md'.length) : pathname
  return target === '/ops' || target.startsWith('/ops/')
}
