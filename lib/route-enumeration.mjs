/**
 * Route enumeration — single source of truth for every public URL on frankx.ai.
 *
 * Consumed by:
 *   - app/sitemap.ts                         → sitemap.xml
 *   - scripts/build-route-index.mjs          → data/route-index.json (for not-found.tsx fuzzy match)
 *   - scripts/check-internal-links.mjs       → pre-publish link validation (Phase 4)
 *
 * Written in plain ESM JavaScript (not TypeScript) so both Next.js's TS compiler
 * AND standalone Node scripts can import it without a `tsx`/`ts-node` dependency.
 * TypeScript registries (book-reviews.ts, os-modules.ts, workshops.ts) are read
 * via regex extraction rather than imported — pragmatic since `.mjs` can't load `.ts`.
 *
 * @typedef {Object} Route
 * @property {string} href                    Canonical path, e.g. '/workshops/ikigai-branding'
 * @property {string} [title]                  Human-readable title for fuzzy match + UI
 * @property {string} [description]            One-sentence description (when known)
 * @property {string[]} [tags]                 Tag/topic facets for fuzzy match
 * @property {RouteType} type                 Category for grouping in suggestions
 * @property {boolean} [sitemap]               False for valid private/unlisted routes
 *
 * @typedef {'core'|'blog'|'workshop'|'product'|'guide'|'library'|'os'|'research'|'newsletter'|'partnership'|'tool'|'community'|'section'|'video'|'static'|'legacy'} RouteType
 */

import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { BLOG_REDIRECTS, isCanonicalBlogHref } from './blog-redirects.mjs'

const ROOT = process.cwd()
const NOINDEX_TRUE_RE = /\bnoindex\s*:\s*true\b/
const ROBOTS_INDEX_FALSE_RE = /\brobots\s*:\s*\{[\s\S]*?\bindex\s*:\s*false\b/
// These recipient-specific pages remain reachable by their direct URLs, but
// they do not belong in generated search, sitemap, or 404 suggestion surfaces.
// Keep the default closed until a separately reviewed consent record proves
// that the named person opted into public discovery.
const CONSENT_GATED_DISCOVERY_ROUTES = new Set([
  '/friends/ana',
  '/mvu/sabrina',
  '/partnerships/van-ede',
  '/partnerships/proposal/anthropic-2026q2',
  '/partnerships/proposal/uva-rec-impact',
])
// These completed-event proposal routes now redirect into the governed MVU
// field record. Keep redirect-only URLs out of search, sitemap, and 404
// suggestions even while their historical page files remain available for
// source recovery.
const RETIRED_DISCOVERY_ROUTE_PREFIXES = [
  '/experiences/tallinn-2026',
  '/experiences/mvu-tallinn-2026',
  '/experiences/mindvalley-university-tallinn-2026',
]

// ─────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────

/** kebab-case → Title Case */
function titleFromSlug(slug) {
  return slug
    .replace(/^\//, '')
    .split('/')
    .pop()
    .split('-')
    .map((w) => (w.length <= 2 ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ')
}

/** Derive tag facets from a URL path */
function tagsFromHref(href) {
  return href
    .split('/')
    .filter(Boolean)
    .flatMap((seg) => seg.split('-'))
    .filter((t) => t.length > 1)
}

/** Safe JSON read */
function readJson(rel) {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'))
  } catch {
    return null
  }
}

/** Walk a content/ directory and extract frontmatter from approved content extensions. */
function walkMdx(dirRel, basePathFor, extensions = ['.mdx']) {
  const dir = path.join(ROOT, dirRel)
  /** @type {Route[]} */
  const out = []
  try {
    const files = fs
      .readdirSync(dir)
      .filter((file) => extensions.some((extension) => file.endsWith(extension)))
    const seen = new Set()
    for (const file of files) {
      const extension = extensions.find((candidate) => file.endsWith(candidate))
      const slug = file.slice(0, -extension.length)
      if (seen.has(slug)) continue
      seen.add(slug)
      try {
        const raw = fs.readFileSync(path.join(dir, file), 'utf8')
        const { data } = matter(raw)
        // Newsletter issues use frontmatter slug + status='sent'/'archived' (drafts excluded)
        if (dirRel.includes('newsletters')) {
          if (!data.slug) continue
          if (data.status && data.status !== 'sent' && data.status !== 'archived') continue
        }
        out.push({
          href: basePathFor(data.slug || slug),
          title: data.title || titleFromSlug(slug),
          description: data.description || data.summary,
          tags: Array.isArray(data.tags) ? data.tags : tagsFromHref(slug),
          type: dirRel.includes('newsletter') ? 'newsletter' : dirRel.includes('guides') ? 'guide' : 'blog',
        })
      } catch {
        /* skip malformed entries */
      }
    }
  } catch {
    /* directory may not exist */
  }
  return out
}

/**
 * Regex-extract entries from a TS registry file.
 * Matches simple `slug: 'xxx', title: 'yyy'` (or `name:`) object literals.
 * Lossy by design — gets the slug+title for fuzzy match, ignores everything else.
 */
function extractFromTsRegistry(rel, type, hrefBuilder, attributes = {}) {
  /** @type {Route[]} */
  const out = []
  try {
    const raw = fs.readFileSync(path.join(ROOT, rel), 'utf8')
    // Registries write fields in either order (os-modules.ts puts `name` before
    // `slug`), so try both. `[^{}]*?` keeps each match inside one brace-free
    // window, i.e. slug + title always come from the same object literal.
    const patterns = [
      { regex: /\{[^{}]*?['"]?slug['"]?:\s*['"]([^'"]+)['"][^{}]*?['"]?(?:title|name)['"]?:\s*['"]([^'"]+)['"]/gs, slugIdx: 1, titleIdx: 2 },
      { regex: /\{[^{}]*?['"]?(?:title|name)['"]?:\s*['"]([^'"]+)['"][^{}]*?['"]?slug['"]?:\s*['"]([^'"]+)['"]/gs, slugIdx: 2, titleIdx: 1 },
    ]
    const seen = new Set()
    for (const { regex, slugIdx, titleIdx } of patterns) {
      let m
      while ((m = regex.exec(raw)) !== null) {
        const slug = m[slugIdx]
        if (seen.has(slug)) continue
        seen.add(slug)
        out.push({
          href: hrefBuilder(slug),
          title: m[titleIdx],
          tags: tagsFromHref(slug),
          type,
          ...attributes,
        })
      }
    }
  } catch {
    /* file may not exist */
  }
  return out
}

// ─────────────────────────────────────────────────────────
// Static page catalog (lifted from app/sitemap.ts)
// Hand-curated because these aren't backed by a registry.
// ─────────────────────────────────────────────────────────

/** @type {Route[]} */
const STATIC_ROUTES = [
  // Core
  { href: '/', title: 'FrankX', description: 'AI Architect, top creator, humble excellence', type: 'core' },
  { href: '/about', title: 'About', type: 'core' },
  { href: '/canva', title: 'Canva for Founders', description: 'A governed Canva content operating system connecting the official MCP server, human review, owned media, distribution, and measurable learning', tags: ['canva', 'mcp', 'founder systems', 'content operations'], type: 'core' },
  { href: '/qualities', title: 'Core Qualities', description: 'Freedom, Mastery, Meaning, and Connection — the governing qualities behind FrankX', type: 'core' },
  { href: '/qualities/freedom', title: 'Freedom — The Direction', tags: ['freedom', 'agency', 'autonomy'], type: 'section' },
  { href: '/qualities/mastery', title: 'Mastery — The Method', tags: ['mastery', 'craft', 'practice'], type: 'section' },
  { href: '/qualities/meaning', title: 'Meaning — The Compass', tags: ['meaning', 'purpose', 'coherence'], type: 'section' },
  { href: '/qualities/connection', title: 'Connection — The Multiplier', tags: ['connection', 'belonging', 'collective intelligence'], type: 'section' },
  { href: '/books/arcanea-bestiary/chapter-01-creatures-of-beginning', title: 'Creatures of Beginning', tags: ['arcanea', 'bestiary', 'creative-practice'], type: 'section' },
  { href: '/books/great-transition/chapter-05-what-you-own', title: 'What You Own', tags: ['freedom', 'ownership', 'agency'], type: 'section' },
  { href: '/books/self-development/chapter-04-craft', title: 'Craft', tags: ['mastery', 'craft', 'practice'], type: 'section' },
  { href: '/books/self-development/chapter-03-soul', title: 'Soul', tags: ['meaning', 'purpose', 'self-development'], type: 'section' },
  { href: '/books/the-wordless-laws-book-two/the-third-mind', title: 'The Third Mind', tags: ['connection', 'collective intelligence', 'relationship'], type: 'section' },
  { href: '/blog', title: 'Blog', type: 'core' },
  { href: '/journal', title: 'Journal', description: 'Short, dated notes from the build', type: 'core' },
  { href: '/products', title: 'Products', type: 'core' },
  { href: '/prompt-library', title: 'Prompt Library', type: 'core' },
  { href: '/resources', title: 'Resources', type: 'core' },
  { href: '/resources/seo-aeo', title: 'SEO and AEO playbooks', tags: ['seo', 'aeo', 'search', 'content strategy'], type: 'guide' },
  { href: '/resources/seo-aeo/workflow', title: 'AI SEO workflow from evidence to website change', tags: ['seo', 'ai', 'content brief'], type: 'guide' },
  { href: '/resources/seo-aeo/semrush-mcp', title: 'Semrush MCP setup and research prompt', tags: ['semrush', 'mcp', 'keyword research'], type: 'guide' },
  { href: '/guides', title: 'Guides', type: 'core' },
  { href: '/creators', title: 'For Creators', type: 'core' },
  { href: '/students', title: 'For Students', type: 'core' },
  { href: '/music-lab', title: 'Music Lab', description: 'Play music on browser instruments, with guided notes and rhythm games.', type: 'core' },

  // Tools
  { href: '/tools', title: 'Tools', type: 'tool' },
  { href: '/tools/roi-calculator', title: 'ROI Calculator', type: 'tool' },
  { href: '/tools/strategy-canvas', title: 'Strategy Canvas', type: 'tool' },
  { href: '/tools/builder', title: 'Builder', type: 'tool' },
  { href: '/tools/visual-intelligence', title: 'Visual Intelligence', type: 'tool' },
  { href: '/superpowers', title: 'AI Superpowers Directory', description: 'Curated directory of AI tools, custom agent systems, and MCP servers mapped by creator superpower', type: 'tool' },

  // Assessments
  { href: '/assessment', title: 'Assessment', type: 'tool' },
  { href: '/assessment/creative', title: 'Creative Assessment', type: 'tool' },
  { href: '/assessment/advanced', title: 'Advanced Assessment', type: 'tool' },
  { href: '/ai-assessment', title: 'AI Assessment', type: 'tool' },
  { href: '/soul-frequency-quiz', title: 'Soul Frequency Quiz', type: 'tool' },

  // Community
  { href: '/community', title: 'Community', type: 'community' },
  { href: '/coaching', title: 'Coaching', type: 'community' },
  { href: '/inner-circle', title: 'Inner Circle', description: 'Premium community', type: 'community' },
  { href: '/vault', title: 'Vault', type: 'community' },
  { href: '/labs', title: 'Labs', type: 'community' },
  { href: '/drops', title: 'Drops', type: 'community' },
  { href: '/skills', title: 'Skills', type: 'community' },
  { href: '/skills/builder', title: 'Skills Builder', type: 'community' },
  { href: '/testimonials', title: 'Testimonials', type: 'community' },
  { href: '/affiliates', title: 'Affiliates', type: 'community' },
  { href: '/newsletter', title: 'Newsletter', type: 'core' },
  { href: '/newsletter/archive', title: 'Newsletter Archive', type: 'newsletter' },
  { href: '/workshops', title: 'Workshops', type: 'core' },
  { href: '/team', title: 'Team', type: 'community' },
  { href: '/founders-circle', title: "Founder's Circle", type: 'community' },

  // Learning
  { href: '/courses', title: 'Courses', type: 'core' },
  { href: '/courses/build-your-ai-creator-os/reliable-workflow', title: 'Build a source-based AI workflow · Free lab', description: 'Six AI-generated lessons, failure tests and a portable peer-review packet.', tags: ['learning', 'AI workflow', 'sources', 'peer review'], type: 'section' },
  { href: '/courses/conscious-ai-foundations', title: 'Conscious AI Foundations', type: 'core' },
  { href: '/courses/agent-architecture-systems', title: 'Agent Architecture Systems', type: 'core' },
  { href: '/courses/creator-business-systems', title: 'Creator Business Systems', type: 'core' },
  { href: '/courses/build-your-ai-creator-os', title: 'Build Your AI Creator OS', type: 'core' },

  // Workshops (canonical URLs)
  { href: '/workshops/ikigai-branding', title: 'Ikigai Branding Workshop', tags: ['ikigai', 'branding', 'workshop', 'personal', 'positioning'], type: 'workshop' },
  { href: '/workshops/ikigai-content-studio', title: 'Ikigai Content Studio', tags: ['ikigai', 'content', 'studio', 'workshop'], type: 'workshop' },
  { href: '/workshops/personal-ai-coe', title: 'Personal AI Center of Excellence', tags: ['personal', 'ai', 'coe', 'workshop'], type: 'workshop' },
  { href: '/workshops/sovereign-leadership', title: 'Sovereign Leadership', tags: ['sovereign', 'leadership', 'workshop'], type: 'workshop' },
  { href: '/workshops/ai-2026-graduates', title: 'AI for 2026 Graduates', type: 'workshop' },
  { href: '/workshops/build-first-ai-agent', title: 'Build Your First AI Agent', type: 'workshop' },
  { href: '/workshops/ai-music-masterclass', title: 'AI Music Masterclass', type: 'workshop' },

  // Content
  { href: '/content-studio', title: 'Content Studio', type: 'core' },
  { href: '/creation-chronicles', title: 'Creation Chronicles', type: 'section' },
  { href: '/intelligence-atlas', title: 'Intelligence Atlas', type: 'section' },
  { href: '/signals', title: 'Signals', description: 'Source-backed AI architecture notes', type: 'research' },
  { href: '/dream-100', title: 'Dream 100', description: 'Contribution before contact', type: 'research' },
  { href: '/signals/open-reproductions-turn-papers-into-inspectable-work', title: 'Open reproductions turn papers into inspectable work', type: 'research' },
  { href: '/signals/studio-2-closes-the-gap-between-prompt-and-performance', title: 'Studio 2 closes the gap between prompt and performance', type: 'research' },
  { href: '/signals/ultrafast-turns-latency-into-product-architecture', title: 'Ultrafast turns latency into product architecture', type: 'research' },
  { href: '/signals/grok-bot-makes-the-team-channel-an-agent-interface', title: 'Grok Bot makes the team channel an agent interface', type: 'research' },
  { href: '/signals/watermarking-moves-provenance-into-generation', title: 'Watermarking moves provenance into generation', type: 'research' },
  { href: '/signals/regional-inference-makes-geography-an-api-choice', title: 'Regional inference makes geography an API choice', type: 'research' },
  { href: '/signals/daybreak-separates-capability-from-access', title: 'Daybreak separates capability from access', type: 'research' },
  { href: '/golden-age', title: 'Golden Age', type: 'section' },
  { href: '/golden-age/chapter-01-when-creation-calls', title: 'When Creation Calls', type: 'section' },
  { href: '/feed', title: 'Feed', type: 'section' },
  { href: '/realm', title: 'Realm', type: 'section' },
  { href: '/gallery', title: 'Gallery', type: 'section' },
  { href: '/studio', title: 'Studio', description: 'Content operations hub', type: 'section' },
  { href: '/studio/visual', title: 'Visual Intelligence Studio', type: 'section' },

  // AI
  { href: '/agents', title: 'Agents', type: 'section' },
  { href: '/agent-team', title: 'Agent Team', type: 'section' },
  { href: '/ai-architecture', title: 'AI Architecture', type: 'section' },
  { href: '/ai-architecture/blueprints', title: 'AI Architecture Blueprints', type: 'section' },
  { href: '/ai-architecture/multi-cloud-comparison', title: 'Multi-Cloud AI Comparison', type: 'section' },
  { href: '/ai-architecture/case-studies', title: 'AI Architecture Case Studies', type: 'section' },
  { href: '/ai-architecture/case-studies/enterprise-agentic-operating-system', title: 'The Enterprise Agentic Operating System', type: 'section' },
  { href: '/ai-architecture/case-studies/agentic-engineering-harness', title: 'The Agentic Engineering Harness', type: 'section' },
  { href: '/ai-architecture/case-studies/cloudflare-native-distributed-ai', title: 'Cloudflare-Native Distributed AI', type: 'section' },
  { href: '/ai-architecture/case-studies/enterprise-ai-adoption-workshop-to-production', title: 'Enterprise AI Adoption: From Workshop to Deterministic Cutover', type: 'section' },
  { href: '/ai-architecture/case-studies/multimodal-creative-intelligence', title: 'Multimodal Creative Intelligence', type: 'section' },
  { href: '/developers', title: 'For Developers', type: 'section' },
  { href: '/automation', title: 'Automation', type: 'section' },
  { href: '/build', title: 'Build', type: 'section' },
  { href: '/start', title: 'Start Here', type: 'section' },

  // Papa
  { href: '/papa', title: 'Papa — In Memory', type: 'section' },
  { href: '/papa/leben', title: 'Papa — Leben', type: 'section' },
  { href: '/papa/en', title: 'Papa — English', type: 'section' },
  { href: '/papa/en/life', title: 'Papa — Life', type: 'section' },

  // Audience
  { href: '/for/creators', title: 'For Creators', type: 'core' },
  { href: '/for/architects', title: 'For AI Architects', type: 'core' },

  // Utility
  { href: '/search', title: 'Search', type: 'static' },
  { href: '/contact', title: 'Contact', type: 'static' },
  { href: '/roadmap', title: 'Roadmap', type: 'static' },
  { href: '/templates', title: 'Templates', type: 'static' },
  { href: '/resources/templates', title: 'Resource Templates', type: 'static' },
  { href: '/updates', title: 'Updates', type: 'static' },
  { href: '/free-playbook', title: 'Free Playbook', type: 'static' },
  { href: '/changelog', title: 'Changelog', type: 'static' },
  { href: '/linktree', title: 'Links', type: 'static' },

  // Legal
  { href: '/privacy', title: 'Privacy', type: 'static' },
  { href: '/terms', title: 'Terms', type: 'static' },
  { href: '/legal', title: 'Legal', type: 'static' },

  // Sections
  { href: '/youtube', title: 'YouTube', type: 'section' },
  { href: '/opus-pro', title: 'Opus Pro', type: 'section' },
  { href: '/watch', title: 'Watch', type: 'video' },
  { href: '/watch/shorts', title: 'Shorts', type: 'video' },
  { href: '/rituals', title: 'Rituals', type: 'section' },
  { href: '/vision', title: 'Vision', type: 'section' },
  { href: '/soulbook', title: 'Soulbook', type: 'section' },
  { href: '/soulbook/7-pillars', title: 'Seven Pillars', type: 'section' },
  { href: '/soulbook/assessment', title: 'Soulbook Assessment', type: 'section' },
  { href: '/soulbook/golden-path', title: 'Golden Path', type: 'section' },
  { href: '/soulbook/life-symphony', title: 'Life Symphony', type: 'section' },
  { href: '/soulbook/vault', title: 'Soulbook Vault', type: 'section' },
  { href: '/ai-world', title: 'AI World', type: 'section' },
  { href: '/ai-ops', title: 'AI Ops', type: 'section' },
  { href: '/ai-ops/architecture', title: 'AI Ops — Architecture', type: 'section' },
  { href: '/ai-ops/patterns', title: 'AI Ops — Patterns', type: 'section' },
  { href: '/ai-ops/models-2026', title: 'AI Models 2026', type: 'section' },
  { href: '/ai-ops/maturity', title: 'AI Maturity', type: 'section' },
  { href: '/ai-ops/accelerator-packs', title: 'Accelerator Packs', type: 'section' },
  { href: '/ai-ops/agi-ready', title: 'AGI Ready', type: 'section' },
  { href: '/ai-architect-academy', title: 'AI Architect Academy', type: 'section' },
  { href: '/see-through-the-noise', title: 'See Through the Noise', type: 'section' },
  { href: '/links', title: 'Links', type: 'static' },
  { href: '/learn', title: 'Learn', type: 'core' },
  { href: '/showcase', title: 'Showcase', type: 'section' },
  { href: '/downloads', title: 'Downloads', type: 'section' },
  { href: '/design-system', title: 'Design System', type: 'section' },
  { href: '/design', title: 'Design', type: 'section' },
  { href: '/design-lab', title: 'Design Lab', type: 'section' },
  { href: '/music', title: 'Music', description: 'Listen to FrankX tracks and browse playlists and releases.', type: 'section' },
  { href: '/music-intelligence', title: 'Music Intelligence', description: 'Explore music research, AI agents, tools, and free Suno templates.', tags: ['music', 'intelligence'], type: 'section' },
  { href: '/music-os', title: 'Music OS', description: 'Review track readiness and release workflows in the Music OS cockpit.', tags: ['music', 'os'], type: 'section' },
  { href: '/agents/packs/music', title: 'Music Pack', description: 'Preview the music production agent pack and join its launch waitlist.', tags: ['agents', 'pack', 'music'], type: 'section' },
  { href: '/llm-hub.json', title: 'LLM Hub JSON Dataset', type: 'tool' },

  // ACOS
  { href: '/acos', title: 'ACOS — Agentic Creator OS', type: 'section' },
  { href: '/acos/agents', title: 'ACOS Agents', type: 'section' },

  // Intelligence systems
  { href: '/starlight-intelligence-system', title: 'Starlight Intelligence System', type: 'section' },
  { href: '/intelligence-system', title: 'Investment Intelligence System', type: 'section' },
  { href: '/sis', title: 'SIS', type: 'section' },
  { href: '/intelligence-map', title: 'Intelligence Map', type: 'section' },

  // Plan + inspiration
  { href: '/plan', title: 'Plan', type: 'section' },
  { href: '/inspiration', title: 'Inspiration', type: 'section' },

  // Research
  { href: '/research', title: 'Research', type: 'research' },
  { href: '/research/sources', title: 'Research Sources', type: 'research' },
  { href: '/research/methodology', title: 'Research Methodology', type: 'research' },

  // Library OS
  { href: '/library', title: 'Library', description: 'Book intelligence system', type: 'library' },
  { href: '/library/approach', title: 'Library — Approach', type: 'library' },
  { href: '/library/build', title: 'Library — Build', type: 'library' },
  { href: '/library/quotes', title: 'Library — Quotes', type: 'library' },

  // OS hub
  { href: '/os', title: 'FrankX OS', type: 'os' },

  // Partnerships
  { href: '/partnerships', title: 'Partnerships', type: 'partnership' },
  { href: '/partnerships/universities', title: 'University Collaborations', description: 'Applied AI research, guest lectures and student challenges with Frank Riemer', type: 'partnership' },
  { href: '/partners', title: 'Partners', type: 'partnership' },

  // Newsletter
  { href: '/inner-circle', title: 'Inner Circle', type: 'community' },

  // Other live pages I've seen in the repo
  { href: '/ai-architect', title: 'AI Architect', type: 'section' },
  { href: '/architect', title: 'Design your AI system', description: 'Answer up to three questions and get a free one-page AI blueprint', type: 'section' },
  { href: '/ai-evolution', title: 'AI Evolution', type: 'section' },
  { href: '/visionaries', title: 'Visionaries', type: 'section' },
  { href: '/agentic-ai-center', title: 'Agentic AI Center', type: 'section' },
  { href: '/products/agentic-creator-os', title: 'Agentic Creator OS — Product', type: 'product' },
  { href: '/products/agentic-creator-os/docs', title: 'Agentic Creator OS — Docs', type: 'product' },
  { href: '/products/agentic-creator-os/docs/getting-started', title: 'ACOS Docs — Getting Started', type: 'product' },
  { href: '/products/agentic-creator-os/docs/skills', title: 'ACOS Docs — Skills', type: 'product' },
  { href: '/products/agentic-creator-os/docs/agents', title: 'ACOS Docs — Agents', type: 'product' },
  { href: '/products/agentic-creator-os/docs/workflows', title: 'ACOS Docs — Workflows', type: 'product' },
  { href: '/products/agentic-creator-os/docs/mcp', title: 'ACOS Docs — MCP', type: 'product' },
  // Familie geschichte topics — dynamic [slug] route under app/familie/geschichte
  { href: '/familie/geschichte/wolgadeutsche', title: 'Wolgadeutsche — Geschichte', type: 'community' },
  { href: '/familie/geschichte/trudarmee', title: 'Trudarmee — Geschichte', type: 'community' },
  { href: '/familie/geschichte/karaganda', title: 'Karaganda — Geschichte', type: 'community' },
  { href: '/familie/geschichte/riemer-linie', title: 'Riemer-Linie — Geschichte', type: 'community' },
  { href: '/familie/geschichte/gorte-linie', title: 'Gorte-Linie — Geschichte', type: 'community' },
  // Unsubscribe surface (newsletter compliance)
  { href: '/unsubscribe', title: 'Unsubscribe', type: 'static' },
  // Arcanea Creator Principles book chapters — dynamic [chapterSlug] route under app/books/[bookSlug]
  { href: '/books/arcanea-creator-principles', title: 'The Arcanean Creator Principles', type: 'section' },
  { href: '/books/arcanea-creator-principles/chapter-01-the-seven-principles', title: 'Ch 1 — The Seven Principles', type: 'section' },
  { href: '/books/arcanea-creator-principles/chapter-02-the-partnership-principle', title: 'Ch 2 — The Partnership Principle', type: 'section' },
  { href: '/books/arcanea-creator-principles/chapter-03-complementary-strengths', title: 'Ch 3 — Complementary Strengths', type: 'section' },
  { href: '/books/arcanea-creator-principles/chapter-04-collaboration-modes', title: 'Ch 4 — Collaboration Modes', type: 'section' },
  { href: '/books/arcanea-creator-principles/chapter-05-trust-calibration', title: 'Ch 5 — Trust Calibration', type: 'section' },
  { href: '/books/arcanea-creator-principles/chapter-06-the-generator-editor-dance', title: 'Ch 6 — The Generator-Editor Dance', type: 'section' },
  { href: '/books/arcanea-creator-principles/chapter-07-advanced-partnership', title: 'Ch 7 — Advanced Partnership', type: 'section' },
  // chapter-08-the-living-practice deliberately absent — that chapter does not
  // exist in app/books/lib/books-registry.ts (the book ends at chapter 07).
  { href: '/chronicle', title: 'Chronicle', type: 'section' },
  { href: '/bio', title: 'Bio', type: 'static' },
  { href: '/founders-circle', title: "Founder's Circle", type: 'section' },
  { href: '/inner-circle', title: 'Inner Circle', type: 'community' },
  { href: '/shop', title: 'Shop', type: 'section' },
  { href: '/collectibles/trading-cards', title: 'Trading Cards', type: 'section' },
  { href: '/globe', title: 'Atlas Globe (EN)', type: 'section' },
  { href: '/erde', title: 'Atlas Globe (DE)', type: 'section' },
  { href: '/svijet', title: 'Atlas Globe (HR)', type: 'section' },
  { href: '/insights', title: 'Insights', type: 'section' },
  { href: '/community', title: 'Community', type: 'community' },
  // /os/<slug> deep-dives are NOT hand-listed here — data/os-modules.ts is the
  // single source of truth (extracted in enumerateRoutes step 7). Hand-listing
  // caused sitemap 404s for slugs that were renamed in the registry
  // (/os/workshop vs 'workshops', /os/library vs 'library-os', /os/sis, ...).
]

// ─────────────────────────────────────────────────────────
// Main enumerator
// ─────────────────────────────────────────────────────────

/**
 * Walk app/ to auto-discover every static `page.{tsx,mdx}` route.
 * Skips:
 *   - route groups (parens) — Next.js convention for org without affecting URL
 *   - private folders starting with `_`
 *   - api/, admin/ (admin is auth-gated; covered separately)
 *   - dynamic segments [slug] — those are resolved via registry walks below
 *   - parallel/interception routes (@*, (..))
 *
 * This is additive: STATIC_ROUTES still wins for entries with hand-curated
 * titles/descriptions/tags; auto-discovered routes get a derived title only.
 *
 * @returns {Route[]}
 */
function discoverAppRoutes() {
  const appDir = path.join(ROOT, 'app')
  /** @type {Route[]} */
  const out = []

  function walk(dir, segments) {
    let entries
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true })
    } catch {
      return
    }
    // Check if this directory has a page.tsx / page.mdx → it's a real route
    const pageEntry = entries.find(
      (e) => e.isFile() && (e.name === 'page.tsx' || e.name === 'page.mdx' || e.name === 'page.jsx')
    )
    if (pageEntry) {
      const href = '/' + segments.join('/')
      let sitemap = true
      let isRedirectOnly = false
      try {
        const source = fs.readFileSync(path.join(dir, pageEntry.name), 'utf8')
        isRedirectOnly = /\bredirect\s*\(/.test(source)
        sitemap =
          !NOINDEX_TRUE_RE.test(source) &&
          !ROBOTS_INDEX_FALSE_RE.test(source)
      } catch {
        /* unreadable pages stay discoverable and sitemap-eligible */
      }
      if (!isRedirectOnly) {
        out.push({
          href: href === '/' ? '/' : href,
          title: segments.length === 0 ? 'FrankX' : titleFromSlug(segments.at(-1)),
          tags: segments.flatMap((s) => s.split('-')).filter((t) => t.length > 1),
          type: 'section',
          ...(sitemap ? {} : { sitemap: false }),
        })
      }
    }
    // Recurse into subdirectories
    for (const entry of entries) {
      if (!entry.isDirectory()) continue
      const name = entry.name
      if (name.startsWith('_')) continue
      if (name.startsWith('.')) continue
      if (name === 'api') continue
      if (name === 'admin') continue
      if (name.startsWith('(') && name.endsWith(')')) {
        // Route group — recurse but don't add to path
        walk(path.join(dir, name), segments)
        continue
      }
      if (name.startsWith('@')) continue // parallel route
      if (name.startsWith('[') && name.endsWith(']')) continue // dynamic segment — registry walks handle these
      walk(path.join(dir, name), [...segments, name])
    }
  }

  try {
    walk(appDir, [])
  } catch {
    /* app dir may not exist in tests */
  }
  return out
}

/**
 * Enumerate every public route on frankx.ai.
 * Order: static catalog (rich metadata) → app/ file-walk (auto-discovery) →
 *        content registries → MDX file walks.
 * Dedup at the end keeps the FIRST occurrence per href, which preserves the
 * richer STATIC_ROUTES entry when both sources have it.
 * @returns {Route[]}
 */
export function enumerateRoutes() {
  /** @type {Route[]} */
  const routes = [...STATIC_ROUTES, ...discoverAppRoutes()]

  // 1. content-index.json — rich blog + product metadata (88 entries)
  const contentIndex = readJson('data/content-index.json')
  if (contentIndex?.entries) {
    for (const entry of contentIndex.entries) {
      if (!entry.href) continue
      routes.push({
        href: entry.href,
        title: entry.title,
        description: entry.description,
        tags: entry.tags,
        type: entry.type === 'blog' ? 'blog' : entry.type === 'product' ? 'product' : 'section',
      })
    }
  }

  // 2. Blog MDX (catch entries not in content-index)
  routes.push(
    ...walkMdx('content/blog', (slug) => `/blog/${slug}`).filter((route) =>
      isCanonicalBlogHref(route.href),
    ),
  )

  // 3. Guides MDX + MD
  routes.push(...walkMdx('content/guides', (slug) => `/guides/${slug}`, ['.mdx', '.md']))

  // 4. Newsletter issues
  routes.push(
    ...walkMdx(
      'content/newsletters/issues',
      (slug) => `/newsletter/archive/${slug}`,
      ['.mdx', '.md'],
    ),
  )

  // 5. Products
  const products = readJson('data/products.json')
  if (Array.isArray(products)) {
    for (const p of products) {
      if (!p.slug) continue
      routes.push({
        href: `/products/${p.slug}`,
        title: p.title || p.name || titleFromSlug(p.slug),
        description: p.description || p.tagline,
        tags: p.tags || tagsFromHref(p.slug),
        type: 'product',
      })
    }
  }

  // 6. Books — TS registry, regex-extracted
  routes.push(...extractFromTsRegistry('data/book-reviews.ts', 'library', (slug) => `/library/${slug}`))
  // Reading guides are structured data; include authors and alternate spellings
  // so site-wide search can find them without importing the full book corpus.
  const readingGuides = readJson('data/library-reading-guides.json')
  if (Array.isArray(readingGuides)) {
    routes.push(...readingGuides.map(book => ({
      href: `/library/${book.slug}`,
      title: `${book.title} — ${book.author}`,
      description: book.summary,
      tags: [...book.categories, ...book.aliases],
      type: 'library',
    })))
  }
  routes.push(...extractFromTsRegistry('data/library-collections.ts', 'library', (slug) => `/library/collections/${slug}`))

  // 7. OS modules — TS registry, regex-extracted
  routes.push(...extractFromTsRegistry('data/os-modules.ts', 'os', (slug) => `/os/${slug}`))

  // 8. AI architecture prototypes/blueprints. The same prototype registry backs
  // /prototype/[id], /blueprint/[slug], and /ai-architecture/[slug].
  const architecturePrototypes = readJson('data/ai-architecture/prototypes.json')
  if (Array.isArray(architecturePrototypes)) {
    for (const p of architecturePrototypes) {
      if (!p.slug) continue
      const base = {
        title: p.title || titleFromSlug(p.slug),
        description: p.subtitle || p.metaDescription || p.overview,
        tags: p.tags || tagsFromHref(p.slug),
        type: 'section',
      }
      routes.push(
        { href: `/prototype/${p.slug}`, ...base },
        { href: `/blueprint/${p.slug}`, ...base },
        { href: `/ai-architecture/${p.slug}`, ...base },
      )
    }
  }

  // 9. Workshops registry (if it has additional entries beyond the static catalog)
  routes.push(...extractFromTsRegistry('data/workshops.ts', 'workshop', (slug) => `/workshops/${slug}`))
  routes.push(...extractFromTsRegistry('data/ai-os-workshop.ts', 'workshop', (slug) => `/workshops/${slug}`))

  // 10. Video vault — individual short detail pages
  const vault = readJson('data/video-vault-100.json')
  if (Array.isArray(vault)) {
    for (const v of vault) {
      if (!v.id || v.format !== 'short') continue
      routes.push({
        href: `/watch/shorts/${v.id}`,
        title: v.title || titleFromSlug(v.id),
        description: v.description,
        tags: ['short', 'video', ...(v.tags || [])],
        type: 'video',
      })
    }
  }

  // Agentic Creator role pages — [role] segment is generated from data/agentic-roles.json.
  // The investor page is noindex pending legal review, so it stays out of the index like the sitemap.
  const agenticRoles = readJson('data/agentic-roles.json')
  if (Array.isArray(agenticRoles?.roles)) {
    for (const role of agenticRoles.roles) {
      if (!role.slug || role.slug === 'investor') continue
      routes.push({
        href: `/agentic-creator/${role.slug}`,
        title: `${role.name}: ${role.headline}`,
        description: role.subline,
        tags: ['agentic creator', 'role', role.name.toLowerCase()],
        type: 'section',
      })
    }
  }

  // Topic hubs use the same registry as the public hub pages.
  routes.push(...extractFromTsRegistry('lib/research/hubs.ts', 'research', (slug) => `/research/hubs/${slug}`))

  // 11. Research domains (TS registry — uses different naming)
  try {
    const raw = fs.readFileSync(path.join(ROOT, 'lib/research/domains.ts'), 'utf8')
    const objectRegex = /\{\s*slug:\s*['"]([^'"]+)['"],\s*(?:title|name):\s*['"]([^'"]+)['"]/g
    let m
    while ((m = objectRegex.exec(raw)) !== null) {
      const [, slug, title] = m
      routes.push({
        href: `/research/${slug}`,
        title,
        tags: ['research', ...tagsFromHref(slug)],
        type: 'research',
      })
    }
  } catch {
    /* may not exist */
  }

  // 12. Partnerships — only partners registered in content/partnerships/index.ts.
  // A raw directory walk emitted config files that exist but are NOT registered
  // (kyndryl.ts) — the /partnerships/[slug] page notFound()s those, so they were
  // sitemap 404s. Follow the imports in index.ts instead: registered partners
  // (including _placeholders/*) are exactly what the page can render.
  try {
    const indexRaw = fs.readFileSync(path.join(ROOT, 'content/partnerships/index.ts'), 'utf8')
    const importRegex = /import\s*\{[^}]*\}\s*from\s*['"]\.\/([^'"]+)['"]/g
    let im
    while ((im = importRegex.exec(indexRaw)) !== null) {
      const rel = im[1]
      if (rel === 'types') continue
      try {
        const partnerRaw = fs.readFileSync(path.join(ROOT, 'content/partnerships', `${rel}.ts`), 'utf8')
        const sm = partnerRaw.match(/slug:\s*['"]([^'"]+)['"]/)
        if (!sm) continue
        routes.push({
          href: `/partnerships/${sm[1]}`,
          title: titleFromSlug(sm[1]),
          tags: ['partnership', sm[1]],
          type: 'partnership',
        })
      } catch {
        /* partner file may not exist */
      }
    }
  } catch {
    /* may not exist */
  }

  // 13. ACOS Packs (dynamic routes based on data/acos/agents.ts)
  try {
    const raw = fs.readFileSync(path.join(ROOT, 'data/acos/agents.ts'), 'utf8')
    const idRegex = /id:\s*['"]([^'"]+)['"]/g
    let m
    const ids = []
    while ((m = idRegex.exec(raw)) !== null) {
      if (!ids.includes(m[1]) && m[1] !== 'content-index') {
        ids.push(m[1])
      }
    }
    const knownPillars = ['content', 'music', 'visuals', 'books', 'workshops', 'research', 'products', 'business', 'personal', 'community', 'meta']
    for (const id of ids) {
      if (knownPillars.includes(id)) {
        routes.push({
          href: `/agents/packs/${id}`,
          title: `${titleFromSlug(id)} Pack`,
          tags: ['agents', 'pack', id],
          type: 'section',
        })
      }
    }
  } catch {
    /* may not exist */
  }

  // LLM Hub — per-model pages from the registry + head-to-head comparison pages.
  // Both are statically generated (generateStaticParams) from these same sources,
  // so enumerating here keeps route-index parity with the live sitemap.
  const modelRegistry = readJson('data/model-registry.json')
  if (modelRegistry?.models) {
    for (const key of Object.keys(modelRegistry.models)) {
      routes.push({
        href: `/llm-hub/${key}`,
        title: `${modelRegistry.models[key].name || titleFromSlug(key)} — Model Hub`,
        tags: ['llm-hub', 'model'],
        type: 'tool',
      })
    }
  }
  try {
    const comparisonsRaw = fs.readFileSync(path.join(ROOT, 'lib/llm-hub/comparisons.ts'), 'utf8')
    const slugRegex = /slug:\s*'([a-z0-9-]+)'/g
    let cm
    while ((cm = slugRegex.exec(comparisonsRaw)) !== null) {
      routes.push({
        href: `/llm-hub/compare/${cm[1]}`,
        title: `${titleFromSlug(cm[1])} — Comparison`,
        tags: ['llm-hub', 'comparison'],
        type: 'tool',
      })
    }
  } catch {
    /* comparisons file may not exist in some checkouts */
  }

  // Deduplicate by href. For a blog URL, the canonical MDX record beats a
  // generic app-discovered section; all other routes preserve first-source
  // precedence to avoid unrelated catalog churn.
  const dedupedByHref = new Map()
  for (const r of routes) {
    if (!isCanonicalBlogHref(r.href)) continue
    const current = dedupedByHref.get(r.href)
    const preferCanonicalBlog =
      r.href.startsWith('/blog/') && current?.type === 'section' && r.type === 'blog'
    if (!current || preferCanonicalBlog) {
      dedupedByHref.set(r.href, r)
    }
  }
  const deduped = [...dedupedByHref.values()]

  // Existence gate — every emitted href must resolve to an actual app/ route
  // (a literal page file, or a dynamic segment that can serve it). Catches
  // hand-curated or registry entries whose page was renamed/removed, which
  // previously shipped as sitemap 404s (/agentic-creator-os, /learning-paths,
  // /shop/templates/<slug> — the templates section has no [slug] route).
  return deduped.filter(
    (r) =>
      !CONSENT_GATED_DISCOVERY_ROUTES.has(r.href) &&
      !RETIRED_DISCOVERY_ROUTE_PREFIXES.some(
        (prefix) => r.href === prefix || r.href.startsWith(`${prefix}/`),
      ) &&
      hasAppRoute(r.href),
  )
}

/**
 * True when `href` resolves against the app/ router: each URL segment matches
 * a literal directory, a dynamic segment ([slug]), or a catch-all page
 * ([...slug] / [[...slug]]), traversing route groups transparently, and the
 * terminal directory contains a page or route handler file.
 *
 * A catch-all that only has route.ts is the agent 404 handler. It must not
 * count as proof that every remaining URL exists, or the sitemap gate would
 * keep dead hrefs.
 *
 * Dynamic matches only prove the route *pattern* exists — registry-backed
 * slugs must still come from the registry that drives the page (which is why
 * enumerateRoutes derives them from the same data files the pages import).
 */
export function hasAppRoute(href) {
  const clean = href.split(/[?#]/)[0]
  if (clean === '/') return true
  const segments = clean.split('/').filter(Boolean)

  const PAGE_FILES = ['page.tsx', 'page.jsx', 'page.mdx', 'route.ts', 'route.js']
  const CATCH_ALL_PAGE_FILES = ['page.tsx', 'page.jsx', 'page.mdx']

  function terminalHere(dir, files) {
    let entries
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true })
    } catch {
      return false
    }
    if (entries.some((e) => e.isFile() && files.includes(e.name))) return true
    // A page may live inside a route group at this level
    return entries.some(
      (e) =>
        e.isDirectory() &&
        e.name.startsWith('(') &&
        e.name.endsWith(')') &&
        terminalHere(path.join(dir, e.name), files),
    )
  }

  function walk(dir, i) {
    if (i === segments.length) return terminalHere(dir, PAGE_FILES)
    let entries
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true })
    } catch {
      return false
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue
      const name = entry.name
      if (name.startsWith('(') && name.endsWith(')')) {
        if (walk(path.join(dir, name), i)) return true
        continue
      }
      if (name.startsWith('[...') || name.startsWith('[[...')) {
        // A root-level catch-all page is the 404 fallback; route.ts alone does not serve pages either.
        if (dir === path.join(ROOT, 'app')) continue
        // A page catch-all serves the rest of the URL. route.ts alone does not.
        if (terminalHere(path.join(dir, name), CATCH_ALL_PAGE_FILES)) return true
        continue
      }
      if (name === segments[i] || (name.startsWith('[') && name.endsWith(']'))) {
        if (walk(path.join(dir, name), i + 1)) return true
      }
    }
    return false
  }

  return walk(path.join(ROOT, 'app'), 0)
}

/** Curated alias map → 301 redirects. Loaded by next.config.mjs + middleware. */
export function loadAliases() {
  const raw = readJson('data/redirect-aliases.json')
  let aliases = {}
  // New schema: { $schema, aliases: { from: to, ... } }
  // Legacy schema (pre-2026-05-21): plain { from: to, ... } map
  if (raw?.aliases && typeof raw.aliases === 'object') {
    aliases = { ...raw.aliases }
  } else if (raw) {
    // Strip $schema/_comment keys from legacy flat map if present
    for (const [k, v] of Object.entries(raw)) {
      if (typeof v === 'string' && k.startsWith('/')) aliases[k] = v
    }
  }

  for (const { source, destination } of BLOG_REDIRECTS) {
    if (aliases[source] && aliases[source] !== destination) {
      throw new Error(
        `Conflicting redirect destinations for ${source}: ${aliases[source]} and ${destination}`,
      )
    }
    aliases[source] = destination
  }

  return aliases
}
