import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react'
import { MeasuredArchitecture } from '@/components/ai-architecture/MeasuredArchitecture'
import { FLAGSHIP_CASE_STUDIES, getCaseStudyBySlug, getCaseStudySlugs } from '@/data/ai-architecture/case-studies'
import { createMetadata, siteConfig } from '@/lib/seo'
import { buildFrankPerson } from '@/lib/frank-person'
import type { ArchitectureMaturity, CaseStudySectionBlock } from '@/types/architecture-spec'

interface Props {
  params: Promise<{ slug: string }>
}

const MATURITY_BADGE: Record<ArchitectureMaturity, string> = {
  production: 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300',
  prototype: 'border-cyan-400/35 bg-cyan-400/10 text-cyan-300',
  research: 'border-amber-400/35 bg-amber-400/10 text-amber-300',
  synthetic: 'border-slate-400/35 bg-white/[0.06] text-slate-200',
}

export async function generateStaticParams() {
  return getCaseStudySlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const study = getCaseStudyBySlug(slug)
  if (!study) {
    return createMetadata({
      title: 'Case study not found',
      description: 'The requested AI architecture case study was not found.',
      path: `/ai-architecture/case-studies/${slug}`,
      noindex: true,
    })
  }

  return createMetadata({
    title: `${study.number} — ${study.title}`,
    description: study.subtitle,
    path: `/ai-architecture/case-studies/${study.slug}`,
    type: 'article',
    publishedTime: study.publishedDate,
    updatedTime: study.updatedDate,
    image: `/images/ai-architecture/case-studies/${study.slug}.svg`,
    keywords: study.keywords,
  })
}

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

function SectionRenderer({ id, block }: { id: string; block: CaseStudySectionBlock }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-white/10 py-10">
      <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-[1.75rem]">
        {block.heading}
      </h2>
      <p className="mt-2 text-base font-medium text-slate-200">
        <InlineCodeText text={block.summary} />
      </p>
      <div className="mt-4 space-y-4 text-base leading-7 text-slate-300">
        {block.paragraphs.map((paragraph, index) => (
          <p key={index}>
            <InlineCodeText text={paragraph} />
          </p>
        ))}
      </div>
      {block.bullets && block.bullets.length > 0 ? (
        <ul className="mt-5 space-y-2.5 border-l-2 border-emerald-400/35 pl-5 text-sm leading-6 text-slate-200">
          {block.bullets.map((bullet, index) => (
            <li key={index}>
              <InlineCodeText text={bullet} />
            </li>
          ))}
        </ul>
      ) : null}
      {block.table ? (
        <div className="mt-6 overflow-x-auto rounded-xl border border-white/10 bg-white/[0.015]">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <caption className="border-b border-white/10 px-4 py-2.5 text-left font-mono text-xs text-slate-400">
              {block.table.caption}
            </caption>
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02] font-mono text-xs text-slate-300">
                {block.table.headers.map((header) => (
                  <th key={header} scope="col" className="px-4 py-2.5 font-medium">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-200">
              {block.table.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) =>
                    cellIndex === 0 ? (
                      <th key={cellIndex} scope="row" className="px-4 py-2.5 font-medium text-white">
                        {cell}
                      </th>
                    ) : (
                      <td key={cellIndex} className="px-4 py-2.5 text-slate-300">
                        {cell}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {block.codeBlock ? (
        <div className="mt-6 overflow-hidden rounded-xl border border-white/10 bg-[#0d0f13]">
          <div className="border-b border-white/10 px-4 py-2 font-mono text-[11px] text-slate-400">
            {block.codeBlock.label}
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-slate-200">
            <code>{block.codeBlock.code}</code>
          </pre>
        </div>
      ) : null}
    </section>
  )
}

export default async function CaseStudyDetailPage({ params }: Props) {
  const { slug } = await params
  const study = getCaseStudyBySlug(slug)
  if (!study) notFound()

  const canonicalUrl = `${siteConfig.url}/ai-architecture/case-studies/${study.slug}`
  const svgUrl = `${siteConfig.url}/images/ai-architecture/case-studies/${study.slug}.svg`
  const specUrl = `${siteConfig.url}/data/ai-architecture/case-studies/${study.slug}.spec.json`
  const author = buildFrankPerson(siteConfig.url)

  const currentIndex = FLAGSHIP_CASE_STUDIES.findIndex((s) => s.slug === study.slug)
  const prevStudy = currentIndex > 0 ? FLAGSHIP_CASE_STUDIES[currentIndex - 1] : null
  const nextStudy = currentIndex < FLAGSHIP_CASE_STUDIES.length - 1 ? FLAGSHIP_CASE_STUDIES[currentIndex + 1] : null

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        '@id': `${canonicalUrl}#article`,
        url: canonicalUrl,
        headline: `${study.number} — ${study.title}`,
        description: study.subtitle,
        datePublished: study.publishedDate,
        dateModified: study.updatedDate,
        author: { '@id': author['@id'] },
        publisher: {
          '@type': 'Organization',
          name: 'FrankX × Starlight Intelligence',
          url: siteConfig.url,
        },
        image: {
          '@type': 'ImageObject',
          url: svgUrl,
          caption: study.spec.title,
        },
        mainEntityOfPage: canonicalUrl,
        keywords: study.keywords.join(', '),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'FrankX', item: siteConfig.url },
          { '@type': 'ListItem', position: 2, name: 'AI architecture', item: `${siteConfig.url}/ai-architecture` },
          { '@type': 'ListItem', position: 3, name: 'Case studies', item: `${siteConfig.url}/ai-architecture/case-studies` },
          { '@type': 'ListItem', position: 4, name: `${study.number} — ${study.shortTitle}`, item: canonicalUrl },
        ],
      },
      ...(study.hasDownloadableSpec
        ? [
            {
              '@type': 'Dataset',
              '@id': `${canonicalUrl}#spec`,
              name: `${study.title} — ArchitectureSpec JSON`,
              description: study.maturityNote,
              url: canonicalUrl,
              distribution: {
                '@type': 'DataDownload',
                encodingFormat: 'application/json',
                contentUrl: specUrl,
              },
            },
          ]
        : []),
    ],
  }

  return (
    <main className="min-h-screen bg-[#0a0a0b] text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Header & first-30% GEO extraction block */}
      <header className="border-b border-white/10 px-6 pb-12 pt-32">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/ai-architecture/case-studies"
            className="inline-flex min-h-9 items-center gap-1.5 font-mono text-xs text-slate-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All five case studies
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-xs tabular-nums text-emerald-300">Case study {study.number}</span>
            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${MATURITY_BADGE[study.maturity]}`}>
              {study.maturityLabel}
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              {study.primaryAlignment.join(' · ')}
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              Updated {study.updatedDate} · {study.readingMinutes} min read
            </span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            {study.title}
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-300">{study.subtitle}</p>

          {/* Answer-first GEO block */}
          <div className="mt-7 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.03] p-5 sm:p-6">
            <p className="font-mono text-[11px] text-emerald-300">Summary and evidence boundary</p>
            <p className="mt-2 text-base leading-7 text-slate-100">
              <InlineCodeText text={study.leadSummary} />
            </p>
            <p className="mt-3 text-xs leading-5 text-slate-300">
              <span className="font-mono text-amber-300">Maturity disclosure: </span>
              <InlineCodeText text={study.maturityNote} />
            </p>
          </div>

          {/* Primary verified metrics */}
          <dl className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <dt className="font-mono text-[11px] text-slate-400">{study.heroMetric.label}</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums text-white">{study.heroMetric.value}</dd>
            </div>
            {study.secondaryMetrics.map((metric) => (
              <div key={metric.label} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                <dt className="font-mono text-[11px] text-slate-400">{metric.label}</dt>
                <dd className="mt-1 text-xl font-semibold tabular-nums text-white">{metric.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <article className="px-6 py-8">
        <div className="mx-auto max-w-5xl">
          {/* Interactive measured blueprint */}
          <MeasuredArchitecture spec={study.spec} slug={study.slug} />

          {/* Decision matrix */}
          <section id="decision-summary" className="border-t border-white/10 py-10">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-white">Key decisions and trade-offs</h2>
            <div className="mt-5 overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.02] font-mono text-xs text-slate-300">
                    <th scope="col" className="px-4 py-3 font-medium">Decision</th>
                    <th scope="col" className="px-4 py-3 font-medium">Constraint</th>
                    <th scope="col" className="px-4 py-3 font-medium">Rejected alternative</th>
                    <th scope="col" className="px-4 py-3 font-medium">Trade-off</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-200">
                  {study.decisions.map((d, i) => (
                    <tr key={i}>
                      <th scope="row" className="px-4 py-3 font-medium text-white">
                        <InlineCodeText text={d.decision} />
                      </th>
                      <td className="px-4 py-3 text-slate-300">
                        <InlineCodeText text={d.constraint} />
                      </td>
                      <td className="px-4 py-3 text-slate-300">
                        <InlineCodeText text={d.rejectedAlternative} />
                      </td>
                      <td className="px-4 py-3 text-slate-300">
                        <InlineCodeText text={d.tradeoff} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 7-part evidence contract */}
          <SectionRenderer id="business-problem" block={study.sections.businessProblem} />
          <SectionRenderer id="design-constraints" block={study.sections.designConstraints} />
          <SectionRenderer id="architecture-decisions" block={study.sections.architectureDecisions} />
          <SectionRenderer id="working-implementation" block={study.sections.workingImplementation} />
          <SectionRenderer id="evaluations" block={study.sections.evaluations} />
          <SectionRenderer id="measured-outcomes" block={study.sections.measuredOutcomes} />
          <SectionRenderer id="limitations" block={study.sections.limitations} />

          {/* Evidence ledger */}
          <section id="evidence-refs" className="border-t border-white/10 py-10">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-white">Evidence references</h2>
            <div className="mt-5 overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.02] font-mono text-[11px] text-slate-400">
                    <th scope="col" className="px-4 py-2.5 font-medium">ID</th>
                    <th scope="col" className="px-4 py-2.5 font-medium">Claim</th>
                    <th scope="col" className="px-4 py-2.5 font-medium">Source reference</th>
                    <th scope="col" className="px-4 py-2.5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-200">
                  {study.evidenceRefs.map((ref) => (
                    <tr key={ref.id}>
                      <th scope="row" className="px-4 py-2.5 font-mono text-emerald-300">{ref.id}</th>
                      <td className="px-4 py-2.5 text-slate-200">
                        <InlineCodeText text={ref.claim} />
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-400">{ref.sourceRef}</td>
                      <td className="px-4 py-2.5 font-mono text-slate-300">{ref.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Truthful Authorship & Verification Colophon */}
          <aside className="mt-6 rounded-2xl border border-white/10 bg-white/[0.02] p-6">
            <p className="font-mono text-xs text-slate-400">Authorship and verification colophon</p>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="font-mono text-[11px] text-slate-400">Editorial collaboration</dt>
                <dd className="mt-1 text-white">{study.colophon.editorialIdentity}</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] text-slate-400">Architect &amp; author</dt>
                <dd className="mt-1 text-white">{study.colophon.architect}</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] text-slate-400">Verified date</dt>
                <dd className="mt-1 font-mono text-slate-200">{study.colophon.verifiedDate}</dd>
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <dt className="font-mono text-[11px] text-slate-400">Source revision &amp; checker</dt>
                <dd className="mt-1 font-mono text-xs text-slate-300">
                  {study.colophon.sourceCommit} · {study.colophon.independentChecker}
                </dd>
              </div>
            </dl>
            <p className="mt-4 text-xs leading-5 text-slate-400">{study.colophon.evidenceNote}</p>
          </aside>

          {/* Related links */}
          <section className="mt-10 grid gap-4 border-t border-white/10 pt-10 md:grid-cols-3">
            {study.relatedLinks.map((link) =>
              link.external ? (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-white/10 bg-white/[0.02] p-4 transition-colors hover:border-cyan-400/40"
                >
                  <p className="flex items-center gap-1.5 text-sm font-medium text-white">
                    {link.label}
                    <ExternalLink className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  </p>
                  <p className="mt-1.5 text-xs leading-5 text-slate-400">{link.description}</p>
                </a>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-xl border border-white/10 bg-white/[0.02] p-4 transition-colors hover:border-emerald-400/40"
                >
                  <p className="text-sm font-medium text-white">{link.label}</p>
                  <p className="mt-1.5 text-xs leading-5 text-slate-400">{link.description}</p>
                </Link>
              ),
            )}
          </section>

          {/* Previous / next navigation */}
          <nav aria-label="Case study pagination" className="mt-10 flex flex-wrap justify-between gap-4 border-t border-white/10 pt-8">
            {prevStudy ? (
              <Link
                href={`/ai-architecture/case-studies/${prevStudy.slug}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-5 text-sm text-slate-200 hover:border-white/30 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {prevStudy.number} — {prevStudy.shortTitle}
              </Link>
            ) : <span />}
            {nextStudy ? (
              <Link
                href={`/ai-architecture/case-studies/${nextStudy.slug}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-5 text-sm text-slate-200 hover:border-white/30 hover:text-white"
              >
                {nextStudy.number} — {nextStudy.shortTitle}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : null}
          </nav>
        </div>
      </article>
    </main>
  )
}
