/**
 * The /ai-architecture block of /llms.txt — one source for the emitted links
 * and for the assertion that guards them.
 *
 * Why this file exists: the block used to be hand-written inside the route, so
 * two things could drift silently. A sub-page could be added under
 * app/ai-architecture without ever reaching llms.txt (the /prototypes page did
 * exactly that), and the hub could be listed twice under two different labels.
 * Both are cheap to reintroduce by hand, so the list and the check live here
 * and `scripts/check-ai-architecture-llms.mjs` reads the filesystem to prove the
 * block is complete and duplicate-free.
 *
 * Plain ESM with no filesystem access, following lib/route-enumeration.mjs: the
 * route handler imports it at request time, so it must not read disk. The
 * filesystem walk lives in the check script that runs before `next build`.
 *
 * The blueprint `[slug]` family is NOT hardcoded. Its members come from the same
 * data/ai-architecture/prototypes.json registry that drives generateStaticParams
 * in app/ai-architecture/[slug]/page.tsx, which is what makes a link list here a
 * list of routes that can actually serve a request.
 */

/** @typedef {{ href: string, title: string, description: string }} SectionEntry */
/** @typedef {{ slug: string, title: string, subtitle?: string, metaDescription?: string, overview?: string }} Blueprint */

/** Hub path. Exported because the check script asserts it against the filesystem. */
export const AI_ARCHITECTURE_HREF = '/ai-architecture'

/**
 * The fixed sub-surfaces, in the order a reader should meet them.
 *
 * Copy only — do not treat this array as the proof that a page exists. The check
 * script compares it against `app/ai-architecture/**\/page.tsx` and fails the
 * build when a page is missing from it, or when it names a page that is gone.
 *
 * @type {SectionEntry[]}
 */
const SECTION_ENTRIES = [
  {
    href: AI_ARCHITECTURE_HREF,
    title: 'AI Architecture Hub',
    description: 'Production reference architectures, cost estimators, and governance patterns',
  },
  {
    href: '/ai-architecture/blueprints',
    title: 'Architecture Blueprints',
    description: 'Interactive diagrams and specifications for RAG, multi-agent systems, and LLM gateways',
  },
  {
    href: '/ai-architecture/case-studies',
    title: 'Flagship AI Architecture Case Studies',
    description: 'Five evidence-backed case studies covering agentic OS, context routing, Cloudflare storage, synthetic ERP cutover, and multimodal rights gates',
  },
  {
    href: '/ai-architecture/prototypes',
    title: 'Architecture Prototypes',
    description:
      'Test architecture patterns in the browser with your own API keys; one prototype is live and the rest are marked coming soon',
  },
  {
    href: '/ai-architecture/templates',
    title: 'Starter Templates',
    description: 'Implementation kits and reference topologies',
  },
  {
    href: '/ai-architecture/founder-stack-planner',
    title: 'Founder stack and credits planner',
    description:
      'Model year-one, credit-funded infrastructure against a portable Hetzner floor and catch SKU cash-leak traps before routing production traffic',
  },
  {
    href: '/ai-architecture/multi-cloud-comparison',
    title: 'Multi-Cloud AI Comparison',
    description:
      'Side-by-side comparison of AWS Bedrock, Azure AI Foundry, Google Vertex AI, and OCI GenAI',
  },
  {
    href: '/ai-architecture/tools',
    title: 'Architecture Tools',
    description: 'Curated frameworks, vector stores, and observability stacks',
  },
]

/** Canonical detail path for a blueprint slug. */
export function blueprintHref(slug) {
  return `${AI_ARCHITECTURE_HREF}/${slug}`
}

/** Canonical detail path for a case study slug. */
export function caseStudyHref(slug) {
  return `${AI_ARCHITECTURE_HREF}/case-studies/${slug}`
}

/**
 * Render the block as llms.txt markdown links: hub and fixed sub-surfaces first
 * (a crawler should meet the index before the leaves), then every blueprint and
 * flagship case study.
 *
 * @param {{ siteUrl: string, blueprints: Blueprint[], caseStudies?: Array<{ slug: string, number?: string, title: string, subtitle?: string }> }} input
 * @returns {string}
 */
export function buildAiArchitectureLlmsSection({ siteUrl, blueprints, caseStudies = [] }) {
  const base = siteUrl.replace(/\/$/, '')
  const lines = SECTION_ENTRIES.map(
    (entry) => `- [${entry.title}](${base}${entry.href}): ${entry.description}`,
  )
  for (const blueprint of blueprints) {
    if (!blueprint?.slug) continue
    const description = blueprint.metaDescription || blueprint.subtitle || blueprint.overview || ''
    lines.push(
      `- [${blueprint.title} — AI Architecture Blueprint](${base}${blueprintHref(blueprint.slug)}): ${description}`,
    )
  }
  for (const study of caseStudies) {
    if (!study?.slug) continue
    const label = study.number ? `${study.number} — ${study.title}` : study.title
    lines.push(
      `- [${label} — Case Study](${base}${caseStudyHref(study.slug)}): ${study.subtitle || ''}`,
    )
  }
  return lines.join('\n')
}

/** Every /ai-architecture route this module knows about, site-relative. */
export function listedAiArchitectureHrefs(blueprints, caseStudies = []) {
  return [
    ...SECTION_ENTRIES.map((entry) => entry.href),
    ...blueprints.filter((blueprint) => blueprint?.slug).map((blueprint) => blueprintHref(blueprint.slug)),
    ...caseStudies.filter((study) => study?.slug).map((study) => caseStudyHref(study.slug)),
  ]
}

/**
 * Site-relative /ai-architecture link targets found in any markdown link in the
 * document. Absolute targets on the site's own origin are normalised; off-site
 * links are ignored, so an external reference to frankx.ai/ai-architecture in
 * prose cannot make the duplicate count wrong.
 *
 * @param {string} content
 * @param {string} siteUrl
 * @returns {string[]}
 */
export function aiArchitectureHrefsIn(content, siteUrl) {
  const base = siteUrl.replace(/\/$/, '')
  const hrefs = []
  for (const match of content.matchAll(/\]\(([^)\s]+)\)/g)) {
    const href = match[1].split(/[?#]/)[0]
    if (href.startsWith(`${base}/`)) {
      const relative = href.slice(base.length)
      if (relative === AI_ARCHITECTURE_HREF || relative.startsWith(`${AI_ARCHITECTURE_HREF}/`)) {
        hrefs.push(relative)
      }
      continue
    }
    if (href === AI_ARCHITECTURE_HREF || href.startsWith(`${AI_ARCHITECTURE_HREF}/`)) {
      hrefs.push(href)
    }
  }
  return hrefs
}

/**
 * Throws when the emitted document is wrong in a way a reader would feel:
 * a route missing from the list, a link to a route that is not on disk, or the
 * same route listed twice.
 *
 * Throwing (not warning) is the point. /llms.txt is written for crawlers: a
 * missing page is invisible to AI search, and a duplicate is the exact defect
 * that shipped twice under two labels. A silent skip would recreate it.
 *
 * @param {{ content: string, siteUrl: string, routes: string[] }} input
 * @returns {{ emitted: string[], duplicated: string[] }}
 */
export function assertAiArchitectureLlmsCoverage({ content, siteUrl, routes }) {
  const emitted = aiArchitectureHrefsIn(content, siteUrl)
  const counts = new Map()
  for (const href of emitted) counts.set(href, (counts.get(href) ?? 0) + 1)

  const duplicated = [...counts.entries()].filter(([, count]) => count > 1).map(([href]) => href)
  const emittedSet = new Set(emitted)
  const routeSet = new Set(routes)
  const missing = routes.filter((href) => !emittedSet.has(href))
  const unknown = emitted.filter((href) => !routeSet.has(href))

  const failures = []
  if (missing.length) {
    failures.push(
      `route(s) on disk but missing from llms.txt: ${missing.join(', ')} — add them to ` +
        'lib/ai-architecture-llms.mjs (fixed pages) or to the blueprint registry',
    )
  }
  if (unknown.length) {
    failures.push(
      `route(s) in llms.txt with no page on disk: ${[...new Set(unknown)].join(', ')} — a link ` +
        'here is a promise the app cannot keep',
    )
  }
  if (duplicated.length) {
    failures.push(`route(s) emitted more than once: ${duplicated.join(', ')}`)
  }
  if (failures.length) {
    throw new Error(`[ai-architecture-llms] ${failures.join('\n[ai-architecture-llms] ')}`)
  }

  return { emitted, duplicated }
}
