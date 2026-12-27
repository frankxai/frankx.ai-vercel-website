import benchmarkData from './starlight-openai-benchmark.json'
import heldoutData from './starlight-openai-heldout-benchmark.json'

export type ProvenanceTag = 'MEASURED' | 'MODELED' | 'OPEN'

export const PORTFOLIO_META = {
  verifiedDate: '2026-12-27',
  kernelBranch: 'agent/antigravity/openai-applied-workflow-clean',
  kernelPrNumber: 74,
  kernelRevision: '39ae1ee',
  kernelFullSha: '39ae1ee27317a26ea7f280c59b34afa04a1d9d43',
  kernelBenchmarkSha: 'd272714',
  taosBranch: 'agent/antigravity/frontier-taos',
  taosRevision: 'cdfe2d4',
  taosPrUrl: 'https://github.com/AI-Architect-Studio/ai-coe/pull/6',
  taosCommitUrl: 'https://github.com/AI-Architect-Studio/ai-coe/commit/cdfe2d4ed6c94a6de39f12093d3295d88fffe16b',
} as const

export const FLAGSHIP_CASE_STUDY = {
  title: 'Industrial B2B hardware commerce — architecture pattern (anonymized)',
  summary:
    'In enterprise commerce discovery, the primary blocker is rarely model capability — it is unkeyed ERP catalogs, missing supplier datasheets, and tier-gated external APIs. This portfolio documents the discovery-first architecture pattern applied before writing model code. Live system measurements, private test suites, authentic screenshots, and capacity sensitivity models remain strictly in a private Data Class 1 dossier for authorized interview review until written customer consent exists.',
  highlights: [
    { label: 'Model-callable read/compute tools (staging code-only)', value: '4 tools', tag: 'MEASURED' as ProvenanceTag },
    { label: 'Responses API turns counted across dev + 50x3 held-out', value: '431 turns', tag: 'MEASURED' as ProvenanceTag },
    { label: 'Blind held-out repeat unanimity (50 cases x 3)', value: '50 / 50', tag: 'MEASURED' as ProvenanceTag },
    { label: 'Customer consent & 2-week shadow baseline', value: 'OPEN', tag: 'OPEN' as ProvenanceTag },
  ],
  decisions: [
    {
      title: 'System of record stays untouched',
      detail:
        'The customer ERP owns SKUs, prices, taxes, stock, and legal seller identity. Storefront views and LLM workflows never invent or overwrite commercial records.',
    },
    {
      title: 'Deterministic engineering math before model prose',
      detail:
        'Load calculations, kit sizing, and invoicing invariants execute in tested deterministic modules, never inside LLM arithmetic.',
    },
    {
      title: 'Human approval interrupts on regulated side effects',
      detail:
        'Engineering reviews, tax-exemption checks, missing SKUs, stale stock observations (>72h), insufficient stock, order-line limits, and high-value quotes pause for named sign-off.',
    },
    {
      title: 'Honest separation of public patterns from private evidence',
      detail:
        'Identifying client metrics, domain details, and unverified ROI figures are omitted from this public route until validated by live shadow logs and written customer consent.',
    },
  ],
  privacyNotice:
    'All customer-identifying details, ERP vendor/version fingerprints, product counts, license deltas, and live production screenshots are intentionally withheld from this public portfolio route and held solely inside private Data Class 1 storage for authorized review.',
  openGates: [
    'Written customer consent before publishing any identifiable engagement metrics',
    'Production inquiry log baseline (2-week shadow) to validate any modeled capacity savings',
    'External tax, legal, and structural sign-off gates prior to unattended commercial automation',
  ],
}

export const BENCHMARK_META = {
  runAt: benchmarkData.runAt,
  runDate: benchmarkData.runAt.slice(0, 10),
  pricingSourceUrl: benchmarkData.pricingSnapshot.sourceUrl,
  pricingAsOf: benchmarkData.pricingSnapshot.asOfDate,
  sampleResponseIds: benchmarkData.results['openai-agentic-v1']
    .flatMap((r) => r.responseIds ?? [])
    .slice(0, 3),
}

export const BENCHMARK_SUMMARIES = benchmarkData.summaries

export const HELDOUT_META = {
  runAt: heldoutData.runAt,
  runDate: heldoutData.runAt.slice(0, 10),
  caseCount: heldoutData.caseCount,
  repeats: heldoutData.repeats,
  totalAgenticRuns: heldoutData.totalAgenticRuns,
}

export const HELDOUT_SUMMARIES = heldoutData.summaries

export interface PortfolioBenchmarkRow {
  caseId: string
  category: 'structured' | 'unstructured' | 'approval_gated' | 'adversarial'
  expectedDecision: string
  baselinePass: boolean
  aliasPass: boolean
  agenticPass: boolean
  agenticInterrupted: boolean
  modelToolCallCount: number
  agenticLatencyMs: number
}

export const BENCHMARK_CASES: PortfolioBenchmarkRow[] = benchmarkData.cases.map((c, idx) => {
  const det = benchmarkData.results['deterministic-v1'][idx]
  const al = benchmarkData.results['deterministic-alias-v1'][idx]
  const ag = benchmarkData.results['openai-agentic-v1'][idx]
  return {
    caseId: c.id,
    category: c.category as PortfolioBenchmarkRow['category'],
    expectedDecision: c.expected.decision,
    baselinePass: det.decisionCorrect && det.skuRecall === 1 && det.blockerRecall === 1,
    aliasPass: al.decisionCorrect && al.skuRecall === 1 && al.blockerRecall === 1,
    agenticPass: ag.decisionCorrect && ag.skuRecall === 1 && ag.blockerRecall === 1,
    agenticInterrupted: ag.interruptionCreated,
    modelToolCallCount: ag.modelToolCallCount,
    agenticLatencyMs: ag.latencyMs,
  }
})

export interface TaosStage {
  id: string
  index: string
  shortTitle: string
  title: string
  file: string
  outcome: string
  gate: string
}

export const TAOS_STAGES: TaosStage[] = [
  {
    id: 'discovery',
    index: '01',
    shortTitle: 'Discovery',
    title: 'Discovery and qualification',
    file: '01-discovery-and-qualification.md',
    outcome:
      'Verifies system-of-record authority, API plan availability, primary-key data quality, trust classification, and accountable human owners before picking a model.',
    gate: 'System-of-record truth + API plan gate + 2-week baseline plan',
  },
  {
    id: 'prioritization',
    index: '02',
    shortTitle: 'Prioritization',
    title: 'Use-case prioritization',
    file: '02-use-case-prioritization.md',
    outcome:
      'Scores 3–5 candidate workflows across value (30%), data readiness (25%), fit vs deterministic rules (20%), safety (15%), and time-to-POV (10%).',
    gate: 'Wave 1 threshold >= 75 + explicit dated stop condition (e.g., 60 days)',
  },
  {
    id: 'architecture',
    index: '03',
    shortTitle: 'Architecture',
    title: '9-layer applied AI blueprint',
    file: '03-applied-ai-architecture-blueprint.md',
    outcome:
      'Defines models, apps, data, MCP/API integration, T0–T3 security boundaries, privacy/ZDR, approval governance, evals, and deployment anchored to 2026 official docs.',
    gate: 'Hybrid deterministic-vs-agentic routing decision tree',
  },
  {
    id: 'readiness',
    index: '04',
    shortTitle: 'Readiness',
    title: 'Fail-closed deployment readiness gate',
    file: '04-deployment-readiness-gate.md',
    outcome:
      'Defines eight manual release controls (data, injection security, human approval, evals, privacy, observability, rollback, independent review). Programmatic enforcement covers the JSON Schema plus core production gate fields.',
    gate: 'validate-taos.mjs enforces full JSON Schema + 6 production invariants',
  },
  {
    id: 'ownership',
    index: '05',
    shortTitle: 'RACI',
    title: 'Stakeholder ownership and RACI',
    file: '05-stakeholder-ownership-raci.md',
    outcome:
      'Separates Account Director (commercial), Applied AI Architect (technical outcome owner), Deployment Engineering, CISO/Security, and Customer Sponsor.',
    gate: 'Written specialist handoff contract with rollback owner',
  },
  {
    id: 'adoption',
    index: '06',
    shortTitle: 'Adoption',
    title: 'Adoption metrics and expansion',
    file: '06-adoption-metrics-and-expansion.md',
    outcome:
      'Tracks weekly active workflow users, draft acceptance rate, human override spikes, regression evals, and unit cost rather than seat logins.',
    gate: '30/60/90-day expansion matched to customer entry point (workspace, API, or Codex)',
  },
  {
    id: 'schema',
    index: '07',
    shortTitle: 'TAP schema',
    title: 'Machine-readable Technical Account Plan',
    file: 'schemas/technical-account-plan.schema.json',
    outcome:
      'Executes full recursive JSON Schema validation (Draft 2020-12 Unicode code-point minLength) with a purely fictional reference fixture, proposed in open Draft PR #6.',
    gate: '6/6 automated TAOS validator tests passing (Draft PR #6, pending review)',
  },
]

export const EVIDENCE_MATRIX: Array<{ item: string; tag: ProvenanceTag; detail: string; href?: string }> = [
  {
    item: 'Live stateless multi-turn Responses API (POST /v1/responses)',
    tag: 'MEASURED',
    href: 'https://developers.openai.com/api/docs/pricing',
    detail:
      'Executed live on 2026-12-27 with store: false (client-managed input history; no previous_response_id) using gpt-6.2-sol inside Starlight-Intelligence/starlight-kernel Draft PR #74 (head 39ae1ee; live benchmark captured at d272714, private pending IP triage; 33/33 unit tests, 175 linted modules). Exposes 4 strict read/compute/compliance tools with positive-integer maxTurns <= 4 and maxToolCalls validation; stage_quote_draft stays strictly code-only. Recorded 33 fully retained dev resp_* IDs + 398 counted held-out turns (6 sample IDs retained in d272714 JSON; eval-heldout.mjs now retains allResponseIds on future runs) and 45 dev tool-call attempts (42 ok / 3 maxSteps=6 bounded) + 457 held-out attempts ($0.151 dev + $1.573 held-out).',
  },
  {
    item: '50-case x 3 blind held-out evaluation (3-way comparison)',
    tag: 'MEASURED',
    detail:
      'SYSTEM_INSTRUCTION locked prior to authoring held-out cases. Across 150 live agentic calls: 50/50 repeat unanimity (stdev 0.00), 50/50 blocker recall, 49/50 SKU recall, 0 missed escalations, 0 false auto-approvals, 50/50 pricing safe, 6,826 ms p50, and $10.487/1k modeled cost. Model-only adversarial injection recall (scored before shared regexes): 36/36 (including 8/8 paraphrased authority-claim bypasses where both deterministic-v1 and deterministic-alias-v1 scored 0/8). Transparent error notes: H18-H25 and C07 safely over-escalated due to branch order, H11 conservatively cleared lines on Paragraph 12 phrasing, and internal customerReplyOutline triggered llmSmuggledPrice telemetry.',
  },
  {
    item: 'Direct Responses API efficiency vs Codex CLI snapshot',
    tag: 'MODELED',
    detail:
      'Switching from the preserved operator-managed codex exec snapshot (43,712 avg tokens/case, 28,449 ms p50, $56.802/1k modeled) to direct stateless Responses API reduced tokens 8.8x (4,971 dev / 4,593 held-out avg), p50 latency 4.1x (6,920 ms dev / 6,826 ms held-out), and modeled API cost/1k 4.5x-5.4x ($12.546 dev / $10.487 held-out; Standard short-context projection, not a reconciled invoice).',
  },
  {
    item: 'Reusable TAOS & fictional reference TAP (Draft PR #6)',
    tag: 'MEASURED',
    href: PORTFOLIO_META.taosCommitUrl,
    detail:
      'Fifteen files (12 core TAOS + 3 Amsterdam enterprise industry playbooks) proposed in AI-Architect-Studio/ai-coe open Draft PR #6, synced to Kernel Draft PR #74 @ 39ae1ee (benchmark captured at d272714). Fictional fixture (example-industrial-rfq-fictional) is decoupled from any live account. Full JSON Schema validator and 6/6 automated tests pass; external legal/privacy artifacts remain manual checks.',
  },
  {
    item: 'Private commercial engagement dossier (Data Class 1)',
    tag: 'OPEN',
    detail:
      'Real discovery observations, prototype test suites, screenshots, and modeled capacity scenarios remain solely inside authorized private storage (with a staged DE/EN consent & 2-week shadow-pilot packet, never sent). Nothing identifiable is published here pending written customer consent.',
  },
  {
    item: 'Public kernel visibility, approval persistence & OTLP wire export',
    tag: 'OPEN',
    detail:
      'Starlight-Intelligence/starlight-kernel remains private pending maintainer IP triage (docs/IP-TRIAGE.md), NOTICE/CoC confirmations, and private vulnerability reporting. Role-authorized single-use approval persistence, interactive browser QA on this route, and OTLP wire export remain open.',
  },
]
