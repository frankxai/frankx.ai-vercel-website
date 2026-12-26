import { OfficialArchitectureAtlas } from '@/components/ai-architecture/OfficialArchitectureAtlas'
import { ArchitectureShowroom } from '@/components/ai-architecture/ArchitectureShowroom'
import RunItCta from '@/components/ai-architecture/RunItCta'
import { PillarGuide, pillarFaqs } from '@/components/ai-architecture/pillar/PillarGuide'
import JsonLd, { FAQPageJsonLd } from '@/components/seo/JsonLd'
import { createMetadata, siteConfig } from '@/lib/seo'
import { buildFrankPerson } from '@/lib/frank-person'
import { FLAGSHIP_CASE_STUDIES } from '@/data/ai-architecture/case-studies'
import Link from 'next/link'

const CANONICAL = 'https://www.frankx.ai/ai-architecture'
const GUIDE_COMMIT = 'dfd96760debe7424655932f6ad5857a3c82f14b3'
const GUIDE_SOURCE = `https://github.com/frankxai/ai-architect/tree/${GUIDE_COMMIT}/guide`
const GUIDE_REVIEWS = `https://github.com/frankxai/ai-architect/blob/${GUIDE_COMMIT}/guide/editorial/review-gates.md`

// Article-shaped metadata belongs to the hub alone. Kept off the segment layout
// so the client-rendered catalog children do not inherit og:type=article and the
// hub's modified date.
export const metadata = createMetadata({
  title: 'AI Architecture: Explore the Systems, Inspect the Code, Start a Build',
  description:
    'Explore retrieval apps, bounded agent teams, persistent cloud workers, and n8n automation. Inspect source-backed diagrams, deploy starters, and read the AI architecture field guide.',
  path: '/ai-architecture',
  type: 'article',
  updatedTime: '2026-10-11',
})

const CONTENTS = [
  { href: GUIDE_SOURCE, label: '2026 working edition (GitHub)' },
  { href: '#what-is-ai-architecture', label: 'What it is' },
  { href: '#reference-stack', label: 'The seven planes' },
  { href: '#choosing-a-shape', label: 'Workflow or agent' },
  { href: '#protocol-layer', label: 'Protocol layer' },
  { href: '#security-baseline', label: 'Security baseline' },
  { href: '#failure-modes', label: 'Failure modes' },
  { href: '#contested', label: 'Contested ground' },
  { href: '#faq', label: 'FAQ' },
  { href: '#keep-reading', label: 'Reading path' },
]

export default function AIArchitecturePage() {
  const author = buildFrankPerson(siteConfig.url)

  return (
    <main>
      <JsonLd
        type="CollectionPage"
        id="ai-architecture-page"
        data={{
          '@id': `${CANONICAL}#page`,
          url: CANONICAL,
          name: 'AI architecture',
          author: { '@id': author['@id'] },
          about: { '@type': 'DefinedTerm', name: 'AI architecture' },
          isPartOf: { '@id': `${siteConfig.url}/#website` },
        }}
      />
      <JsonLd
        type="BreadcrumbList"
        id="ai-architecture-breadcrumbs"
        data={{
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'FrankX', item: 'https://www.frankx.ai' },
            { '@type': 'ListItem', position: 2, name: 'AI architecture', item: CANONICAL },
          ],
        }}
      />
      <FAQPageJsonLd faqs={pillarFaqs} id="ai-architecture-faq" />

      <ArchitectureShowroom />
      <OfficialArchitectureAtlas showHero={false} />

      <nav
        id="working-edition"
        aria-label="Field guide contents"
        className="border-t border-white/5 px-6 py-10"
      >
        <div className="mx-auto max-w-5xl">
          <p className="text-[11px] uppercase tracking-[0.25em] text-white/60">
            The field guide
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {CONTENTS.map((item) => {
              const external = item.href.startsWith('http')
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                    className="surface-2 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/[0.1] px-4 py-2 text-sm text-slate-300 transition-colors motion-reduce:transition-none hover:border-emerald-300/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-void"
                  >
                    {item.label}
                    {external ? (
                      <>
                        <span aria-hidden="true">↗</span>
                        <span className="sr-only"> (opens in new tab)</span>
                      </>
                    ) : null}
                  </a>
                </li>
              )
            })}
          </ul>
          <p className="mt-6 max-w-3xl text-sm leading-6 text-slate-300">
            The AI Architect Guide 2026 working edition adds 16 manuscript files, a source and
            claim ledger, an executable authority-boundary lab, and a September briefing. Its
            GitHub link is pinned to the reviewed source version.{' '}
            <a
              href={GUIDE_REVIEWS}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm text-emerald-300 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-void"
            >
              Final-book reviews remain open.
              <span className="sr-only"> (opens in new tab)</span>
            </a>
          </p>
          <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-300">
            By{' '}
            <Link
              href="/frank-riemer"
              className="rounded-sm text-emerald-300 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-void"
            >
              Frank Riemer, AI Architect
            </Link>
            . For speaking topics and contact details, read the{' '}
            <Link
              href="/media-kit"
              className="rounded-sm text-emerald-300 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-void"
            >
              media kit
            </Link>
            .
          </p>
        </div>
      </nav>

      <section
        id="case-studies"
        aria-label="Flagship architecture case studies"
        className="border-t border-white/5 px-6 py-14"
      >
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs text-emerald-300">FrankX × Starlight Intelligence</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Five flagship architecture case studies
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
                Interactive blueprints with recorded failure traces, explicit maturity labels, and zero-JavaScript
                evidence tables.
              </p>
            </div>
            <Link
              href="/ai-architecture/case-studies"
              className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-white/20 px-5 text-sm font-medium text-white transition hover:border-emerald-400/50 hover:bg-emerald-400/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              View all five studies
            </Link>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {FLAGSHIP_CASE_STUDIES.map((study) => (
              <Link
                key={study.slug}
                href={`/ai-architecture/case-studies/${study.slug}`}
                className="rounded-xl border border-white/10 bg-white/[0.02] p-4 transition-colors hover:border-emerald-400/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="text-emerald-300">{study.number}</span>
                  <span className="text-slate-400">{study.maturityLabel}</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-white">{study.shortTitle}</p>
                <p className="mt-1 font-mono text-xs text-slate-300">{study.heroMetric.value}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <PillarGuide />

      <section className="border-t border-white/5 px-6 py-14" aria-label="Sovereign infrastructure and credits planner">
        <div className="mx-auto flex max-w-5xl flex-col justify-between gap-6 rounded-2xl border border-emerald-400/20 bg-white/[0.02] p-6 md:flex-row md:items-center md:p-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-emerald-300">Sovereign stack &amp; credits planner</p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white">
              Pair startup cloud credits with a portable Hetzner EX44/GEX exit path.
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Generate downloadable Docker Compose, LiteLLM OpenAI routing, and credit-eligibility
              checklists across 6 AI business archetypes before routing production traffic.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/ai-architecture/founder-stack-planner"
              className="inline-flex min-h-11 items-center rounded-full bg-emerald-400 px-5 py-2.5 text-sm font-medium text-slate-950 transition hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              Open stack planner
            </Link>
            <Link
              href="/blog/sovereign-ai-founder-infrastructure-guide-2026"
              className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:border-emerald-300/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              Read founder guide
            </Link>
          </div>
        </div>
      </section>

      {/*
        The field guide gives readers a seven-plane system map. The review is the
        next action: it asks four explicit questions about the hardest decisions to
        reverse and turns the answers into a fix-first verdict.
      */}
      <section className="border-t border-white/5 px-6 py-20">
        <div className="mx-auto max-w-3xl">
          <p className="font-mono text-xs text-emerald-300">Run it</p>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Seven planes map the system. Four decisions produce a verdict.
          </h2>
          <p className="mt-5 leading-7 text-slate-300">
            The architecture review asks four questions about the decisions that are expensive to
            reverse. Answer them for your own system and you get a report naming which are made,
            which are still open, and which to close first — or install the same rubric into the
            coding agent that already has the repository open, and let it grep for the evidence
            instead of asking you.
          </p>
          <RunItCta />
        </div>
      </section>
    </main>
  )
}
