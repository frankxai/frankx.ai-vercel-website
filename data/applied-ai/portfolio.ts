import benchmarkData from './starlight-openai-benchmark.json'

export type ProvenanceTag = 'MEASURED' | 'MODELED' | 'OPEN'

export const PORTFOLIO_META = {
  verifiedDate: '2026-12-27',
  kernelBranch: 'agent/antigravity/frontier-openai-workflow',
  taosBranch: 'agent/antigravity/frontier-taos',
  taosPrUrl: 'https://github.com/AI-Architect-Studio/ai-coe/pull/6',
} as const

export const FLAGSHIP_CASE_STUDY = {
  title: 'DACH solar & energy commerce operator',
  summary:
    'Live discovery on an active Odoo 19 Enterprise storefront surfaced the real constraint before any LLM code was written: 21 published products carried zero SKU identifiers, and the external JSON-2 API is gated by subscription tier. Architecture, deterministic pricing engines, and compliance gates were built around that truth.',
  highlights: [
    { label: 'Automated tests passing across 5 repos', value: '67 / 67', tag: 'MEASURED' as ProvenanceTag },
    { label: 'Live Odoo 19 products / SKUs populated', value: '21 / 0', tag: 'MEASURED' as ProvenanceTag },
    { label: 'Annual API plan delta (2 back-office seats)', value: '€384 / yr', tag: 'MEASURED' as ProvenanceTag },
    { label: 'Inquiry-drafting capacity (2-FTE scenario)', value: '0.52–1.69 FTE', tag: 'MODELED' as ProvenanceTag },
  ],
  decisions: [
    {
      title: 'System of record stays untouched',
      detail:
        'Odoo 19 Enterprise owns SKUs, prices, taxes, stock, and legal seller identity. Brand frontends and AI agents never invent or overwrite commercial records.',
    },
    {
      title: 'Deterministic engineering math before model prose',
      detail:
        'Snow-load calculations (DIN EN 1991-1-3), module-per-bay sizing, and invoice cutover invariants run in tested TypeScript/Node modules, never inside LLM arithmetic.',
    },
    {
      title: 'Human approval interrupts on regulated side effects',
      detail:
        'Structural carport offers, zero-VAT declarations (§12 Abs. 3 UStG), missing SKUs, stale stock observations (>72h), and high-value quotes pause for named sign-off.',
    },
    {
      title: 'Honest separation of prototypes from production',
      detail:
        'Synthetic UI mockups and design-canvas financials are flagged explicitly. Unverified customer ROI stays labeled MODELED until a 2-week shadow baseline records real volume.',
    },
  ],
  privacyNotice:
    'Customer identity, domain names, internal pricing, and live production screenshots are intentionally withheld from this public portfolio page and held strictly in private Data Class 1 storage for authorized technical review.',
  openGates: [
    'ERP subscription tier confirmation (Custom vs. Standard JSON-2 API access)',
    'Primary SKU (default_code) backfill and supplier datasheet URLs on 21 live items',
    'Production inquiry log baseline (2-week shadow) and written customer endorsement',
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
    gate: 'Wave 1 threshold >= 75 + mandatory 60-day kill criterion',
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
      'Enforces eight release gates (data, injection security, human approval, evals, privacy, observability, rollback, independent review).',
    gate: 'validate-taos.mjs exits 1 if production has open blocking gates',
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
    gate: '30/60/90-day expansion from ChatGPT Enterprise -> API -> Codex',
  },
  {
    id: 'schema',
    index: '07',
    shortTitle: 'TAP schema',
    title: 'Machine-readable Technical Account Plan',
    file: 'schemas/technical-account-plan.schema.json',
    outcome:
      'Validates real account plans programmatically alongside asset reconciliation across ai-coe, ai-architect-academy, and starlight-intelligence-academy.',
    gate: '4/4 automated TAOS validator tests passing (AI-Architect-Studio/ai-coe#6)',
  },
]

export const EVIDENCE_MATRIX: Array<{ item: string; tag: ProvenanceTag; detail: string }> = [
  {
    item: 'Starlight × OpenAI 12-case benchmark',
    tag: 'MEASURED',
    detail:
      '12/12 pass on openai-agentic-v1 (gpt-6.2-sol via isolated codex exec) vs 11/12 decision / 10/12 SKU on deterministic-v1; 0 vs 1 false auto-approval.',
  },
  {
    item: 'Direct Responses API adapter (POST /v1/responses)',
    tag: 'MEASURED',
    detail:
      'Unit- and contract-tested with strict json_schema, store: false, max_tool_calls: 6, and fail-closed missing-key refusal; live metered key intentionally withheld.',
  },
  {
    item: 'Codex CLI token overhead vs slim API call',
    tag: 'MODELED',
    detail:
      'Measured Codex CLI run averaged 29,565 input+output tokens ($58.13/1k modeled at published Sol rate) due to built-in CLI system prompts; a direct Responses API call is expected to be substantially smaller.',
  },
  {
    item: 'DACH solar operator 2-FTE savings range',
    tag: 'MODELED',
    detail:
      'Scenario range 0.52–1.69 FTE (25–45 inquiries/day, 10–18 min saved/inquiry, 1,720 hrs/FTE/yr). No production inquiry log baseline exists yet.',
  },
  {
    item: 'Reusable TAOS & asset reconciliation',
    tag: 'MEASURED',
    detail:
      '12 files merged into AI-Architect-Studio/ai-coe Draft PR #6; validate-taos.mjs and 4/4 tests pass; 0 private identifiers.',
  },
  {
    item: 'Production deployment & customer sign-off',
    tag: 'OPEN',
    detail:
      'Zero unapproved public deployments or spend. External KoSIT/tax review, ERP plan confirmation, and live shadow baseline remain open.',
  },
]
