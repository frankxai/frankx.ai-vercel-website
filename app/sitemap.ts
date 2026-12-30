import { MetadataRoute } from 'next'
import { aliasSources, isExcludedFromSitemap, literalRedirectSources } from '../lib/sitemap-exclusions.mjs'
import nextConfig from '../next.config.mjs'
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { researchHubs } from '@/lib/research/hubs'
import { researchDomains } from '@/lib/research/domains'
import { siteConfig } from '@/lib/seo'
import { galleryCollections, getGalleryItems } from '@/lib/gallery/catalog'
import { listPartners } from '@/content/partnerships'
import { getAllModels, registryLastUpdated } from '@/lib/llm-hub/registry'
import { getAllAgentEntries } from '@/lib/agent-hub/registry'
import { COMPARISONS } from '@/lib/llm-hub/comparisons'
import { learningPaths } from '@/data/learning-paths'
import { getMvuEntrySummaries } from '@/lib/mvu'
import { getJournalEntrySummaries } from '@/lib/journal'
import { getChangelogUpdates } from '@/lib/changelog'
import { isCanonicalBlogSlug } from '@/lib/blog-redirects.mjs'
import { askQuestions } from '@/data/ask-questions'
import { publishedSignals } from '@/lib/dream100'
import { agenticRoles } from '@/lib/agentic-roles'
import { studioOpen } from '@/lib/resource-studio/release'
import { SESSION_OFFERS, sessionOffersOpen } from '@/lib/sessions/offers'
import { booksRegistry } from '@/app/books/lib/books-registry'
import { featuredPrompts } from '@/lib/prompt-hub/featured'
import { getSnapshotPatternIds } from '@/lib/prompt-hub/fetch-library'

const BASE_URL = siteConfig.url

// Extract slug from MDX filename
function getSlugFromFilename(filename: string): string {
  // Preserve exact filename slug used by the /blog/[slug] route.
  return filename.replace(/\.mdx$/, '')
}

// Track excluded blog paths (draft, noindex, or unlisted archive) so the
// route-index auto-discovery safety net below never re-adds them to sitemap.xml.
function getExcludedBlogPaths(): string[] {
  const blogDir = path.join(process.cwd(), 'content/blog')
  try {
    const files = fs.readdirSync(blogDir)
    const excluded: string[] = []
    for (const file of files) {
      if (!file.endsWith('.mdx')) continue
      const slug = getSlugFromFilename(file)
      if (!isCanonicalBlogSlug(slug)) {
        excluded.push(`/blog/${slug}`)
        continue
      }
      try {
        const content = fs.readFileSync(path.join(blogDir, file), 'utf8')
        const { data } = matter(content)
        if (data.draft === true || data.noindex === true) {
          excluded.push(`/blog/${slug}`)
        } else if (data.unlisted === true && data.lane !== 'buyer-guide' && data.lane !== 'deals') {
          excluded.push(`/blog/${slug}`)
        }
      } catch {
        /* ignore unreadable file */
      }
    }
    return excluded
  } catch {
    return []
  }
}

// Get all blog slugs with dates from content/blog directory
function getBlogEntries(): { slug: string; date: string }[] {
  const blogDir = path.join(process.cwd(), 'content/blog')
  try {
    const files = fs.readdirSync(blogDir)
    const seen = new Set<string>()
    return files
      .filter(file => file.endsWith('.mdx'))
      .filter(file => isCanonicalBlogSlug(getSlugFromFilename(file)))
      .map(file => {
        const slug = getSlugFromFilename(file)
        if (seen.has(slug)) return null
        seen.add(slug)
        try {
          const content = fs.readFileSync(path.join(blogDir, file), 'utf8')
          const { data } = matter(content)
          if (data.draft === true || data.noindex === true) return null
          if (data.unlisted === true && data.lane !== 'buyer-guide' && data.lane !== 'deals') return null
          return { slug, date: data.lastUpdated || data.date || '' }
        } catch {
          return { slug, date: '' }
        }
      })
      .filter((entry): entry is { slug: string; date: string } => entry !== null)
  } catch {
    return []
  }
}

// Get all guide slugs from content/guides directory (published & indexable only)
function getGuideSlugs(): string[] {
  const guidesDir = path.join(process.cwd(), 'content/guides')
  try {
    const files = fs.readdirSync(guidesDir)
    const slugs = new Set<string>()
    for (const file of files) {
      if (!file.endsWith('.mdx')) continue
      try {
        const content = fs.readFileSync(path.join(guidesDir, file), 'utf8')
        const { data } = matter(content)
        if (data.draft === true || data.noindex === true) continue
      } catch {
        // Keep slug if frontmatter read fails unexpectedly
      }
      slugs.add(getSlugFromFilename(file))
    }
    return Array.from(slugs)
  } catch {
    return []
  }
}

// Get product slugs from data/products.json
function getProductSlugs(): string[] {
  const productsPath = path.join(process.cwd(), 'data/products.json')
  try {
    const fileContent = fs.readFileSync(productsPath, 'utf8')
    const products = JSON.parse(fileContent)
    return products.map((p: any) => p.slug)
  } catch {
    return []
  }
}

// Get all newsletter issue slugs (published only — drafts excluded from sitemap)
function getNewsletterIssues(): { slug: string; date: string; status: string }[] {
  const issuesDir = path.join(process.cwd(), 'content/newsletters/issues')
  try {
    const files = fs.readdirSync(issuesDir)
    return files
      .filter((file) => file.endsWith('.mdx') || file.endsWith('.md'))
      .map((file) => {
        try {
          const content = fs.readFileSync(path.join(issuesDir, file), 'utf8')
          const { data } = matter(content)
          if (!data.slug) return null
          return {
            slug: data.slug as string,
            date: (data.date as string) || '',
            status: (data.status as string) || 'draft',
          }
        } catch {
          return null
        }
      })
      .filter((e): e is { slug: string; date: string; status: string } => e !== null)
      // Only published issues hit the sitemap; drafts are noindex'd at the page level
      .filter((e) => e.status === 'sent' || e.status === 'archived')
  } catch {
    return []
  }
}

function getRouteIndexRoutes(): Array<{ href: string; type: string; sitemap?: boolean }> {
  try {
    const routeIndexPath = path.join(process.cwd(), 'data', 'route-index.json')
    const raw = JSON.parse(fs.readFileSync(routeIndexPath, 'utf8'))
    return Array.isArray(raw.routes) ? raw.routes : []
  } catch {
    return []
  }
}

// next.config.mjs locates this file through import.meta.url, which moves once the route is bundled, so read it
// from the project root as well. A missing or unreadable file means no alias redirects exist to exclude.
function getRedirectAliasSources(): string[] {
  try {
    const aliasPath = path.join(process.cwd(), 'data', 'redirect-aliases.json')
    return aliasSources(JSON.parse(fs.readFileSync(aliasPath, 'utf8')))
  } catch {
    return []
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Omit lastmod when the real modification date is unknown. Google ignores lastmod
  // site-wide once it proves inaccurate, and a build timestamp is always inaccurate.
  const isoDate = (value?: string | null): string | undefined => {
    if (!value) return undefined
    const parsed = new Date(value)
    return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString()
  }

  // Core pages (highest priority)
  const corePages = [
    { url: '', priority: 1.0, changeFrequency: 'weekly' as const },
    { url: '/about', priority: 0.9, changeFrequency: 'monthly' as const },
    { url: '/the-future-we-choose', priority: 0.95, changeFrequency: 'monthly' as const },
    { url: '/insights/meta-the-future-is-for-everyone', priority: 0.9, changeFrequency: 'monthly' as const },
    { url: '/insights/from-personal-superintelligence-to-human-sovereignty', priority: 0.9, changeFrequency: 'monthly' as const },
    { url: '/qualities', priority: 0.9, changeFrequency: 'monthly' as const },
    { url: '/frank-riemer', priority: 0.9, changeFrequency: 'monthly' as const },
    { url: '/media-kit', priority: 0.85, changeFrequency: 'monthly' as const },
    { url: '/founder-stack', priority: 0.95, changeFrequency: 'weekly' as const },
    { url: '/canva', priority: 0.95, changeFrequency: 'weekly' as const },
    { url: '/founder-signal', priority: 0.9, changeFrequency: 'weekly' as const },
    { url: '/founders-circle', priority: 0.85, changeFrequency: 'monthly' as const },
    { url: '/human-layer', priority: 0.85, changeFrequency: 'monthly' as const },
    { url: '/agentic-creator', priority: 0.85, changeFrequency: 'monthly' as const },
    // investor excluded: legal read of investor copy pending
    ...agenticRoles.filter((role) => role.slug !== 'investor').map((role) => ({ url: `/agentic-creator/${role.slug}`, priority: 0.7, changeFrequency: 'monthly' as const })),
    { url: '/blog', priority: 0.9, changeFrequency: 'daily' as const },
    { url: '/deals', priority: 0.85, changeFrequency: 'weekly' as const },
    { url: '/magazine', priority: 0.9, changeFrequency: 'weekly' as const },
    { url: '/playbooks', priority: 0.9, changeFrequency: 'weekly' as const },
    { url: '/journal', priority: 0.8, changeFrequency: 'daily' as const },
    { url: '/peak-performance', priority: 0.85, changeFrequency: 'monthly' as const },
    { url: '/products', priority: 0.9, changeFrequency: 'weekly' as const },
    { url: '/prompt-library', priority: 0.9, changeFrequency: 'weekly' as const },
    { url: '/prompts', priority: 0.7, changeFrequency: 'monthly' as const },
    ...featuredPrompts.map(({ id }) => ({ url: `/prompt-library/${id}`, priority: 0.75, changeFrequency: 'monthly' as const })),
    { url: '/alchemy', priority: 0.8, changeFrequency: 'monthly' as const },
    { url: '/resources', priority: 0.8, changeFrequency: 'weekly' as const },
    { url: '/resources/career-navigator', priority: 0.8, changeFrequency: 'monthly' as const },
    { url: '/resources/architecture-review', priority: 0.8, changeFrequency: 'monthly' as const },
    ...(sessionOffersOpen()
      ? Object.values(SESSION_OFFERS).map((offer) => ({ url: offer.path, priority: 0.8, changeFrequency: 'monthly' as const }))
      : []),
    ...(studioOpen()
      ? ['/decide', '/resources/commitment-check', '/resources/where-to-run', '/resources/twenty-cases'].map((url) => ({ url, priority: 0.8, changeFrequency: 'monthly' as const }))
      : []),
    ...(studioOpen() || sessionOffersOpen() ? [{ url: '/advisory/experience', priority: 0.6, changeFrequency: 'monthly' as const }] : []),
    { url: '/guides', priority: 0.8, changeFrequency: 'weekly' as const },
    { url: '/creators', priority: 0.8, changeFrequency: 'monthly' as const },
    { url: '/students', priority: 0.8, changeFrequency: 'monthly' as const },
    { url: '/music-lab', priority: 0.8, changeFrequency: 'weekly' as const },
    { url: '/music-lab/violin', priority: 0.8, changeFrequency: 'weekly' as const },
    { url: '/music-lab/piano', priority: 0.75, changeFrequency: 'monthly' as const },
    { url: '/music-lab/piano/songs', priority: 0.75, changeFrequency: 'weekly' as const },
    { url: '/music-lab/guitar-tabs', priority: 0.75, changeFrequency: 'weekly' as const },
    { url: '/music-lab/drums', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/music-lab/games/rhythm-duel', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/foundry', priority: 0.9, changeFrequency: 'weekly' as const },
    { url: '/foundry/guide', priority: 0.7, changeFrequency: 'monthly' as const },
  ]

  // Tool pages
  const toolPages = [
    '/tools',
    '/tools/social-media',
    '/tools/roi-calculator',
    '/tools/strategy-canvas',
    '/tools/builder',
    '/stack',
    '/superpowers',
  ]

  // Assessment pages
  const assessmentPages = [
    '/assessment',
    '/assessment/creative',
    '/assessment/advanced',
    '/ai-assessment',
    '/soul-frequency-quiz',
  ]

  // Community and engagement pages
  const communityPages = [
    '/community',
    '/coaching',
    '/inner-circle',
    '/vault',
    '/labs',
    '/drops',
    '/skills',
    '/skills/builder',
    '/affiliates',
    '/newsletter',
    '/newsletter/archive',
    '/workshops',
    '/orchestrator-lab',
    '/orchestrator-lab/talks',
    '/team',
  ]

  // Learning and courses
  const learningPages = [
    '/courses',
    '/courses/build-your-ai-creator-os',
    '/courses/build-your-ai-creator-os/module-1',
    '/courses/build-your-ai-creator-os/reliable-workflow',
    '/courses/conscious-ai-foundations',
    '/courses/agent-architecture-systems',
    '/courses/creator-business-systems',
    '/workshops/ikigai-branding',
    '/workshops/ai-2026-graduates',
    '/workshops/build-first-ai-agent',
    '/workshops/ai-music-masterclass',
  ]

  // Content and creation pages
  const contentPages = [
    '/content-studio',
    '/creation-chronicles',
    '/intelligence-atlas',
    '/golden-age',
    '/golden-age/chapter-01-when-creation-calls',
    '/feed',
    '/realm',
    '/ai-art',
  ]

  // AI and agent pages
  const aiPages = [
    '/agents',
    '/agent-hub',
    '/llm-hub',
    '/ai-architectures',
    '/agent-team',
    '/ai-architect',
    '/developers',
  ]

  // Papa hub — public-indexed pages only.
  // Personal archive (/papa/erinnerungen/, /papa/mitmachen/) is deliberately omitted
  // from the sitemap — those pages set robots: noindex on the page itself.
  // Slimmed 2026-05-05: removed /papa/ru (was performative without Russian audience).
  const papaPages = [
    '/papa',
    '/papa/leben',
    '/papa/en',
    '/papa/en/life',
  ]

  // Audience landing pages
  const audiencePages = [
    { url: '/for/creators', priority: 0.9, changeFrequency: 'monthly' as const },
    { url: '/for/architects', priority: 0.9, changeFrequency: 'monthly' as const },
    { url: '/for/forward-deployed-engineers', priority: 0.9, changeFrequency: 'weekly' as const },
    { url: '/for/ai-native-founders', priority: 0.9, changeFrequency: 'weekly' as const },
    { url: '/for/funnel-studio', priority: 0.7, changeFrequency: 'weekly' as const },
  ]

  // Utility pages
  const utilityPages = [
    '/start',
    '/search',
    '/contact',
    '/roadmap',
    '/achievements',
    '/templates',
    '/resources/templates',
    '/updates',
    '/free-playbook',
    '/gallery',
    '/watch',
  ]

  // Legal pages
  const legalPages = [
    '/privacy',
    '/terms',
    '/legal',
    '/licensing',
  ]

  // Strategy and framework pages
  const strategyPages = [
    { url: '/youtube', priority: 0.9, changeFrequency: 'weekly' as const },
    { url: '/opus-pro', priority: 0.8, changeFrequency: 'weekly' as const },
  ]

  // Video and Ritual pages
  const videoPages = [
    { url: '/watch', priority: 0.8, changeFrequency: 'weekly' as const },
    { url: '/watch/shorts', priority: 0.85, changeFrequency: 'weekly' as const },
    { url: '/rituals', priority: 0.8, changeFrequency: 'monthly' as const },
  ]

  // Individual Short detail pages — SEO gold per Short
  let shortDetailPages: { url: string; priority: number; changeFrequency: 'weekly' }[] = []
  try {
    const vault = require('@/data/video-vault-100.json') as Array<{
      id: string
      format?: string
    }>
    shortDetailPages = vault
      .filter((v) => v.format === 'short')
      .map((v) => ({
        url: `/watch/shorts/${v.id}`,
        priority: 0.75,
        changeFrequency: 'weekly' as const,
      }))
  } catch {
    /* vault may not exist */
  }

  // Section pages (important navigation destinations)
  const sectionPages = [
    { url: '/vision', priority: 0.8, changeFrequency: 'weekly' as const },
    { url: '/manifestation', priority: 0.8, changeFrequency: 'monthly' as const },
    { url: '/manifestation/quest', priority: 0.8, changeFrequency: 'monthly' as const },
    { url: '/the-secret', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/think-and-grow-rich', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/soulbook', priority: 0.9, changeFrequency: 'monthly' as const },
    { url: '/ai-world', priority: 0.8, changeFrequency: 'weekly' as const },
    { url: '/see-through-the-noise', priority: 0.8, changeFrequency: 'weekly' as const },
    { url: '/ai-ops', priority: 0.8, changeFrequency: 'weekly' as const },
    { url: '/ai-architect-academy', priority: 0.8, changeFrequency: 'monthly' as const },
    { url: '/links', priority: 0.7, changeFrequency: 'weekly' as const },
    { url: '/learn', priority: 0.7, changeFrequency: 'weekly' as const },
    { url: '/showcase', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/downloads', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/changelog', priority: 0.5, changeFrequency: 'weekly' as const },
    { url: '/design-system', priority: 0.5, changeFrequency: 'monthly' as const },
    { url: '/architect', priority: 0.8, changeFrequency: 'monthly' as const },
    { url: '/ai-architect', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/ai-architecture', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/ai-architectures', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/music', priority: 0.6, changeFrequency: 'monthly' as const },
    { url: '/prototypes', priority: 0.5, changeFrequency: 'monthly' as const },
  ]

  // Sub-route pages (nested under parent sections)
  const subRoutePages = [
    // AI Ops sub-routes
    { url: '/ai-ops/architecture', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/ai-ops/patterns', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/ai-ops/models-2026', priority: 0.7, changeFrequency: 'weekly' as const },
    { url: '/ai-ops/maturity', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/ai-ops/accelerator-packs', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/ai-ops/agi-ready', priority: 0.7, changeFrequency: 'monthly' as const },
    // AI Architect sub-routes
    { url: '/ai-architect/multi-cloud-comparison', priority: 0.7, changeFrequency: 'monthly' as const },
    // Soulbook sub-routes
    { url: '/soulbook/7-pillars', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/soulbook/assessment', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/soulbook/golden-path', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/soulbook/life-symphony', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/soulbook/vault', priority: 0.7, changeFrequency: 'monthly' as const },
    // ACOS
    { url: '/acos', priority: 0.7, changeFrequency: 'weekly' as const },
    { url: '/acos/agents', priority: 0.8, changeFrequency: 'weekly' as const },
    // Starlight Intelligence System
    { url: '/starlight-intelligence-system', priority: 0.9, changeFrequency: 'weekly' as const },
    // Investment Intelligence System (IIS) — public hub
    { url: '/intelligence-system', priority: 0.9, changeFrequency: 'weekly' as const },
    // Plan
    { url: '/plan', priority: 0.6, changeFrequency: 'weekly' as const },
    // Inspiration
    { url: '/inspiration', priority: 0.6, changeFrequency: 'monthly' as const },
  ]

  // Legacy pages (lower priority, may redirect)
  const legacyPages = [
    '/founder-playbook',
    '/insights',
    '/thank-you',
  ]

  // Research hub pages
  const researchPages = [
    { url: '/research', priority: 0.9, changeFrequency: 'weekly' as const },
    // Dedicated published dataset route; the generated catch-all briefs remain held.
    { url: '/research/agentic-life-observatory', priority: 0.8, changeFrequency: 'weekly' as const },
    { url: '/research/methodology', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/signals', priority: 0.9, changeFrequency: 'daily' as const },
    { url: '/dream-100', priority: 0.82, changeFrequency: 'weekly' as const },
  ]

  // Library OS hub + manifesto/build/quotes funnels
  const libraryPages = [
    { url: '/library', priority: 0.9, changeFrequency: 'weekly' as const },
    { url: '/library/approach', priority: 0.8, changeFrequency: 'monthly' as const },
    { url: '/library/build', priority: 0.85, changeFrequency: 'monthly' as const },
    { url: '/library/quotes', priority: 0.7, changeFrequency: 'weekly' as const },
    { url: '/library/rockstar-energy', priority: 0.8, changeFrequency: 'monthly' as const },
    ...require('@/data/library-collections').libraryCollections.map((collection: { slug: string }) => ({
      url: `/library/collections/${collection.slug}`, priority: 0.8, changeFrequency: 'monthly' as const,
    })),
  ]

  // Library OS — individual book deep-dives (dynamic from book-reviews registry)
  let libraryDetailPages: { url: string; priority: number; changeFrequency: 'weekly' | 'monthly' }[] = []
  try {
    const reviews = require('@/data/book-reviews').bookReviews as Array<{
      slug: string
      reviewDate?: string
    }>
    libraryDetailPages = reviews.map((r) => ({
      url: `/library/${r.slug}`,
      priority: 0.75,
      changeFrequency: 'monthly' as const,
    }))
  } catch {
    /* book-reviews may not exist in test envs */
  }

  // FrankX OS — meta-spine + per-module deep-dives (dynamic from os-modules registry)
  const osHubPages = [
    { url: '/os', priority: 0.9, changeFrequency: 'weekly' as const },
  ]
  let osDetailPages: { url: string; priority: number; changeFrequency: 'weekly' | 'monthly' }[] = []
  try {
    const mods = require('@/data/os-modules').osModules as Array<{ slug: string }>
    osDetailPages = mods.map((m) => ({
      url: `/os/${m.slug}`,
      priority: 0.8,
      changeFrequency: 'monthly' as const,
    }))
  } catch {
    /* os-modules may not exist */
  }

  // Get dynamic content
  const blogEntries = getBlogEntries()
  const mvuEntries = getMvuEntrySummaries()
  const journalEntries = getJournalEntrySummaries()
  const guideSlugs = getGuideSlugs()
  const productSlugs = getProductSlugs()

  // Build sitemap entries
  const entries: MetadataRoute.Sitemap = []

  // Core pages
  corePages.forEach(page => {
    entries.push({
      url: `${BASE_URL}${page.url}`,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    })
  })

  // Prompt Library — every pattern in the vendored catalog gets an indexable
  // URL. Snapshot IDs always render (the detail page falls back to the vendored
  // catalog when the live corpus is unreachable), so the sitemap never names a
  // URL the site can't serve. Featured patterns keep their higher corePages
  // priority through the first-occurrence dedupe below.
  getSnapshotPatternIds().forEach(id => {
    entries.push({
      url: `${BASE_URL}/prompt-library/${id}`,
      changeFrequency: 'weekly',
      priority: 0.65,
    })
  })

  // Product pages (dynamic)
  productSlugs.forEach(slug => {
    entries.push({
      url: `${BASE_URL}/products/${slug}`,
      changeFrequency: 'weekly',
      priority: 0.9,
    })
  })

    // Research hub pages
    researchPages.forEach(page => {
      entries.push({
        url: `${BASE_URL}${page.url}`,
        changeFrequency: page.changeFrequency,
        priority: page.priority,
      })
    })

    publishedSignals.forEach(signal => {
      entries.push({
        url: `${BASE_URL}/signals/${signal.slug}`,
        lastModified: signal.updatedAt,
        changeFrequency: 'weekly',
        priority: 0.78,
      })
    })
  
      // Strategy pages
      strategyPages.forEach(page => {
        entries.push({
          url: `${BASE_URL}${page.url}`,
          changeFrequency: page.changeFrequency,
          priority: page.priority,
        })
      })
    
      // Video pages
      videoPages.forEach(page => {
        entries.push({
          url: `${BASE_URL}${page.url}`,
          changeFrequency: page.changeFrequency,
          priority: page.priority,
        })
      })

      // Individual Short detail pages
      shortDetailPages.forEach(page => {
        entries.push({
          url: `${BASE_URL}${page.url}`,
          changeFrequency: page.changeFrequency,
          priority: page.priority,
        })
      })

      // Gallery collections and one page per image, with the image itself in the
      // sitemap so image search can find it.
      Object.values(galleryCollections).forEach(collection => {
        entries.push({ url: `${BASE_URL}${collection.href}`, changeFrequency: 'monthly', priority: 0.7 })
      })
      getGalleryItems().forEach(item => {
        entries.push({
          url: `${BASE_URL}${item.href}`,
          lastModified: item.createdAt,
          changeFrequency: 'yearly',
          priority: 0.5,
          images: [`${BASE_URL}${item.src}`],
        })
      })
  researchHubs.forEach(hub => {
    entries.push({ url: `${BASE_URL}/research/hubs/${hub.slug}`, lastModified: '2026-09-13', changeFrequency: 'weekly', priority: 0.85 })
  })

  // Tool pages
  toolPages.forEach(page => {
    entries.push({
      url: `${BASE_URL}${page}`,
      changeFrequency: 'monthly',
      priority: 0.7,
    })
  })

  // Assessment pages
  assessmentPages.forEach(page => {
    entries.push({
      url: `${BASE_URL}${page}`,
      changeFrequency: 'monthly',
      priority: 0.7,
    })
  })

  // Community pages
  communityPages.forEach(page => {
    entries.push({
      url: `${BASE_URL}${page}`,
      changeFrequency: 'monthly',
      priority: 0.6,
    })
  })

  // Learning pages
  learningPages.forEach(page => {
    entries.push({
      url: `${BASE_URL}${page}`,
      changeFrequency: 'monthly',
      priority: 0.7,
    })
  })

  // Papa hub (man-as-fact pages only — see papaPages comment above)
  papaPages.forEach(page => {
    entries.push({
      url: `${BASE_URL}${page}`,
      changeFrequency: 'monthly',
      priority: 0.6,
    })
  })

  // Content pages
  contentPages.forEach(page => {
    entries.push({
      url: `${BASE_URL}${page}`,
      changeFrequency: 'weekly',
      priority: 0.7,
    })
  })

  // AI pages
  aiPages.forEach(page => {
    entries.push({
      url: `${BASE_URL}${page}`,
      changeFrequency: 'weekly',
      priority: 0.7,
    })
  })

  // Utility pages
  utilityPages.forEach(page => {
    entries.push({
      url: `${BASE_URL}${page}`,
      changeFrequency: 'monthly',
      priority: 0.5,
    })
  })

  // Ask Q&A detail pages (/ask/[slug]) — dynamic route generated from ask-questions data
  askQuestions.forEach(q => {
    const parsed = q.date ? new Date(q.date) : null
    entries.push({
      url: `${BASE_URL}/ask/${q.slug}`,
      lastModified: parsed && !Number.isNaN(parsed.getTime()) ? parsed.toISOString() : undefined,
      changeFrequency: 'monthly',
      priority: 0.75,
    })
  })

  // Legal pages
  legalPages.forEach(page => {
    entries.push({
      url: `${BASE_URL}${page}`,
      changeFrequency: 'yearly',
      priority: 0.3,
    })
  })

  // Section pages
  sectionPages.forEach(page => {
    entries.push({
      url: `${BASE_URL}${page.url}`,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    })
  })

  // Learn portal detail pages (/learn/[slug]) — dynamic route, not caught by the
  // static route-index, so enumerate them explicitly. Recency from heroEyebrow.
  learningPaths.forEach((path) => {
    const m = path.heroEyebrow?.match(/([A-Z][a-z]+ \d{1,2}, \d{4})/)
    const parsed = m ? new Date(m[1]) : null
    const lastModified = parsed && !Number.isNaN(parsed.getTime()) ? parsed.toISOString() : undefined
    entries.push({
      url: `${BASE_URL}/learn/${path.slug}`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.8,
    })
  })

  // Audience landing pages
  audiencePages.forEach(page => {
    entries.push({
      url: `${BASE_URL}${page.url}`,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    })
  })

  // Legacy pages
  legacyPages.forEach(page => {
    entries.push({
      url: `${BASE_URL}${page}`,
      changeFrequency: 'monthly',
      priority: 0.4,
    })
  })

  // Sub-route pages
  subRoutePages.forEach(page => {
    entries.push({
      url: `${BASE_URL}${page.url}`,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    })
  })

  // Blog posts (high priority - use actual post dates)
  blogEntries.forEach(entry => {
    entries.push({
      url: `${BASE_URL}/blog/${entry.slug}`,
      lastModified: isoDate(entry.date),
      changeFrequency: 'monthly',
      priority: 0.8,
    })
  })

  // Guide posts
  guideSlugs.forEach(slug => {
    entries.push({
      url: `${BASE_URL}/guides/${slug}`,
      changeFrequency: 'monthly',
      priority: 0.7,
    })
  })

  // MVU journey hub + event page + journal entries
  entries.push(
    { url: `${BASE_URL}/mvu`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/mvu/lab`, changeFrequency: 'monthly', priority: 0.7 },
  )

  // Tallinn is closed; these entries are a finished archive, not a live feed.
  mvuEntries.forEach(entry => {
    entries.push({
      url: `${BASE_URL}/mvu/${entry.slug}`,
      lastModified: isoDate(entry.date),
      changeFrequency: 'yearly',
      priority: 0.6,
    })
  })

  // Journal entries (private/unpublished ones are filtered by the loader).
  // Frontmatter dates are free text, so a typo like "2026-13-45" parses to an
  // Invalid Date whose toISOString() throws — which would take out sitemap.xml
  // for the whole site, not just journal. Fall back instead of throwing.
  journalEntries.forEach(entry => {
    const parsed = entry.date ? new Date(entry.date) : null
    entries.push({
      url: `${BASE_URL}/journal/${entry.slug}`,
      lastModified:
        parsed && !Number.isNaN(parsed.getTime()) ? parsed.toISOString() : undefined,
      changeFrequency: 'monthly',
      priority: 0.6,
    })
  })

  // Curated release notes use their editorial modification date instead of the
  // build date so crawlers receive stable, truthful freshness signals.
  getChangelogUpdates().forEach(update => {
    entries.push({
      url: `${BASE_URL}/changelog/${update.slug}`,
      lastModified: new Date(`${update.modifiedAt}T00:00:00Z`).toISOString(),
      changeFrequency: 'monthly',
      priority: 0.65,
    })
  })

  // Library OS — hub + manifesto + build + quotes
  libraryPages.forEach(page => {
    entries.push({
      url: `${BASE_URL}${page.url}`,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    })
  })

  // Library OS — individual book deep-dives
  libraryDetailPages.forEach(page => {
    entries.push({
      url: `${BASE_URL}${page.url}`,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    })
  })

  // FrankX OS — meta-spine hub
  osHubPages.forEach(page => {
    entries.push({
      url: `${BASE_URL}${page.url}`,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    })
  })

  // FrankX OS — per-module deep-dives
  osDetailPages.forEach(page => {
    entries.push({
      url: `${BASE_URL}${page.url}`,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    })
  })

  // Partnerships — strategic-partner hub + per-partner deep pages
  entries.push({
    url: `${BASE_URL}/partnerships`,
    changeFrequency: 'weekly',
    priority: 0.8,
  })
  listPartners().forEach(partner => {
    entries.push({
      url: `${BASE_URL}/partnerships/${partner.slug}`,
      changeFrequency: 'monthly',
      priority: partner.status === 'active' ? 0.8 : 0.5,
    })
  })

  // Newsletter issues — published only (drafts noindex'd at page level)
  getNewsletterIssues().forEach((issue) => {
    entries.push({
      url: `${BASE_URL}/newsletter/archive/${issue.slug}`,
      lastModified: isoDate(issue.date),
      changeFrequency: 'monthly',
      priority: 0.75,
    })
  })

  // Books — every non-draft book (all language variants have their own slug)
  // plus each published chapter. Chapter routes 404 unless `published`, so
  // only those are listed. Previously only a handful of chapters reached the
  // sitemap through the route index, leaving most of the library invisible.
  booksRegistry
    .filter((book) => book.status !== 'draft')
    .forEach((book) => {
      const bookModified = book.publishDate && !Number.isNaN(Date.parse(book.publishDate))
        ? new Date(book.publishDate).toISOString()
        : undefined
      entries.push({
        url: `${BASE_URL}/books/${book.slug}`,
        ...(bookModified ? { lastModified: bookModified } : {}),
        changeFrequency: 'monthly',
        priority: 0.8,
      })
      book.chapters
        .filter((chapter) => chapter.published)
        .forEach((chapter) => {
          entries.push({
            url: `${BASE_URL}/books/${book.slug}/${chapter.slug}`,
            changeFrequency: 'monthly',
            priority: 0.6,
          })
        })
    })

  // Agent Hub — one page per platform/framework, registry-driven.
  getAllAgentEntries().forEach((entry) => {
    entries.push({
      url: `${BASE_URL}/agent-hub/${entry.id}`,
      changeFrequency: 'weekly',
      priority: 0.7,
    })
  })

  // LLM Hub — per-model and comparison pages. These are registry-driven, return 200,
  // and were previously absent from the sitemap, so search could not reach them.
  getAllModels().forEach((model) => {
    entries.push({
      url: `${BASE_URL}/llm-hub/${model.id}`,
      ...(registryLastUpdated() ? { lastModified: registryLastUpdated() } : {}),
      changeFrequency: 'weekly',
      priority: 0.7,
    })
  })
  COMPARISONS.forEach((comparison) => {
    entries.push({
      url: `${BASE_URL}/llm-hub/compare/${comparison.slug}`,
      // No per-comparison modification date is recorded; omit rather than invent one.
      changeFrequency: 'weekly',
      priority: 0.7,
    })
  })

  // Auto-discovery safety net — read the generated route index created by
  // scripts/build-route-index.mjs before next build. Importing the enumerator
  // directly here makes Turbopack trace broad filesystem reads in the sitemap
  // route; the generated JSON keeps sitemap coverage without over-bundling.
  const seenUrls = new Set(entries.map((e) => e.url))
  const discovered = getRouteIndexRoutes()
  const noindexRoutes = new Set([
    '/founders-circle/apply',
    '/inner-circle/vault-preview',
    '/research/sources',
    ...getExcludedBlogPaths(),
    ...researchDomains
      .filter((domain) => domain.slug !== 'agentic-life-observatory')
      .map((domain) => `/research/${domain.slug}`),
  ])
  const defaults: Record<string, { priority: number; changeFrequency: 'weekly' | 'monthly' | 'yearly' }> = {
    core: { priority: 0.8, changeFrequency: 'weekly' },
    blog: { priority: 0.7, changeFrequency: 'monthly' },
    workshop: { priority: 0.8, changeFrequency: 'monthly' },
    product: { priority: 0.8, changeFrequency: 'weekly' },
    guide: { priority: 0.7, changeFrequency: 'monthly' },
    library: { priority: 0.7, changeFrequency: 'monthly' },
    os: { priority: 0.7, changeFrequency: 'monthly' },
    research: { priority: 0.7, changeFrequency: 'weekly' },
    newsletter: { priority: 0.75, changeFrequency: 'monthly' },
    partnership: { priority: 0.6, changeFrequency: 'monthly' },
    tool: { priority: 0.6, changeFrequency: 'monthly' },
    community: { priority: 0.6, changeFrequency: 'monthly' },
    section: { priority: 0.5, changeFrequency: 'monthly' },
    video: { priority: 0.7, changeFrequency: 'weekly' },
    static: { priority: 0.4, changeFrequency: 'yearly' },
    legacy: { priority: 0.3, changeFrequency: 'yearly' },
  }
  for (const route of discovered) {
    if (route.sitemap === false || noindexRoutes.has(route.href)) continue
    const url = route.href === '/' ? BASE_URL : `${BASE_URL}${route.href}`
    if (seenUrls.has(url)) continue
    seenUrls.add(url)
    const def = defaults[route.type] ?? defaults.section
    entries.push({
      url,
      changeFrequency: def.changeFrequency,
      priority: def.priority,
    })
  }

  const redirects = nextConfig.redirects ? await nextConfig.redirects() : []
  const redirectSources = new Set([...literalRedirectSources(redirects), ...getRedirectAliasSources()])

  // The curated lists above and the route index can name the same URL (/ai-architect, /watch). Keep the first.
  const emitted = new Set<string>()
  return entries.filter(entry => {
    const pathname = entry.url.replace(BASE_URL, '').replace(/\/$/, '') || '/'
    if (isExcludedFromSitemap(pathname, redirectSources) || emitted.has(pathname)) return false
    emitted.add(pathname)
    return true
  })
}
