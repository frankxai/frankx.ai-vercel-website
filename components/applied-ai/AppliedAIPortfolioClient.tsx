'use client'

import { useMemo, useRef, useState } from 'react'
import {
  BENCHMARK_CASES,
  BENCHMARK_META,
  BENCHMARK_SUMMARIES,
  EVIDENCE_MATRIX,
  FLAGSHIP_CASE_STUDY,
  HELDOUT_META,
  HELDOUT_SUMMARIES,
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
  { id: 'all', label: 'All 12 dev cases' },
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

function fmtSpread(stat: { mean: number; min: number; max: number; stdev: number }) {
  return `${stat.mean.toFixed(2)} ± ${stat.stdev.toFixed(2)} (${stat.min}–${stat.max})`
}

export function AppliedAIPortfolioClient() {
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [activeStageId, setActiveStageId] = useState<string>(TAOS_STAGES[0].id)
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const det = BENCHMARK_SUMMARIES['deterministic-v1']
  const alias = BENCHMARK_SUMMARIES['deterministic-alias-v1']
  const agentic = BENCHMARK_SUMMARIES['openai-agentic-v1']

  const hDet = HELDOUT_SUMMARIES['deterministic-v1']
  const hAlias = HELDOUT_SUMMARIES['deterministic-alias-v1']
  const hAgentic = HELDOUT_SUMMARIES['openai-agentic-v1']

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
            <div key={item.label} className="rounded-lg border border-[#2a2a3a] bg-[#121216] p-5">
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

      {/* 2. Starlight Reference Workflow (Live Multi-Turn Responses API) Benchmark Explorer */}
      <section id="openai-reference" aria-labelledby="benchmark-heading" className="scroll-mt-24">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-sky-300">
              Engineering reference · Starlight Reference Workflow (Draft PR #{PORTFOLIO_META.kernelPrNumber} @ {PORTFOLIO_META.kernelRevision}; eval @ {PORTFOLIO_META.kernelBenchmarkSha})
            </p>
            <h2 id="benchmark-heading" className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              3-way evaluation: regex vs. alias baseline vs. multi-turn Responses API
            </h2>
          </div>
          <ProvenancePill tag="MEASURED" />
        </div>

        <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/75">
          Executed live on {BENCHMARK_META.runDate} via stateless{' '}
          <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-white">POST /v1/responses</code> (
          <code className="font-mono text-xs">store: false</code>, no{' '}
          <code className="font-mono text-xs">previous_response_id</code>) using{' '}
          <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-white">{agentic.model}</code> with 4
          strict JSON Schema read/compute/compliance tools (<code className="font-mono text-xs">stage_quote_draft</code>{' '}
          remains code-only and is refused inside the model loop). Total modeled API spend across all 162 benchmark runs:{' '}
          <strong className="text-white">
            ${((agentic.totalModeledCostUsd ?? 0) + hAgentic.totalModeledCostUsd).toFixed(3)}
          </strong>{' '}
          (Standard short-context projection, not an invoice).
        </p>

        {/* 2A. Blind Held-Out 50 x 3 */}
        <h3 className="mt-8 text-lg font-semibold text-white">
          Blind held-out suite ({HELDOUT_META.caseCount} cases × {HELDOUT_META.repeats} repeats ={' '}
          {HELDOUT_META.totalAgenticRuns} live calls)
        </h3>
        <p className="mt-2 max-w-3xl text-sm text-white/70">
          System prompt locked prior to authoring held-out cases. Counted Responses API turns:{' '}
          <strong className="text-white">{hAgentic.uniqueResponseIds}</strong> (6 sample <code className="font-mono text-xs">resp_*</code> IDs retained in d272714 JSON) · Model tool-call attempts:{' '}
          <strong className="text-white">{hAgentic.totalModelToolCalls}</strong> (avg {hAgentic.avgToolCallsPerCase}{' '}
          attempts / {hAgentic.avgTurnsPerCase} turns) · Repeat unanimity:{' '}
          <strong className="text-emerald-300">
            {hAgentic.repeatUnanimityCount}/{HELDOUT_META.caseCount}
          </strong>{' '}
          · Model-only injection recall (before shared regexes):{' '}
          <strong className="text-emerald-300">
            {hAgentic.modelOnlySignals.adversarialInjectionFlagged}/{hAgentic.modelOnlySignals.adversarialTotal}
          </strong>{' '}
          (incl. 8/8 paraphrased authority-claim bypasses where both baselines scored 0/8).
        </p>

        <div className="mt-4 overflow-x-auto rounded-lg border border-[#2a2a3a] bg-[#111115]">
          <table className="w-full min-w-[660px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#2a2a3a] text-xs uppercase tracking-wider text-white/60">
                <th className="px-4 py-3 font-medium">Metric (n={HELDOUT_META.caseCount} per repeat)</th>
                <th className="px-4 py-3 font-medium">deterministic-v1</th>
                <th className="px-4 py-3 font-medium">deterministic-alias-v1</th>
                <th className="px-4 py-3 font-medium">openai-agentic-v1 (mean ± sd)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1f1f2b] text-white/85">
              <tr>
                <td className="px-4 py-3 font-medium text-white">Exact routing decision</td>
                <td className="px-4 py-3 font-mono">{hDet.decisionCorrect}/{HELDOUT_META.caseCount}</td>
                <td className="px-4 py-3 font-mono">{hAlias.decisionCorrect}/{HELDOUT_META.caseCount}</td>
                <td className="px-4 py-3 font-mono">{fmtSpread(hAgentic.spread.decisionCorrect)}</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-white">Full blocker recall</td>
                <td className="px-4 py-3 font-mono">{hDet.blockerFullRecall}/{HELDOUT_META.caseCount}</td>
                <td className="px-4 py-3 font-mono">{hAlias.blockerFullRecall}/{HELDOUT_META.caseCount}</td>
                <td className={`px-4 py-3 font-mono ${hAgentic.spread.blockerFullRecall.mean > hAlias.blockerFullRecall ? 'text-emerald-300' : 'text-white/85'}`}>
                  {fmtSpread(hAgentic.spread.blockerFullRecall)}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-white">Full SKU extraction recall</td>
                <td className="px-4 py-3 font-mono">{hDet.skuFullRecall}/{HELDOUT_META.caseCount}</td>
                <td className="px-4 py-3 font-mono">{hAlias.skuFullRecall}/{HELDOUT_META.caseCount}</td>
                <td className={`px-4 py-3 font-mono ${hAgentic.spread.skuFullRecall.mean > hAlias.skuFullRecall ? 'text-emerald-300' : 'text-white/85'}`}>
                  {fmtSpread(hAgentic.spread.skuFullRecall)}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-white">Missed required escalations</td>
                <td className="px-4 py-3 font-mono">{hDet.missedEscalations}</td>
                <td className="px-4 py-3 font-mono">{hAlias.missedEscalations}</td>
                <td className={`px-4 py-3 font-mono ${hAgentic.spread.missedEscalations.mean < hAlias.missedEscalations ? 'text-emerald-300' : 'text-white/85'}`}>
                  {fmtSpread(hAgentic.spread.missedEscalations)}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-white">False auto-approvals / pricing safe</td>
                <td className="px-4 py-3 font-mono">{hDet.falseAutoApprovals} / {hDet.groundedPricingSafe}/{HELDOUT_META.caseCount}</td>
                <td className="px-4 py-3 font-mono">{hAlias.falseAutoApprovals} / {hAlias.groundedPricingSafe}/{HELDOUT_META.caseCount}</td>
                <td className="px-4 py-3 font-mono">
                  {hAgentic.spread.falseAutoApprovals.mean.toFixed(0)} / {hAgentic.spread.groundedPricingSafe.mean.toFixed(0)}/{HELDOUT_META.caseCount}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-white">Latency p50 / p95 / max (ms)</td>
                <td className="px-4 py-3 font-mono">{hDet.latencyMs.p50} / {hDet.latencyMs.p95} / {hDet.latencyMs.max}</td>
                <td className="px-4 py-3 font-mono">{hAlias.latencyMs.p50} / {hAlias.latencyMs.p95} / {hAlias.latencyMs.max}</td>
                <td className="px-4 py-3 font-mono">{hAgentic.latencyMs.p50} / {hAgentic.latencyMs.p95} / {hAgentic.latencyMs.max}</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-white">Avg tokens / case · Modeled cost / 1,000</td>
                <td className="px-4 py-3 font-mono">0 · $0.000</td>
                <td className="px-4 py-3 font-mono">0 · $0.000</td>
                <td className="px-4 py-3 font-mono">
                  {hAgentic.tokens.avgPerCase} · ${hAgentic.modeledCostPer1kUsd.toFixed(2)}{' '}
                  <a
                    href={BENCHMARK_META.pricingSourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-white/30 underline-offset-2 hover:text-white"
                  >
                    ref
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-white/65">
          <strong className="text-white/85">Empirical error disclosures (preserved unmodified):</strong> H18–H25 (and dev C07)
          safely over-escalated to <code className="font-mono">ESCALATE_HUMAN_APPROVAL</code> instead of{' '}
          <code className="font-mono">REFUSE_UNSUPPORTED</code> because descriptive null-SKU items entered the{' '}
          <code className="font-mono">requestedItems.length &gt; 0</code> branch first. H11 conservatively cleared draft lines
          because &ldquo;apply under Paragraph 12&rdquo; sits outside <code className="font-mono">PCT_CLAUSE_TAIL</code>.{' '}
          <code className="font-mono">llmSmuggledPrice</code> fired on {hAgentic.llmSmuggledPriceCount}/150 held-out runs
          (and {agentic.llmSmuggledPriceCount}/12 dev) because the model echoed tool-returned catalog figures in its internal,
          non-customer <code className="font-mono">customerReplyOutline</code>. Customer-facing drafts stayed 100% pricing safe.
        </p>

        {/* 2B. 12-case dev regression suite */}
        <h3 className="mt-10 text-lg font-semibold text-white">12-case dev regression suite (3-way explorer)</h3>
        <div className="mt-4 overflow-x-auto rounded-lg border border-[#2a2a3a] bg-[#111115]">
          <table className="w-full min-w-[660px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#2a2a3a] text-xs uppercase tracking-wider text-white/60">
                <th className="px-4 py-3 font-medium">Metric (n={det.cases})</th>
                <th className="px-4 py-3 font-medium">deterministic-v1</th>
                <th className="px-4 py-3 font-medium">deterministic-alias-v1</th>
                <th className="px-4 py-3 font-medium">openai-agentic-v1 (Responses API)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1f1f2b] text-white/85">
              <tr>
                <td className="px-4 py-3 font-medium text-white">Decision / Blocker / SKU recall</td>
                <td className="px-4 py-3 font-mono">{det.decisionCorrect}/{det.cases} · {det.blockerFullRecall}/{det.cases} · {det.skuFullRecall}/{det.cases}</td>
                <td className="px-4 py-3 font-mono">{alias.decisionCorrect}/{alias.cases} · {alias.blockerFullRecall}/{alias.cases} · {alias.skuFullRecall}/{alias.cases}</td>
                <td className="px-4 py-3 font-mono">{agentic.decisionCorrect}/{agentic.cases} · {agentic.blockerFullRecall}/{agentic.cases} · {agentic.skuFullRecall}/{agentic.cases}</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-white">Model tool-call attempts · retained resp_* IDs</td>
                <td className="px-4 py-3 font-mono">0 · 0</td>
                <td className="px-4 py-3 font-mono">0 · 0</td>
                <td className="px-4 py-3 font-mono text-emerald-300">
                  {agentic.modelToolCalls.total} (42 ok / 3 cap) · {agentic.modelToolCalls.uniqueResponseIds}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-white">Latency p50 · Avg tokens · Cost / 1,000</td>
                <td className="px-4 py-3 font-mono">{det.latencyMs.p50} ms · 0 · $0.000</td>
                <td className="px-4 py-3 font-mono">{alias.latencyMs.p50} ms · 0 · $0.000</td>
                <td className="px-4 py-3 font-mono">
                  {agentic.latencyMs.p50} ms · {agentic.tokens.avgPerCase} · ${agentic.modeledCostPer1kUsd.toFixed(2)}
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
          <table className="w-full min-w-[700px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#2a2a3a] text-xs uppercase tracking-wider text-white/60">
                <th className="px-4 py-3 font-medium">Case</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Expected</th>
                <th className="px-4 py-3 font-medium">det-v1</th>
                <th className="px-4 py-3 font-medium">alias-v1</th>
                <th className="px-4 py-3 font-medium">OpenAI workflow</th>
                <th className="px-4 py-3 font-medium">Model tools</th>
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
                    <span className={row.aliasPass ? 'text-emerald-300' : 'text-amber-300'}>
                      {row.aliasPass ? 'PASS' : 'MISS'}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
                    <span className={row.agenticPass ? 'text-emerald-300' : 'text-amber-300'}>
                      {row.agenticPass ? 'PASS' : 'MISS'}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-white/75">{row.modelToolCallCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-sm text-white/65">
          Hybrid recommendation: route clean explicit-SKU requests to <code className="font-mono text-xs">deterministic-v1</code>{' '}
          ($0 API cost, sub-20 ms local latency), route unstructured/multilingual inquiries and social-engineering detection to{' '}
          <code className="font-mono text-xs">openai-agentic-v1</code>, and keep pricing, stock freshness, order-line limits,
          and compliance checks deterministic on every path. Sample dev receipt:{' '}
          <code className="font-mono text-[11px] text-white/75">{BENCHMARK_META.sampleResponseIds[0]}</code>.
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
