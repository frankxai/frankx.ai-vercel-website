import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ArrowLeft, ShieldCheck } from 'lucide-react'
import { siteConfig, defaultTwitterImages, defaultOpenGraphImages } from '@/lib/seo'
import { designExperiments, getExperimentBySlug } from '@/lib/design-lab/experiments'
import {
  listArenaRounds,
  getArenaRound,
  getArenaBriefSlugEntries,
  getArenaArtifactHtml,
  type ArenaRoundReceipt,
} from '@/lib/design-lab/arena-rounds'
import DesignLabExperimentPage from './DesignLabExperimentPage'

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const legacySlugs = designExperiments.map((e) => ({ slug: e.slug }))
  const roundSlugs = listArenaRounds().map((r) => ({ slug: r.roundId }))
  const briefSlugs = getArenaBriefSlugEntries().map((b) => ({ slug: b.slug }))
  return [...roundSlugs, ...briefSlugs, ...legacySlugs]
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const round = getArenaRound(slug)
  if (round) {
    return {
      title: `${round.title} | Design Lab`,
      description: `${round.summary.totalEntries} verified entries across ${round.briefs.length} briefs with SHA-256 receipts and cross-provider blind judging.`,
      alternates: { canonical: `${siteConfig.url}/design-lab/${round.roundId}` },
      openGraph: {
        images: defaultOpenGraphImages,
        title: `${round.title} | Design Lab`,
        description: `${round.summary.totalEntries} verified entries with Skill Lift deltas.`,
        type: 'article',
        url: `${siteConfig.url}/design-lab/${round.roundId}`,
      },
      twitter: { images: defaultTwitterImages, card: 'summary_large_image', title: round.title },
    }
  }

  const briefHit = getArenaBriefSlugEntries().find((b) => b.slug === slug)
  if (briefHit) {
    return {
      title: `${briefHit.brief.title} | Design Lab`,
      description: briefHit.brief.summary,
      alternates: { canonical: `${siteConfig.url}/design-lab/${briefHit.slug}` },
    }
  }

  const experiment = getExperimentBySlug(slug)
  if (!experiment) return {}
  return {
    title: `${experiment.title} (Archived Feb 2026) | Design Lab`,
    description: `Historical pre-receipt study from ${experiment.startedAt}: ${experiment.subtitle}`,
    alternates: { canonical: `${siteConfig.url}/design-lab/${experiment.slug}` },
  }
}

function ArenaReceiptView({
  round,
  briefFilter,
  heading,
  subheading,
}: {
  round: ArenaRoundReceipt
  briefFilter?: string
  heading: string
  subheading: string
}) {
  const entries = briefFilter
    ? round.entries.filter((e) => e.briefId === briefFilter)
    : round.entries
  const sorted = [...entries].sort((a, b) => b.overallScore - a.overallScore)
  const judgments = briefFilter
    ? round.judgments.filter((j) => j.briefId === briefFilter)
    : round.judgments

  return (
    <main className="min-h-[100dvh] bg-[#0a0a0b] text-zinc-100">
      <div className="mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6">
        <Link
          href="/design-lab"
          className="inline-flex min-h-[44px] items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Design Lab
        </Link>

        <header className="mt-5 border-b border-white/10 pb-8">
          <p className="font-mono text-xs text-emerald-300">
            {round.roundId} · {round.date} · {round.browser_capture_status}
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            {heading}
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-zinc-300">{subheading}</p>
        </header>

        <section className="mt-10 space-y-8">
          {sorted.map((entry) => {
            const htmlDoc = getArenaArtifactHtml(round.roundId, entry.briefId, entry.contestantId)
            return (
              <article
                key={entry.id}
                className="overflow-hidden rounded-[2rem] border border-white/10 bg-[#0d0e12]"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      {entry.model} · <span className="font-normal text-emerald-300">{entry.mode}</span>
                    </h2>
                    <p className="font-mono text-xs text-zinc-400">
                      {entry.briefId} · harness={entry.harness} · sha256={entry.sha256.slice(0, 16)} · {entry.bytes} bytes
                    </p>
                  </div>
                  <div className="flex gap-5 font-mono text-sm">
                    <div>
                      <span className="text-xs text-zinc-400">Mech </span>
                      <span className="text-emerald-300">{entry.mechanicalScore}</span>
                    </div>
                    <div>
                      <span className="text-xs text-zinc-400">Judge </span>
                      <span className="text-cyan-300">
                        {entry.blindJudgeScore !== null ? entry.blindJudgeScore.toFixed(1) : 'pending'}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs text-zinc-400">Overall </span>
                      <span className="font-semibold text-white">{entry.overallScore.toFixed(1)}</span>
                    </div>
                  </div>
                </div>

                {htmlDoc ? (
                  <div className="bg-[#09090b] p-4">
                    <iframe
                      title={`${entry.model} ${entry.mode} ${entry.briefId}`}
                      srcDoc={htmlDoc}
                      sandbox="allow-scripts"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="block h-[420px] w-full rounded-xl border border-white/10 bg-[#0a0a0b]"
                    />
                  </div>
                ) : null}

                {entry.failedRules.length > 0 ? (
                  <div className="border-t border-white/10 px-6 py-4">
                    <p className="text-xs font-medium text-amber-300">
                      Failed deterministic rules ({entry.failedRules.length})
                    </p>
                    <ul className="mt-2 space-y-1 text-xs text-zinc-300">
                      {entry.failedRules.map((f) => (
                        <li key={f.id} className="font-mono">
                          [-{f.lostPoints}] {f.bucket}/{f.id}: {f.evidence}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 border-t border-white/10 px-6 py-3 text-xs text-emerald-300">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Passed all {entry.totalRules} mechanical rules.</span>
                  </div>
                )}
              </article>
            )
          })}
        </section>

        {judgments.length > 0 ? (
          <section className="mt-14 border-t border-white/10 pt-10">
            <h2 className="text-2xl font-semibold text-white">Blind cross-provider verdicts</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {judgments.map((j) => (
                <div key={j.pairId} className="rounded-2xl border border-white/10 bg-[#0d0e12] p-5 text-sm">
                  <p className="font-mono text-xs text-cyan-300">
                    Judge: {j.judgeModel} ({j.judgeVendor}) · winner: {j.winnerContestant}
                  </p>
                  <p className="mt-2 text-xs text-zinc-400">
                    {j.slotA} ({j.scoreA ?? 'n/a'}) vs {j.slotB} ({j.scoreB ?? 'n/a'})
                  </p>
                  <p className="mt-3 text-zinc-200">{j.rationale}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  )
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params
  const round = getArenaRound(slug)
  if (round) {
    return (
      <ArenaReceiptView
        round={round}
        heading={round.title}
        subheading={`${round.summary.totalEntries} self-contained builds scored deterministically and reviewed blindly by cross-provider judges.`}
      />
    )
  }

  const briefHit = getArenaBriefSlugEntries().find((b) => b.slug === slug)
  if (briefHit) {
    return (
      <ArenaReceiptView
        round={briefHit.round}
        briefFilter={briefHit.briefId}
        heading={briefHit.brief.title}
        subheading={briefHit.brief.summary}
      />
    )
  }

  const experiment = getExperimentBySlug(slug)
  if (!experiment) notFound()

  return (
    <>
      <div className="mx-auto max-w-5xl px-4 pt-24 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          Archived pre-receipt study ({experiment.startedAt}): kept live to preserve existing links.
          Scores on this historical page were not generated by the current SHA-256 mechanical scorer
          or blind cross-provider judging harness. See{' '}
          <Link href="/design-lab" className="underline underline-offset-4">
            verified Arena rounds
          </Link>
          .
        </div>
      </div>
      <DesignLabExperimentPage experiment={experiment} />
    </>
  )
}
