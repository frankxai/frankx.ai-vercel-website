'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Archive, FlaskConical, ShieldCheck, Layers } from 'lucide-react'
import type { ArenaRoundReceipt, ArenaEntryRecord } from '@/lib/design-lab/arena-rounds'
import type { DesignExperiment } from '@/lib/design-lab/experiments'
import { ArenaSplitComparator, type ComparatorSlot } from '@/components/living-ui/ArenaSplitComparator'

export interface HubBattlePair {
  briefId: string
  briefTitle: string
  briefSummary: string
  slotA: ComparatorSlot
  slotB: ComparatorSlot
}

interface Props {
  rounds: ArenaRoundReceipt[]
  battlePairs: HubBattlePair[]
  archivedStudies: DesignExperiment[]
}

function formatDelta(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return 'pending'
  const prefix = value > 0 ? '+' : ''
  return `${prefix}${value.toFixed(1)}`
}

export function DesignLabArenaHub({ rounds, battlePairs, archivedStudies }: Props) {
  const latest = rounds[0]
  const [selectedPairIdx, setSelectedPairIdx] = useState(0)
  const [showArchived, setShowArchived] = useState(false)
  const activePair = battlePairs[selectedPairIdx]

  const topEntries: ArenaEntryRecord[] = latest
    ? [...latest.entries].sort((a, b) => b.overallScore - a.overallScore).slice(0, 12)
    : []

  return (
    <main className="min-h-[100dvh] bg-[#0a0a0b] text-zinc-100">
      <div className="mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6">
        {/* Visible SSR first-paint hero (zero opacity:0 gates, zero text motion) */}
        <header className="border-b border-white/10 pb-12">
          <p className="text-xs font-medium text-zinc-400">
            FrankX Design Lab · Web Craft Arena
          </p>

          <h1 className="mt-4 max-w-4xl text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Public web benchmarks measuring{' '}
            <span className="font-serif font-normal italic text-emerald-300">skill lift</span>{' '}
            across real briefs
          </h1>

          <p className="mt-5 max-w-3xl text-base leading-relaxed text-zinc-300 sm:text-lg">
            Raw one-shot generations often pass quick visual glances yet fail mobile viewports,
            reduced-motion checks, and agent-readability rules. I test the same models both raw
            and paired with our Living Design &amp; WebMCP pack on conversion, motion, and
            procedural 3D briefs, then publish every SHA-256 receipt and blind cross-provider vote.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            {battlePairs.length > 0 ? (
              <a
                href="#blind-battle"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-emerald-400 px-6 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                Vote on a blind pair
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : null}
            <Link
              href="/design-lab/sdk"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 text-sm font-medium text-zinc-100 transition-colors hover:bg-white/[0.09] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <Layers className="h-4 w-4 text-emerald-300" aria-hidden="true" />
              Browse Living UI SDK
            </Link>
          </div>

          {latest ? (
            <dl className="mt-10 grid grid-cols-2 gap-4 border-t border-white/10 pt-8 sm:grid-cols-4">
              <div>
                <dt className="text-xs text-zinc-400">Latest round entries</dt>
                <dd className="mt-1 font-mono text-2xl font-semibold text-white">
                  {latest.summary.totalEntries}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-400">Blind cross-provider judgments</dt>
                <dd className="mt-1 font-mono text-2xl font-semibold text-white">
                  {latest.summary.totalJudgments}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-400">Mean mechanical skill lift</dt>
                <dd className="mt-1 font-mono text-2xl font-semibold text-emerald-300">
                  {formatDelta(latest.summary.meanDeltaMechanical)} pts
                </dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-400">Score spread (top vs bottom)</dt>
                <dd className="mt-1 font-mono text-2xl font-semibold text-cyan-300">
                  {latest.summary.scoreSpread.toFixed(1)} pts
                </dd>
              </div>
            </dl>
          ) : null}
        </header>

        {/* Live Blind A/B Battle Stage */}
        <section id="blind-battle" aria-labelledby="battle-heading" className="border-b border-white/10 py-16">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-zinc-400">
                Sandboxed A/B stage
              </p>
              <h2 id="battle-heading" className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
                Compare two builds before seeing the model
              </h2>
            </div>

            {battlePairs.length > 1 ? (
              <div className="flex flex-wrap gap-2" role="group" aria-label="Choose brief">
                {battlePairs.map((pair, idx) => (
                  <button
                    key={pair.briefId}
                    type="button"
                    aria-pressed={idx === selectedPairIdx}
                    onClick={() => setSelectedPairIdx(idx)}
                    className={`min-h-[44px] rounded-full border px-4 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                      idx === selectedPairIdx
                        ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                        : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08]'
                    }`}
                  >
                    {pair.briefId}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {activePair ? (
            <ArenaSplitComparator
              key={`${activePair.briefId}-${selectedPairIdx}`}
              briefTitle={activePair.briefTitle}
              briefSummary={activePair.briefSummary}
              slotA={activePair.slotA}
              slotB={activePair.slotB}
              blindByDefault
            />
          ) : (
            <div className="rounded-2xl border border-white/10 bg-[#0d0e12] p-8 text-sm text-zinc-300">
              No verified Round 1 artifacts are staged in this checkout yet. Run the harness in{' '}
              <code className="font-mono text-zinc-100">starlight-evals/harness/design-arena</code>{' '}
              to populate this stage.
            </div>
          )}
        </section>

        {/* Verified Skill-Lift Matrix & Leaderboard */}
        {latest ? (
          <section aria-labelledby="leaderboard-heading" className="border-b border-white/10 py-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-zinc-400">
                  Round 1 receipts · {latest.date}
                </p>
                <h2 id="leaderboard-heading" className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
                  Measured skill lift and deterministic scores
                </h2>
              </div>
              <Link
                href={`/design-lab/${latest.roundId}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-medium text-zinc-100 transition-colors hover:bg-white/[0.09] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                Inspect full Round 1 receipt
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {latest.skillLift.length > 0 ? (
              <div className="mt-8 overflow-x-auto rounded-2xl border border-white/10 bg-[#0d0e12]">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-zinc-400">
                      <th className="px-4 py-3 font-medium">Brief</th>
                      <th className="px-4 py-3 font-medium">Model</th>
                      <th className="px-4 py-3 font-medium">Raw mech</th>
                      <th className="px-4 py-3 font-medium">SDK mech</th>
                      <th className="px-4 py-3 font-medium">Delta mech</th>
                      <th className="px-4 py-3 font-medium">Delta judge</th>
                      <th className="px-4 py-3 font-medium">Delta overall</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {latest.skillLift.map((row) => (
                      <tr key={`${row.briefId}-${row.model}`}>
                        <td className="px-4 py-3 font-mono text-xs text-zinc-300">{row.briefId}</td>
                        <td className="px-4 py-3 font-mono text-xs text-zinc-100">{row.model}</td>
                        <td className="px-4 py-3 font-mono text-zinc-300">{row.rawMechanical}</td>
                        <td className="px-4 py-3 font-mono text-zinc-100">{row.sdkMechanical}</td>
                        <td className={`px-4 py-3 font-mono font-semibold ${row.deltaMechanical > 0 ? 'text-emerald-300' : row.deltaMechanical < 0 ? 'text-rose-300' : 'text-zinc-300'}`}>
                          {formatDelta(row.deltaMechanical)}
                        </td>
                        <td className="px-4 py-3 font-mono text-cyan-300">{formatDelta(row.deltaJudge)}</td>
                        <td className="px-4 py-3 font-mono font-semibold text-white">{formatDelta(row.deltaOverall)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}

            <div className="mt-8 overflow-x-auto rounded-2xl border border-white/10 bg-[#0d0e12]">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-zinc-400">
                    <th className="px-4 py-3 font-medium">Entry</th>
                    <th className="px-4 py-3 font-medium">Mode</th>
                    <th className="px-4 py-3 font-medium">Harness</th>
                    <th className="px-4 py-3 font-medium">Mechanical</th>
                    <th className="px-4 py-3 font-medium">Blind judge</th>
                    <th className="px-4 py-3 font-medium">Overall</th>
                    <th className="px-4 py-3 font-medium">SHA-256</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {topEntries.map((e) => (
                    <tr key={e.id}>
                      <td className="px-4 py-3">
                        <Link
                          href={`/design-lab/${e.briefId.toLowerCase()}`}
                          className="font-medium text-zinc-100 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                        >
                          {e.model}
                        </Link>
                        <p className="font-mono text-xs text-zinc-400">{e.briefId}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-300">{e.mode}</td>
                      <td className="px-4 py-3 font-mono text-xs text-zinc-400">{e.harness}</td>
                      <td className="px-4 py-3 font-mono text-emerald-300">{e.mechanicalScore}/100</td>
                      <td className="px-4 py-3 font-mono text-cyan-300">
                        {e.blindJudgeScore !== null ? `${e.blindJudgeScore.toFixed(1)}/100` : 'pending'}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-white">
                        {e.overallScore.toFixed(1)}/100
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-zinc-500">{e.sha256.slice(0, 10)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-xs leading-relaxed text-zinc-400">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <div>
                <p className="font-medium text-zinc-200">
                  Browser capture status: {latest.browser_capture_status}
                </p>
                <p className="mt-1">{latest.limitations.join(' ')}</p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-5 text-sm leading-relaxed text-zinc-200">
              <p className="font-medium text-emerald-300">What Round 1 actually proved</p>
              <p className="mt-2">
                Static mechanical rules saturated between 94 and 100 across frontier models, yet
                blind cross-provider source reviews separated candidates by over 30 points and
                agreed on every shared pair across OpenAI and Anthropic judges. One 100/100
                mechanical entry crashed its WebGL2-to-2D fallback on the same canvas element, and
                another trapped reopened panels at opacity zero. Prescriptive prose packs alone
                also trailed clean raw prompts on 5 of 6 matched pairs while shrinking DeepSeek
                bundle sizes by roughly half. That is why this lab ships tested TypeScript
                primitives in{' '}
                <code className="font-mono text-xs text-zinc-100">/r/registry.json</code> instead
                of shipping more prompt checklists.
              </p>
            </div>
          </section>
        ) : null}

        {/* Living UI SDK CTA */}
        <section aria-labelledby="sdk-heading" className="border-b border-white/10 py-16">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-xs font-medium text-zinc-400">
                Installable primitives
              </p>
              <h2 id="sdk-heading" className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
                Winning patterns promoted into the shadcn registry
              </h2>
              <p className="mt-3 text-base leading-relaxed text-zinc-300">
                Every primitive passes reduced-motion, keyboard focus, opaque sandbox, and license
                checks before joining <code className="font-mono text-sm text-zinc-100">/r/registry.json</code>.
                Use them directly in Next.js or let your coding agent install them.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0d0e12] p-6">
              <p className="font-mono text-xs text-zinc-400">Install any primitive directly</p>
              <pre className="mt-3 overflow-x-auto rounded-xl bg-[#0a0a0b] p-4 font-mono text-xs text-emerald-300">
                <code>npx shadcn@latest add https://www.frankx.ai/r/procedural-orbital-hero.json</code>
              </pre>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/design-lab/sdk"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-emerald-400 px-5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                >
                  Explore 5 live primitives
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="/r/registry.json"
                  className="inline-flex min-h-[44px] items-center rounded-full border border-white/15 px-5 font-mono text-xs text-zinc-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  /r/registry.json
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Preserved Legacy Feb 2026 Studies (transparently marked archived) */}
        <section aria-labelledby="archived-heading" className="pt-14">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Archive className="h-5 w-5 text-zinc-400" aria-hidden="true" />
              <h2 id="archived-heading" className="text-xl font-semibold text-zinc-200">
                Archived pre-receipt studies (Feb 2026)
              </h2>
            </div>
            <button
              type="button"
              aria-expanded={showArchived}
              onClick={() => setShowArchived((prev) => !prev)}
              className="min-h-[44px] rounded-full border border-white/15 px-5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              {showArchived ? 'Hide archived studies' : `Show ${archivedStudies.length} archived studies`}
            </button>
          </div>
          <p className="mt-2 max-w-3xl text-sm text-zinc-400">
            These early write-ups predate our SHA-256 mechanical scorer and blind cross-provider
            judging harness. Links stay live to prevent broken URLs, marked clearly as historical
            reference rather than verified benchmarks.
          </p>

          {showArchived ? (
            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {archivedStudies.map((study) => (
                <Link
                  key={study.slug}
                  href={`/design-lab/${study.slug}`}
                  className="group rounded-2xl border border-white/10 bg-white/[0.02] p-5 transition-colors hover:border-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <div className="flex items-center gap-2 text-xs text-amber-300">
                    <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Archived pre-receipt study · {study.startedAt}</span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-zinc-100 group-hover:text-emerald-300">
                    {study.title}
                  </h3>
                  <p className="mt-1 text-sm text-zinc-400">{study.subtitle}</p>
                </Link>
              ))}
            </div>
          ) : null}
        </section>
      </div>
    </main>
  )
}
