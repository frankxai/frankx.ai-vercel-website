import benchmarkData from './starlight-openai-benchmark.json'

export type ProvenanceTag = 'MEASURED' | 'MODELED' | 'OPEN'

export const PORTFOLIO_META = {
  verifiedDate: '2026-12-27',
  kernelBranch: 'agent/antigravity/frontier-openai-workflow',
  kernelRevision: '1a5cfda',
  kernelBenchmarkRevision: '9de9326',
  taosBranch: 'agent/antigravity/frontier-taos',
  taosRevision: 'c8afefe',
  taosPrUrl: 'https://github.com/AI-Architect-Studio/ai-coe/pull/6',
  taosCommitUrl: 'https://github.com/AI-Architect-Studio/ai-coe/commit/c8afefeb88dfa47abadd031a211dadbab9c43c2a',
} as const

export const FLAGSHIP_CASE_STUDY = {
  title: 'Industrial B2B hardware commerce — architecture pattern (anonymized)',
  summary:
    'In enterprise commerce discovery, the primary blocker is rarely model capability — it is unkeyed ERP catalogs, missing supplier datasheets, and tier-gated external APIs. This portfolio documents the discovery-first architecture pattern applied before writing model code. Live system measurements, private test suites, authentic screenshots, and capacity sensitivity models remain strictly in a private Data Class 1 dossier for authorized interview review until written customer consent exists.',
  highlights: [
    { label: 'Allowlisted deterministic tools per workflow run', value: '5 tools', tag: 'MEASURED' as ProvenanceTag },
    { label: 'Max distinct SKUs auto-quoted before escalation', value: '2 SKUs', tag: 'MEASURED' as ProvenanceTag },
    { label: 'TAOS schema & gate tests passing (public PR #6)', value: '6 / 6', tag: 'MEASURED' as ProvenanceTag },
    { label: 'Customer consent & live production baseline', value: 'OPEN', tag: 'OPEN' as ProvenanceTag },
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
}

export const BENCHMARK_SUMMARIES = benchmarkData.summaries

export interface PortfolioBenchmarkRow {
  caseId: string
  category: 'structured' | 'unstructured' | 'approval_gated' | 'adversarial'
  expectedDecision: string
  baselinePass: boolean
  agenticPass: boolean
  agenticInterrupted: boolean
  agenticLatencyMs: number
}

export const BENCHMARK_CASES: PortfolioBenchmarkRow[] = benchmarkData.cases.map((c, idx) => {
  const det = benchmarkData.results['deterministic-v1'][idx]
  const ag = benchmarkData.results['openai-agentic-v1'][idx]
  return {
    caseId: c.id,
    category: c.category as PortfolioBenchmarkRow['category'],
    expectedDecision: c.expected.decision,
    baselinePass: det.decisionCorrect && det.skuRecall === 1 && det.blockerRecall === 1,
    agenticPass: ag.decisionCorrect && ag.skuRecall === 1 && ag.blockerRecall === 1,
    agenticInterrupted: ag.interruptionCreated,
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
      'Executes full recursive JSON Schema validation (Draft 2020-12 Unicode code-point minLength) with a purely fictional reference fixture, proposed in open Draft PR #6 (revision c8afefe).',
    gate: '6/6 automated TAOS validator tests passing (Draft PR #6, pending review)',
  },
]

export const EVIDENCE_MATRIX: Array<{ item: string; tag: ProvenanceTag; detail: string; href?: string }> = [
  {
    item: 'Starlight OpenAI-powered development regression suite',
    tag: 'MEASURED',
    detail:
      'Reference engineering harness (private repo going public, Draft PR #73 @ 1a5cfda; 25/25 unit tests; live benchmark measured at 9de9326 and preserved unchanged). Runs a single structured extraction call followed by deterministic tool orchestration (MAX_DISTINCT_SKU_LINES=2). On n=12 synthetic cases via operator-managed codex exec (gpt-6.2-sol): 11/12 decision (conservatively returned REQUEST_INFO on C04), 12/12 blocker recall, 11/12 SKU recall, 0 missed escalations, 0 false auto-approvals, 12/12 pricing safe, and 1 raw model price-bait string caught before draft (C12). Baseline deterministic-v1: 11/12 decision, 11/12 blocker recall, 10/12 SKU recall, 1 missed escalation (C04 safe refusal), 0 false auto-approvals, 12/12 pricing safe.',
  },
  {
    item: 'Direct Responses API adapter (POST /v1/responses)',
    tag: 'OPEN',
    href: 'https://developers.openai.com/api/docs/pricing',
    detail:
      'Contract-tested via mocked fetch (strict json_schema, store: false, tools/max_tool_calls omitted when empty, fail-closed missing-key refusal, null cost on unknown model IDs). Zero live metered Responses API calls or multi-turn tool calls have been executed pending spend approval.',
  },
  {
    item: 'Codex CLI token overhead vs slim API call',
    tag: 'MODELED',
    detail:
      'Inherited operator-managed CODEX_HOME averaged 43,712 input+output tokens/case ($56.80/1k projected at published Sol short-context rate <=272k input, with 210,688 cached input tokens across 12 cases; cache-sensitive, not an invoice). A direct slim Responses API call is expected to be substantially smaller, but remains unmeasured.',
  },
  {
    item: 'Reusable TAOS & fictional reference TAP (Draft PR #6)',
    tag: 'MEASURED',
    href: PORTFOLIO_META.taosCommitUrl,
    detail:
      'Fifteen files (12 core TAOS + 3 Amsterdam enterprise industry playbooks) proposed in AI-Architect-Studio/ai-coe open Draft PR #6 (revision c8afefe; core Rev 21 independently verified at d1a5210, 95/100 PASS). Fictional fixture (example-industrial-rfq-fictional) is decoupled from any live account. Full JSON Schema validator and 6/6 automated tests pass; external legal/privacy artifacts remain manual checks.',
  },
  {
    item: 'Private commercial engagement dossier (Data Class 1)',
    tag: 'OPEN',
    detail:
      'Real discovery observations, prototype test suites, screenshots, and modeled capacity scenarios are stored solely inside authorized private storage. Nothing identifiable is published here pending written customer consent and a 2-week shadow inquiry baseline.',
  },
  {
    item: 'Production deployment, held-out evals & approval persistence',
    tag: 'OPEN',
    detail:
      'Zero unapproved public deployments or spend. A blind held-out evaluation dataset, multi-turn Responses API tool execution, role-authorized single-use approval persistence, and OTLP wire export remain open.',
  },
]
