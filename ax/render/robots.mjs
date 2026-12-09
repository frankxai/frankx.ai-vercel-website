/**
 * robots.txt for agents (AR-FIND-01).
 *
 * The spec's warning that matters here: a specific user-agent group overrides
 * the wildcard, so a permissive `*` does not rescue a stray `GPTBot: Disallow: /`
 * left over from an SEO template. We therefore emit the agent groups explicitly
 * in both directions instead of trusting a wildcard.
 */

export const TRAINING_BOTS = [
  'GPTBot',
  'ClaudeBot',
  'anthropic-ai',
  'Google-Extended',
  'CCBot',
  'Bytespider',
  'Applebot-Extended',
  'meta-externalagent',
  'cohere-ai',
  'Amazonbot',
]

/** Crawlers whose job is to index for search, or to fetch on a user's behalf. */
export const AGENT_READ_BOTS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'TavilyBot',
]

const DEFAULT_PRIVATE = ['/api/', '/admin/', '/auth/', '/dashboard/', '/onboarding/', '/command-center/']
const DEFAULT_PUBLIC_API = ['/api/mcp', '/api/v1', '/.well-known/', '/openapi.json', '/llms.txt', '/llms-full.txt']

export function robotsPolicy(manifest) {
  const p = manifest.policy || {}
  const privatePaths = p.privatePaths || DEFAULT_PRIVATE
  const publicPaths = p.publicApiPaths || DEFAULT_PUBLIC_API
  // Keep every private prefix. RFC 9309 resolves the overlap by longest match, so
  // `Allow: /api/mcp` (10 chars) already beats `Disallow: /api/` (5). An earlier
  // version dropped `/api/` whenever a public path sat under it, which unblocked
  // /api/auth/session and /api/admin/* for every crawler. Do not reintroduce that
  // filter: the exception the filter was trying to express is the long Allow line.
  const disallow = privatePaths

  const rules = [
    { userAgent: '*', allow: ['/', ...publicPaths], disallow },
    { userAgent: AGENT_READ_BOTS, allow: ['/', ...publicPaths], disallow },
  ]

  if ((p.training ?? 'allow') === 'allow') {
    rules.push({ userAgent: TRAINING_BOTS, allow: ['/', ...publicPaths], disallow })
  } else {
    rules.push({ userAgent: TRAINING_BOTS, allow: [], disallow: ['/'] })
  }

  return { rules, sitemap: `${manifest.canonical}/sitemap.xml` }
}

/** Plain-text robots.txt. Used where the host is not Next.js. */
export function renderRobotsTxt(manifest) {
  const { rules, sitemap } = robotsPolicy(manifest)
  const blocks = rules.map((r) => {
    const agents = Array.isArray(r.userAgent) ? r.userAgent : [r.userAgent]
    const lines = agents.map((a) => `User-agent: ${a}`)
    for (const a of r.allow || []) lines.push(`Allow: ${a}`)
    for (const d of r.disallow || []) lines.push(`Disallow: ${d}`)
    return lines.join('\n')
  })
  return `# ${manifest.name} — agent policy. Generated from packages/ax/sites/${manifest.id}.json.\n${blocks.join('\n\n')}\n\nSitemap: ${sitemap}\n`
}

/**
 * The `MetadataRoute.Robots` return value for a Next.js `app/robots.ts`.
 * Kept here so a site file is two lines and cannot drift.
 */
export function toNextRobots(manifest) {
  return robotsPolicy(manifest)
}
