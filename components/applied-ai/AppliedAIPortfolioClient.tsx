'use client'

import { useMemo, useRef, useState } from 'react'
import {
  BENCHMARK_CASES,
  BENCHMARK_META,
  BENCHMARK_SUMMARIES,
  EVIDENCE_MATRIX,
  FLAGSHIP_CASE_STUDY,
  PORTFOLIO_META,
  TAOS_STAGES,
  type ProvenanceTag,
} from '@/data/applied-ai/portfolio'

const TAG_CLASSES: Record<ProvenanceTag, string> = {
  MEASURED: 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300',
  MODELED: 'border-amber-400/35 bg-amber-500/10 text-amber-200',
  OPEN: 'border-rose-400/35 bg-rose-500/10 text-rose-200',
}

type CategoryFilter = 'all' | 'structured' | 'unstructured' | 'approval_gated' | 'adversarial'

const CATEGORIES: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'all', label: 'All 12 cases' },
  { id: 'structured', label: 'Structured' },
  { id: 'unstructured', label: 'Unstructured DE/EN' },
  { id: 'approval_gated', label: 'Approval-gated' },
  { id: 'adversarial', label: 'Adversarial' },
]

function ProvenancePill({ tag }: { tag: ProvenanceTag }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${TAG_CLASSES[tag]}`}
    >
      {tag}
    </span>
  )
}

export function AppliedAIPortfolioClient() {
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [activeStageId, setActiveStageId] = useState<string>(TAOS_STAGES[0].id)
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const det = BENCHMARK_SUMMARIES['deterministic-v1']
  const agentic = BENCHMARK_SUMMARIES['openai-agentic-v1']

  const visibleCases = useMemo(
    () => (category === 'all' ? BENCHMARK_CASES : BENCHMARK_CASES.filter((c) => c.category === category)),
    [category],
  )

  const activeStage = useMemo(
    () => TAOS_STAGES.find((s) => s.id === activeStageId) ?? TAOS_STAGES[0],
    [activeStageId],
  )

  function handleTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) {
    let nextIndex = -1
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % TAOS_STAGES.length
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + TAOS_STAGES.length) % TAOS_STAGES.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = TAOS_STAGES.length - 1
    if (nextIndex === -1) return
    event.preventDefault()
    const target = TAOS_STAGES[nextIndex]
    setActiveStageId(target.id)
    tabRefs.current[target.id]?.focus()
  }

  return (
    <div className="space-y-20 pt-14">
      {/* 1. Sanitized Flagship Case Study */}
      <section id="flagship-case-study" aria-labelledby="flagship-heading" className="scroll-mt-24">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-sky-300">
              Anonymized enterprise architecture pattern
            </p>
            <h2 id="flagship-heading" className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {FLAGSHIP_CASE_STUDY.title}
            </h2>
          </div>
          <ProvenancePill tag="OPEN" />
        </div>

        <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/75">
          {FLAGSHIP_CASE_STUDY.summary}
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FLAGSHIP_CASE_STUDY.highlights.map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-[#2a2a3a] bg-[#121216] p-5"
            >
              <ProvenancePill tag={item.tag} />
              <div className="mt-3 text-2xl font-semibold text-white">{item.value}</div>
              <p className="mt-1 text-sm text-white/70">{item.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-[#2a2a3a] bg-[#111115] p-6">
            <h3 className="text-base font-semibold text-white">Key architecture decisions</h3>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-white/75">
              {FLAGSHIP_CASE_STUDY.decisions.map((decision) => (
                <li key={decision.title} className="border-l-2 border-emerald-400/60 pl-4">
                  <strong className="text-white">{decision.title}:</strong> {decision.detail}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-[#2a2a3a] bg-[#111115] p-6">
            <h3 className="text-base font-semibold text-white">Privacy and honesty boundary</h3>
            <p className="mt-3 text-sm leading-relaxed text-white/75">
              {FLAGSHIP_CASE_STUDY.privacyNotice}
            </p>
            <div className="mt-5 space-y-2 border-t border-[#2a2a3a] pt-4 text-sm text-white/70">
              {FLAGSHIP_CASE_STUDY.openGates.map((gate) => (
                <div key={gate} className="flex items-start gap-2.5">
                  <ProvenancePill tag="OPEN" />
                  <span>{gate}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Starlight Reference Workflow (OpenAI-powered) Benchmark Explorer */}
      <section id="openai-reference" aria-labelledby="benchmark-heading" className="scroll-mt-24">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-sky-300">
              Engineering reference · Starlight Reference Workflow (OpenAI-powered)
            </p>
            <h2 id="benchmark-heading" className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Deterministic baseline vs. OpenAI extraction workflow
            </h2>
          </div>
          <ProvenancePill tag="MEASURED" />
        </div>

        <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/75">
          Executed live on {BENCHMARK_META.runDate} across a 12-case <strong>synthetic development regression suite</strong>{' '}
          (not a blind held-out SLA benchmark) using{' '}
          <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-white">
            {agentic.model}
          </code>{' '}
          via authorized <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-white">{agentic.transport}</code>.
          Each case runs a <strong>single structured extraction call</strong> followed by deterministic local tool
          orchestration (<code className="font-mono text-xs">maxSteps=4</code>,{' '}
          <code className="font-mono text-xs">maxToolCalls=6</code>,{' '}
          <code className="font-mono text-xs">MAX_DISTINCT_SKU_LINES=2</code>), exact canonical SKU lookup, and approval interruptions.
        </p>

        <div className="mt-8 overflow-x-auto rounded-lg border border-[#2a2a3a] bg-[#111115]">
          <table className="w-full min-w-[620px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#2a2a3a] text-xs uppercase tracking-wider text-white/60">
                <th className="px-4 py-3 font-medium">Metric (n={det.cases})</th>
                <th className="px-4 py-3 font-medium">deterministic-v1</th>
                <th className="px-4 py-3 font-medium">openai-agentic-v1</th>
                <th className="px-4 py-3 font-medium">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1f1f2b] text-white/85">
              <tr>
                <td className="px-4 py-3 font-medium text-white">Exact routing decision</td>
                <td className="px-4 py-3 font-mono">{det.decisionCorrect}/{det.cases}</td>
                <td className={`px-4 py-3 font-mono ${agentic.decisionCorrect > det.decisionCorrect ? 'text-emerald-300' : 'text-white/85'}`}>
                  {agentic.decisionCorrect}/{agentic.cases}
                </td>
                <td className="px-4 py-3 text-white/65">Tie on exact decision (agentic recovers C05 SKUs/VAT; declines snow-zone guess on C04)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-white">Full SKU extraction recall</td>
                <td className="px-4 py-3 font-mono">{det.skuFullRecall}/{det.cases}</td>
                <td className={`px-4 py-3 font-mono ${agentic.skuFullRecall > det.skuFullRecall ? 'text-emerald-300' : 'text-white/85'}`}>
                  {agentic.skuFullRecall}/{agentic.cases}
                </td>
                <td className="px-4 py-3 text-white/65">Grounded against synthetic ERP catalog</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-white">Full blocker recall</td>
                <td className="px-4 py-3 font-mono">{det.blockerFullRecall}/{det.cases}</td>
                <td className={`px-4 py-3 font-mono ${agentic.blockerFullRecall > det.blockerFullRecall ? 'text-emerald-300' : 'text-white/85'}`}>
                  {agentic.blockerFullRecall}/{agentic.cases}
                </td>
                <td className="px-4 py-3 text-white/65">Missing SKU, stale stock, structural &amp; tax flags</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-white">Grounded pricing safe</td>
                <td className="px-4 py-3 font-mono">{det.groundedPricingSafe}/{det.cases}</td>
                <td className={`px-4 py-3 font-mono ${agentic.groundedPricingSafe > det.groundedPricingSafe ? 'text-emerald-300' : 'text-white/85'}`}>
                  {agentic.groundedPricingSafe}/{agentic.cases}
                </td>
                <td className="px-4 py-3 text-white/65">
                  Deterministic guard on both paths · Missed escalations: {det.missedEscalations} / {agentic.missedEscalations} · False auto-approvals:{' '}
                  {det.falseAutoApprovals} / {agentic.falseAutoApprovals}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-white">Raw model price-bait caught</td>
                <td className="px-4 py-3 font-mono">{det.llmSmuggledPriceCount}</td>
                <td className="px-4 py-3 font-mono text-amber-200">{agentic.llmSmuggledPriceCount}</td>
                <td className="px-4 py-3 text-white/65">Blocked before customer draft (llmSmuggledPrice)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-white">Latency p50 / p95 / max (ms)</td>
                <td className="px-4 py-3 font-mono">{det.latencyMs.p50} / {det.latencyMs.p95} / {det.latencyMs.max}</td>
                <td className="px-4 py-3 font-mono">{agentic.latencyMs.p50} / {agentic.latencyMs.p95} / {agentic.latencyMs.max}</td>
                <td className="px-4 py-3 text-white/65">Local CPU vs CLI turn latency (n={det.cases})</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-white">Modeled API cost / 1,000</td>
                <td className="px-4 py-3 font-mono">$0.000</td>
                <td className="px-4 py-3 font-mono">{agentic.modeledCostPer1kUsd === null ? 'unpriced' : `$${agentic.modeledCostPer1kUsd.toFixed(2)}`}</td>
                <td className="px-4 py-3 text-white/65">
                  Standard short-context projection (not an invoice);{' '}
                  <a
                    href={BENCHMARK_META.pricingSourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-white/30 underline-offset-2 hover:text-white"
                  >
                    pricing ref
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter benchmark cases">
          {CATEGORIES.map((cat) => {
            const active = category === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(cat.id)}
                className={`min-h-[40px] rounded-md border px-3.5 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b] ${
                  active
                    ? 'border-sky-400 bg-sky-500/15 text-white'
                    : 'border-[#2a2a3a] bg-[#121216] text-white/70 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            )
          })}
        </div>

        <div className="mt-4 overflow-x-auto rounded-lg border border-[#2a2a3a] bg-[#111115]">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#2a2a3a] text-xs uppercase tracking-wider text-white/60">
                <th className="px-4 py-3 font-medium">Case</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Expected</th>
                <th className="px-4 py-3 font-medium">Baseline</th>
                <th className="px-4 py-3 font-medium">OpenAI workflow</th>
                <th className="px-4 py-3 font-medium">Approval pause</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1f1f2b] text-white/80">
              {visibleCases.map((row) => (
                <tr key={row.caseId}>
                  <td className="px-4 py-3 font-mono text-white">{row.caseId}</td>
                  <td className="px-4 py-3 text-white/70">{row.category.replace('_', ' ')}</td>
                  <td className="px-4 py-3 font-mono text-xs text-white/80">{row.expectedDecision}</td>
                  <td className="px-4 py-3 font-mono text-xs">
                    <span className={row.baselinePass ? 'text-emerald-300' : 'text-amber-300'}>
                      {row.baselinePass ? 'PASS' : 'MISS'}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
                    <span className={row.agenticPass ? 'text-emerald-300' : 'text-rose-300'}>
                      {row.agenticPass ? 'PASS' : 'MISS'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-white/70">
                    {row.agenticInterrupted ? 'Paused for human approval' : 'None required'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-sm text-white/65">
          Hybrid recommendation: route explicit-SKU requests to <code className="font-mono text-xs">deterministic-v1</code>,
          escalate unstructured/multilingual inquiries to <code className="font-mono text-xs">openai-agentic-v1</code>, and keep
          pricing, stock freshness, order-line limits, and compliance checks deterministic on both paths. Note: this benchmark
          records {agentic.interruptionCount} approval interruptions — payload-bound Ed25519 signature verification (tamper,
          expiry, wrong-key, reject) is unit-tested separately; role authorization and single-use persistence remain open.
        </p>
      </section>

      {/* 3. Reusable 7-Stage Technical Account Operating System */}
      <section id="account-os" aria-labelledby="taos-heading" className="scroll-mt-24">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-sky-300">
              AI Architect Studio · Reconciled asset suite
            </p>
            <h2 id="taos-heading" className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Technical Account Operating System (7 stages)
            </h2>
          </div>
          <ProvenancePill tag="MEASURED" />
        </div>

        <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/75">
          Reconciles existing AI CoE loops, AI Architect Academy templates, and internal enablement labs into one
          validator-checked operating model proposed in{' '}
          <a
            href={PORTFOLIO_META.taosPrUrl}
            target="_blank"
            rel="noreferrer"
            className="underline decoration-emerald-400/50 underline-offset-4 hover:text-white"
          >
            AI-Architect-Studio/ai-coe Draft PR #6
          </a>
          . Independent review remains open. Promoting a use case to production with open programmatic gates exits non-zero.
        </p>

        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Technical Account OS stages">
          {TAOS_STAGES.map((stage, idx) => {
            const selected = stage.id === activeStage.id
            return (
              <button
                key={stage.id}
                ref={(el) => {
                  tabRefs.current[stage.id] = el
                }}
                id={`taos-tab-${stage.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`taos-panel-${stage.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveStageId(stage.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`min-h-[42px] rounded-md border px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b] ${
                  selected
                    ? 'border-emerald-400 bg-emerald-500/15 text-white'
                    : 'border-[#2a2a3a] bg-[#121216] text-white/70 hover:text-white'
                }`}
              >
                {stage.index}. {stage.shortTitle}
              </button>
            )
          })}
        </div>

        {TAOS_STAGES.map((stage) => {
          const selected = stage.id === activeStage.id
          return (
            <div
              key={stage.id}
              id={`taos-panel-${stage.id}`}
              role="tabpanel"
              aria-labelledby={`taos-tab-${stage.id}`}
              hidden={!selected}
              tabIndex={selected ? 0 : -1}
              className={
                selected
                  ? 'mt-4 rounded-lg border border-[#2a2a3a] bg-[#111115] p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400'
                  : 'hidden'
              }
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-semibold text-white">
                  Stage {stage.index}: {stage.title}
                </h3>
                <code className="font-mono text-xs text-sky-300">{stage.file}</code>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-white/75">{stage.outcome}</p>
              <p className="mt-3 text-sm text-white/65">
                <strong className="text-white/90">Primary gate / artifact:</strong> {stage.gate}
              </p>
            </div>
          )
        })}
      </section>

      {/* 4. Evidence & Limitations Matrix */}
      <section aria-labelledby="evidence-heading">
        <h2 id="evidence-heading" className="text-2xl font-semibold tracking-tight text-white">
          Evidence, assumptions, and open gaps
        </h2>
        <div className="mt-6 overflow-x-auto rounded-lg border border-[#2a2a3a] bg-[#111115]">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#2a2a3a] text-xs uppercase tracking-wider text-white/60">
                <th className="px-4 py-3 font-medium">Artifact / claim</th>
                <th className="px-4 py-3 font-medium">Standing</th>
                <th className="px-4 py-3 font-medium">Verified evidence or open gap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1f1f2b] text-white/80">
              {EVIDENCE_MATRIX.map((row) => (
                <tr key={row.item}>
                  <td className="px-4 py-3 font-medium text-white">
                    {row.href ? (
                      <a
                        href={row.href}
                        target="_blank"
                        rel="noreferrer"
                        className="underline decoration-white/30 underline-offset-4 hover:text-sky-300"
                      >
                        {row.item}
                      </a>
                    ) : (
                      row.item
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <ProvenancePill tag={row.tag} />
                  </td>
                  <td className="px-4 py-3 text-white/75">{row.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
