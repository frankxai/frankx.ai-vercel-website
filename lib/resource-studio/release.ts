/**
 * The founder's switch for the studio on frankx.ai. Merging the code changes nothing in
 * production: /resources keeps its current page and the new pages return 404 until
 * RESOURCE_STUDIO_OPEN=true is set. The paid sessions have their own switch, SESSION_OFFERS_OPEN.
 */
export function studioOpen(env: Record<string, string | undefined> = process.env): boolean {
  if (env.RESOURCE_STUDIO_OPEN === 'true') return true
  if (env.VERCEL_ENV) return env.VERCEL_ENV !== 'production'
  return env.NODE_ENV !== 'production'
}
