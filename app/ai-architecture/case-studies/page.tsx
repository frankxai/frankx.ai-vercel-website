import Link from 'next/link'
import { ArrowRight, ExternalLink } from 'lucide-react'
import { FLAGSHIP_CASE_STUDIES } from '@/data/ai-architecture/case-studies'
import { createMetadata, siteConfig } from '@/lib/seo'
import { buildFrankPerson } from '@/lib/frank-person'
import type { ArchitectureMaturity } from '@/types/architecture-spec'

const CANONICAL = `${siteConfig.url}/ai-architecture/case-studies`

export const metadata = createMetadata({
  title: 'AI architecture case studies',
  description:
    'Five evidence-backed architecture case studies across agentic operating systems, context routing, Cloudflare-native storage, synthetic ERP adoption, and multimodal rights gates.',
  path: '/ai-architecture/case-studies',
  type: 'article',
  updatedTime: '2026-12-26',
})

const MATURITY_BADGE: Record<ArchitectureMaturity, string> = {
  production: 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300',
  prototype: 'border-cyan-400/35 bg-cyan-400/10 text-cyan-300',
  research: 'border-amber-400/35 bg-amber-400/10 text-amber-300',
  synthetic: 'border-slate-400/35 bg-white/[0.06] text-slate-200',
}

const CREDENTIAL_TRACK = [
  { name: 'Claude Certified Architect – Foundations', org: 'Anthropic Partner Network', status: 'Planned (application pending live portfolio)' },
  { name: 'OpenAI Academy: Build with AI & API Builder Bootcamp', org: 'OpenAI Academy', status: 'Planned (Q1 2027)' },
  { name: 'OpenAI Academy: Lead AI Adoption', org: 'OpenAI Academy', status: 'Planned (Q1 2027)' },
  { name: 'Google Cloud Generative AI Leader → PMLE', org: 'Google Cloud', status: 'Planned (Q1–Q2 2027)' },
  { name: 'Microsoft Applied Skills (Foundry & MCP/A2A labs)', org: 'Microsoft Learn', status: 'Selective (planned)' },
]

function InlineCodeText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g)
  return (
    <>
      {parts.map((part, index) =>
        part.startsWith('`') && part.endsWith('`') && part.length >= 2 ? (
          <code
            key={index}
            className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[0.9em] text-emerald-200/95"
          >
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        ),
      )}
    </>
  )
}

export default function CaseStudiesIndexPage() {
  const author = buildFrankPerson(siteConfig.url)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${CANONICAL}#page`,
        url: CANONICAL,
        name: 'AI architecture case studies',
        description:
          'Five evidence-backed reference architectures separating research, prototype, and synthetic evidence.',
        author: { '@id': author['@id'] },
        publisher: {
          '@type': 'Organization',
          name: 'FrankX × Starlight Intelligence',
          url: siteConfig.url,
        },
        dateModified: '2026-12-26',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'FrankX', item: siteConfig.url },
          { '@type': 'ListItem', position: 2, name: 'AI architecture', item: `${siteConfig.url}/ai-architecture` },
          { '@type': 'ListItem', position: 3, name: 'Case studies', item: CANONICAL },
        ],
      },
    ],
  }

  return (
    <main className="min-h-screen bg-[#0a0a0b] text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="border-b border-white/10 px-6 pb-16 pt-32">
        <div className="mx-auto max-w-6xl">
          <p className="font-mono text-xs text-emerald-300">FrankX × Starlight Intelligence · 2026–2027 edition</p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Five AI architecture case studies
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-300">
            Every study follows one evidence contract: business problem, design constraints, architecture decisions,
            working implementation, evaluations, measured outcomes, and explicit limitations. Prototypes, research
            receipts, and synthetic fixtures are labeled directly — never dressed up as customer production SLAs.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/ai-architecture/case-studies/enterprise-agentic-operating-system"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-medium text-[#0a0a0b] transition-colors hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              Read study 01
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="https://starlightintelligence.ai/research/enterprise-agent-reliability"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              Reliability benchmark spec
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Case study cards */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-6xl space-y-6">
          {FLAGSHIP_CASE_STUDIES.map((study) => (
            <article
              key={study.slug}
              className="group rounded-2xl border border-white/10 bg-white/[0.02] p-6 transition-colors hover:border-white/25 sm:p-8"
            >
              <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs tabular-nums text-emerald-300">{study.number}</span>
                    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${MATURITY_BADGE[study.maturity]}`}>
                      {study.maturityLabel}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {study.primaryAlignment.join(' · ')}
                    </span>
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                    <Link
                      href={`/ai-architecture/case-studies/${study.slug}`}
                      className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                    >
                      {study.title}
                    </Link>
                  </h2>
                  <p className="mt-3 max-w-3xl text-base leading-7 text-slate-300">
                    <InlineCodeText text={study.subtitle} />
                  </p>
                  <p className="mt-4 max-w-3xl rounded-xl border border-white/10 bg-[#0d0f13] px-4 py-3 text-sm leading-6 text-slate-300">
                    <span className="font-mono text-[11px] text-amber-300">Failure trace: </span>
                    <InlineCodeText text={study.failureTraceHighlight.title} />
                  </p>
                </div>

                <div className="flex flex-col justify-between gap-4 border-t border-white/10 pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                  <div>
                    <p className="font-mono text-[11px] text-slate-400">{study.heroMetric.label}</p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums text-white">{study.heroMetric.value}</p>
                    <p className="mt-1 text-xs leading-5 text-slate-400">{study.heroMetric.context}</p>
                  </div>
                  <Link
                    href={`/ai-architecture/case-studies/${study.slug}`}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-white transition-colors hover:border-emerald-400/50 hover:bg-emerald-400/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  >
                    Inspect blueprint &amp; evidence
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Dual-edition architecture */}
      <section className="border-t border-white/10 px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Dual-edition research surfaces
          </h2>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-300">
            Practitioner narratives, versioned benchmarks, guided reproduction labs, and open JSON schemas live on
            separate canonical domains so each surface answers a distinct search intent without duplicate content.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-emerald-400/25 bg-emerald-400/[0.03] p-5">
              <p className="font-mono text-xs text-emerald-300">frankx.ai</p>
              <p className="mt-2 text-sm leading-6 text-slate-200">
                First-person architecture decisions, interactive measured blueprints, failure post-mortems, and trade-offs.
              </p>
            </div>
            <a
              href="https://starlightintelligence.ai/research/enterprise-agent-reliability"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-white/10 bg-white/[0.02] p-5 transition-colors hover:border-cyan-400/40"
            >
              <p className="font-mono text-xs text-cyan-300">starlightintelligence.ai</p>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Institutional benchmark specifications, draft pre-registrations, versioned receipts, and counterexamples.
              </p>
            </a>
            <a
              href="https://starlightintelligence.academy"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-white/10 bg-white/[0.02] p-5 transition-colors hover:border-white/25"
            >
              <p className="font-mono text-xs text-slate-200">starlightintelligence.academy</p>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Guided reproduction labs, cohort exercises, and evaluation rubrics.
              </p>
            </a>
            <a
              href="https://starlightintelligence.org"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-white/10 bg-white/[0.02] p-5 transition-colors hover:border-white/25"
            >
              <p className="font-mono text-xs text-slate-200">starlightintelligence.org</p>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Public ArchitectureSpec schemas, reproducibility specs, and public downloads (per-repo license).
              </p>
            </a>
          </div>
        </div>
      </section>

      {/* Honest planned credential roadmap */}
      <section className="border-t border-white/10 px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-white">
            Official ecosystem credential track (planned)
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
            None of the credentials below are listed as earned today. They are scheduled for Q1–Q2 2027 once the
            reference architectures and benchmark specifications are live.
          </p>
          <div className="mt-6 overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.02] font-mono text-xs text-slate-400">
                  <th scope="col" className="px-4 py-3 font-medium">Program</th>
                  <th scope="col" className="px-4 py-3 font-medium">Issuer</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {CREDENTIAL_TRACK.map((item) => (
                  <tr key={item.name}>
                    <th scope="row" className="px-4 py-3 font-medium text-white">{item.name}</th>
                    <td className="px-4 py-3 text-slate-300">{item.org}</td>
                    <td className="px-4 py-3 font-mono text-xs text-amber-300">{item.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  )
}
