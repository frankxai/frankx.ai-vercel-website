import { getAllBlogPosts } from '@/lib/blog'
import { getAllGuides } from '@/lib/guides'
import prototypesData from '@/data/ai-architecture/prototypes.json'
import { bookReviews } from '@/data/book-reviews'
import { osModules } from '@/data/os-modules'
import { researchDomains } from '@/lib/research/domains'
import { contentLicense, siteConfig } from '@/lib/seo'
import { getProductCards, productPublicPath } from '@/lib/products'
import { buildServicesLlmsSection } from '@/lib/services-llms'
import { getPublishedBooks } from '@/app/books/lib/books-registry'
import type { ArchitecturePrototype } from '@/types/ai-architecture'

const SITE_URL = siteConfig.url

/**
 * /llms-full.txt — comprehensive AEO surface with per-page tldrs.
 * Sibling of /llms.txt (concise). Useful for AI agents that want richer context
 * before deep-fetching individual pages.
 */
export async function GET() {
  const allPosts = getAllBlogPosts()
  const allGuides = getAllGuides()
  const blueprints = prototypesData as ArchitecturePrototype[]

  const guidesSection = allGuides
    .map(
      (g) => `### ${g.title}
${SITE_URL}/guides/${g.slug}
${g.category || 'Guide'} · ${g.updated || g.date}

${g.description}
`
    )
    .join('\n')

  const blueprintsSection = blueprints
    .map(
      (b) => `### ${b.title}
${SITE_URL}/ai-architecture/${b.slug}
Category: ${b.category} · Difficulty: ${b.difficulty}

${b.metaDescription || b.subtitle}
`
    )
    .join('\n')

  const blogSection = allPosts
    .map((p) => {
      const summary = p.tldr || p.description || ''
      const tags = p.tags?.length ? ` [${p.tags.slice(0, 5).join(', ')}]` : ''
      return `### ${p.title}
${SITE_URL}/blog/${p.slug}
${p.category || 'AI & Systems'} · ${p.date || 'undated'}${tags}

${summary}
`
    })
    .join('\n')

  const osSection = osModules
    .map(
      (m) => `### ${m.name}
${SITE_URL}${m.route}
Status: ${m.status} · Color: ${m.color} · Shipped: ${m.shipped}

${m.oneLine}

${m.description || ''}

Connects to: ${m.connectsTo?.join(', ') || 'standalone'}
Artifacts: ${m.artifacts?.slice(0, 5).join(', ') || '—'}
`
    )
    .join('\n')

  const librarySection = bookReviews
    .map(
      (b) => `### ${b.title} — ${b.author}
${SITE_URL}/library/${b.slug}
${b.categories?.join(', ') || ''}${b.publicationYear ? ` · ${b.publicationYear}` : ''}${!b.guide && b.rating ? ` · ${b.rating}/5` : ''}
${b.guide ? `Entry: editorial reading guide · ${b.guide.kind} · ${b.guide.tradition}\nEdition note: ${b.guide.editionNote}\nSources: ${b.guide.sources.map(source => `${source.title}: ${source.url}`).join('; ')}` : b.capture ? 'Entry: reading field note with source capture.' : 'Entry: book review.'}

${b.tldr || ''}

Best for: ${b.bestFor?.slice(0, 3).join('; ') || '—'}
`
    )
    .join('\n')

  // Frank's own books at /books/<slug>. Arcanea titles are left out, matching
  // the rule that keeps Arcanea mythology out of FrankX copy.
  const booksSection = getPublishedBooks('en')
    .filter((b) => !b.slug.startsWith('arcanea-'))
    .map(
      (b) => `### ${b.title}
${SITE_URL}/books/${b.slug}
Status: ${b.status === 'published' ? 'published' : 'in progress'}${b.subtitle ? ` · ${b.subtitle}` : ''}

${b.description}
`
    )
    .join('\n')

  const productsSection = getProductCards()
    .map(
      (p) => `### ${p.name}
${SITE_URL}${productPublicPath(p.href.slice('/products/'.length))}
${p.category || 'Product'}

${p.headline}${p.summary && p.summary !== p.headline ? `\n\n${p.summary}` : ''}
`
    )
    .join('\n')

  const researchSection = researchDomains
    .map(
      (d) => `### ${d.title}
${SITE_URL}/research/${d.slug}
Category: ${d.category}

${d.subtitle}
`
    )
    .join('\n')

  const content = `# FrankX — Comprehensive Site Map (llms-full.txt)

> Personal hub of Frank X. Riemer, AI Architect and Creator. Songs made with Suno. ${siteConfig.description}

This is the deep-link variant of /llms.txt — designed for AI agents that benefit from per-page summaries before fetching full content. For the concise version see [/llms.txt](${SITE_URL}/llms.txt).

The site combines enterprise-grade AI architecture (multi-agent orchestration, MCP, agentic SDLC) with creative practice (AI music production, content systems, practical creator workflows). Frank translates lessons from enterprise-scale AI/cloud work into free personal-scale tooling for creators. Independent project. Not affiliated with, endorsed by, or sponsored by Oracle.

## Brand Voice & Editorial Stance
- **North star:** Elite Creator. AI Architect. Humble Excellence.
- **Title:** "AI Architect" as the standard public title
- **Position:** Bridge between enterprise AI and personal creator tooling
- **Refusal list:** stock-photo people on laptops, generic SaaS hero language ("empower your team", "unlock your potential", "next-level"), spinning loaders >400ms, two equal CTAs, AI-slop phrases ("delve into", "dive deep", "unleash", "harness", "in conclusion")

## Work with Frank
${buildServicesLlmsSection(SITE_URL)}

## Foundations
- [Homepage](${SITE_URL}/): Hub with recent work and primary funnels
- [Frank Riemer](${SITE_URL}/frank-riemer): Canonical founder/entity page for Frank Riemer and FrankX
- [About Frank](${SITE_URL}/about): Story, identity, work patterns
- [Core Qualities](${SITE_URL}/qualities): Freedom, Mastery, Meaning, and Connection — a public, evolving constitution for the work
- [Freedom](${SITE_URL}/qualities/freedom): Agency and optionality as the direction of the system
- [Mastery](${SITE_URL}/qualities/mastery): Inherited craft, durable skill, and judgment as the method
- [Meaning](${SITE_URL}/qualities/meaning): Relevance, purpose, and coherence as the compass
- [Connection](${SITE_URL}/qualities/connection): Trust, belonging, and collective capability as the multiplier
- [Media Kit](${SITE_URL}/media-kit): Press bio, story angles, speaking topics, public proof, editorial boundaries, and contact

## Claude Code, Agent Skills & Implementation Guides

- [Claude Code & Agent Skills Hub](${SITE_URL}/skills): Reusable SKILL.md modules, skill builder, and agent installation workflows
- [Skills Catalog](${SITE_URL}/resources/skills): Curated agent skills across coding, content, research, and operations
- [Guides Index](${SITE_URL}/guides): All published implementation guides
- [Claude Skills Library (GitHub)](https://github.com/frankxai/claude-skills-library): Modular SKILL.md definitions and evaluation harnesses

${guidesSection}

## AI Architecture & Blueprints

- [AI Architecture Hub](${SITE_URL}/ai-architecture): Reference architectures, cost estimators, and governance patterns
- [Blueprints Index](${SITE_URL}/ai-architecture/blueprints): Interactive architecture specifications
- [Multi-Cloud Comparison](${SITE_URL}/ai-architecture/multi-cloud-comparison): AWS Bedrock, Azure AI Foundry, Google Vertex AI, and OCI GenAI

${blueprintsSection}

## Founder Path
Founder Stack → Foundry or Founder's Circle → Human Layer and Signal Loop.
- [Founder Stack](${SITE_URL}/founder-stack): Diagnose the current constraint across State, Signal, Systems, Scale, and Stewardship
- [Foundry](${SITE_URL}/foundry): Apply for an evaluated operating-system install adapted to the founder's business
- [Founder's Circle](${SITE_URL}/founders-circle): Application-only quarterly strategic AI retainer for consequential decisions
- [Orchestrator Lab](${SITE_URL}/orchestrator-lab): Six live weeks for founders to design, test and run an agent system for one real job. Ten seats, 1 February to 12 March 2027, €1,490 plus VAT, business buyers only
- [Human Layer](${SITE_URL}/human-layer): Evidence-aware founder statecraft governed by established, emerging, experiential, and symbolic lenses
- [Signal Loop](${SITE_URL}/newsletter): Main founder letter, with additional editorial lanes available through the newsletter hub
- [Start Here](${SITE_URL}/start): Founder-led entry spine for new visitors
- [Peak State Systems](${SITE_URL}/peak-performance): Evidence-led attention, energy, recovery, environment, and review loops; educational, see page disclosures
- [Build with Me](${SITE_URL}/build): Product ladder: see /build; prices on each product page.

## Books

Books written by Frank, free to read online. Status says whether every chapter is out.

- [Books](${SITE_URL}/books): All FrankX books

${booksSection}

## Products

Price and availability (available now, waitlist, or application) are stated on each product page, not here.

- [Products](${SITE_URL}/products): Index of FrankX products

${productsSection}

## Resources

- [Resources](${SITE_URL}/resources): Templates, playbooks, affiliate programs, and GitHub repo maps
- [Templates](${SITE_URL}/resources/templates): Downloadable AI implementation and governance templates
- [Vibe coding stack 2027](${SITE_URL}/resources/vibe-coding): Thirteen tools from first prompt to agentic engineering, with January 2027 prices, a cost calculator and a guide for each tool
- [Builder stack](${SITE_URL}/resources/builder-stack): Design, publishing, and payment tools, with which programs are open or closed
- [SEO and AEO workflow](${SITE_URL}/resources/seo-aeo): Turn search evidence into a reviewable website change; free evidence and measurement templates

## Operating Systems

${osSection}

## Library OS — Book Intelligence

The Library combines book reviews, personal reading field notes, and editorial reading guides. Available depth varies by entry. The spiritual guides identify traditions, text type, editions, reading paths, and sources; they do not claim a personal reading or assign a star rating. Some existing reviews also include quotations, chapter summaries, FAQs, or videos.

- [Library Index](${SITE_URL}/library): Search by title, author, tradition, or idea; browse six curated collections
- [Library Approach](${SITE_URL}/library/approach): Manifesto and methodology
- [Library Build](${SITE_URL}/library/build): How to build your own
- [Library Quotes](${SITE_URL}/library/quotes): Curated quotations across all books
- Open source: https://github.com/frankxai/library-os

${librarySection}

## Research Hub

The Research Hub is a multi-agent research operation with daily-scan, deep-research, and synthesis modes. Each domain has validated sources, methodology notes, and a curated reading list.

- [Research Index](${SITE_URL}/research): Domain registry
- [Sources](${SITE_URL}/research/sources): Source validation rules
- [Methodology](${SITE_URL}/research/methodology): How research is conducted

${researchSection}

## Workshops

- [Build First AI Agent](${SITE_URL}/workshops/build-first-ai-agent): Multi-path workshop with Vercel AI SDK + Claude Agent SDK + Google ADK branches
- [Ikigai Branding](${SITE_URL}/workshops/ikigai-branding): Brand discovery wizard with persistent Coach GPT
- [AI 2026 Graduates](${SITE_URL}/workshops/ai-2026-graduates): Career path workshop for technical graduates
- [AI Music Masterclass](${SITE_URL}/workshops/ai-music-masterclass): Suno-grade music production with frequency science

## Personal

- [Papa](${SITE_URL}/papa): Witali Riemer (1969-2018) — Frank's father. Wolgadeutsche heritage, life timeline, witness page in German + English
- [Familie](${SITE_URL}/familie): Family hub
- [Chronicle](${SITE_URL}/chronicle): The reflective layer of FrankX OS — weekly Palace Review, monthly Survey, quarterly Constellation Census, annual Legacy Audit

## All Recent Writing (full list, ${allPosts.length} posts)

${blogSection}

## API Surfaces (for agentic interaction)

- [/api/mcp](${SITE_URL}/api/mcp): Read-only Model Context Protocol server (Streamable HTTP)
- [/api/mcp/server-card](${SITE_URL}/api/mcp/server-card): MCP server card metadata
- [/api/v1](${SITE_URL}/api/v1): Public JSON read catalog
- [/openapi.json](${SITE_URL}/openapi.json): OpenAPI 3.1 specification
- [/.well-known/ai-catalog.json](${SITE_URL}/.well-known/ai-catalog.json): SEP-2127 AI catalog discovery

## Open Source Repositories

- [Claude Skills Library](https://github.com/frankxai/claude-skills-library): Modular SKILL.md definitions and evaluation harnesses
- [MCP Doctor](https://github.com/frankxai/mcp-doctor): Diagnostic CLI for MCP server setups
- [Library OS](https://github.com/frankxai/library-os): MIT-licensed book intelligence system
- [Starlight Intelligence System](https://github.com/frankxai/Starlight-Intelligence-System): MIT-licensed substrate (memory palace, IS layers, voice operator)
- [GitHub profile](https://github.com/frankxai): All public repos

## Licence

Written content on frankx.ai: ${contentLicense.notice} Terms: ${contentLicense.url}. Each article declares its canonical URL with <link rel="canonical">.

## Useful References

- [llms.txt](${SITE_URL}/llms.txt): Concise site map (sibling file)
- [sitemap.xml](${SITE_URL}/sitemap.xml): Full URL inventory
- [rss.xml](${SITE_URL}/rss.xml): RSS 2.0 feed (50 latest posts)
- [Newsletter archive](${SITE_URL}/newsletter): Past weekly dispatches

---
Generated dynamically from canonical source files. Last updated: ${new Date().toISOString()}
`

  return new Response(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  })
}

export const revalidate = 3600
