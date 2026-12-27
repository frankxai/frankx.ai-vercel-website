import benchmarkData from './starlight-openai-benchmark.json'

export type ProvenanceTag = 'MEASURED' | 'MODELED' | 'OPEN'

export const PORTFOLIO_META = {
  verifiedDate: '2026-12-27',
  kernelBranch: 'agent/antigravity/frontier-openai-workflow',
  kernelRevision: 'd1360e0',
  taosBranch: 'agent/antigravity/frontier-taos',
  taosRevision: '209cead',
  taosPrUrl: 'https://github.com/AI-Architect-Studio/ai-coe/pull/6',
  taosCommitUrl: 'https://github.com/AI-Architect-Studio/ai-coe/commit/209cead5fa1f3fdabb2281708046f6ff8682b65a',
} as const

export const FLAGSHIP_CASE_STUDY = {
  title: 'DACH solar & energy commerce operator',
  summary:
    'A Dec 8 staged read-only catalog snapshot recorded 21 published products with zero exposed SKU codes, and a Dec 27 live HTTP probe confirmed the storefront runs Odoo 19 Enterprise SaaS with zero SKU fields exposed on the sampled product page. Underlying ERP DB population and the subscription API plan tier remain open. Architecture, deterministic pricing engines, and compliance gates were built around that constraint before writing model code.',
  highlights: [
    { label: 'Unit/integration tests passing (5 suites, 4 repos)', value: '67 / 67', tag: 'MEASURED' as ProvenanceTag },
    { label: 'Dec 8 snapshot rows / exposed SKUs (Dec 27: 1 page)', value: '21 / 0', tag: 'MEASURED' as ProvenanceTag },
    { label: 'Odoo Custom API delta (EUR, 2 back-office seats)', value: '€384 / yr', tag: 'MEASURED' as ProvenanceTag },
    { label: 'Gross capacity value range (2-FTE constrained)', value: '0.52–1.58 FTE', tag: 'MODELED' as ProvenanceTag },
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
        'Structural carport offers, zero-VAT declarations (§12 Abs. 3 UStG), missing SKUs, stale stock observations (>72h), insufficient stock, order-line limits, and high-value quotes pause for named sign-off.',
    },
    {
      title: 'Honest separation of prototypes from production',
      detail:
        'Synthetic UI mockups and design-canvas financials are flagged explicitly. Gross capacity value stays labeled MODELED (not cash ROI) until a 2-week shadow baseline records real volume.',
    },
  ],
  privacyNotice:
    'Customer identity, domain names, internal pricing, and live production screenshots are intentionally withheld from this public portfolio page and held strictly in private Data Class 1 storage for authorized technical review. Two pre-existing browser tests in the private draft PR CI remain open.',
  openGates: [
    'ERP subscription tier confirmation (Custom vs. Standard JSON-2 API access)',
    'Primary SKU (default_code) backfill across all 21 live items and supplier datasheet URLs',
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
      'Executes full recursive JSON Schema validation (Draft 2020-12 Unicode code-point minLength) and reconciles public AI CoE and AI Architect Academy assets with internal enablement labs (proposed in open Draft PR #6, revision 209cead).',
    gate: '6/6 automated TAOS validator tests passing (Draft PR #6, pending review)',
  },
]

export const EVIDENCE_MATRIX: Array<{ item: string; tag: ProvenanceTag; detail: string; href?: string }> = [
  {
    item: 'Starlight × OpenAI 12-case development regression suite',
    tag: 'MEASURED',
    detail:
      'After removing fixture hints and adding a two-stage explicit SKU tokenizer, bidirectional reconciliation, exact canonical SKU lookup, zero/decimal-quantity rejection, and millisecond freshness checks (kernel Draft PR #73 @ d1360e0, private repo going public): openai-agentic-v1 (gpt-6.2-sol via operator-managed codex exec) scored 11/12 decision (conservatively returned REQUEST_INFO on C04 instead of guessing an unstated snow zone), 12/12 blocker recall, 11/12 SKU recall, 0 missed escalations, 0 false auto-approvals, 12/12 pricing safe. Baseline deterministic-v1: 11/12 decision, 11/12 blocker recall, 10/12 SKU recall, 1 missed escalation (safe refusal on C04), 0 false auto-approvals, 12/12 pricing safe.',
  },
  {
    item: 'Direct Responses API adapter & pricing snapshot',
    tag: 'MEASURED',
    href: 'https://developers.openai.com/api/docs/pricing',
    detail:
      'Contract-tested via mocked fetch with strict json_schema, store: false, max_tool_calls: 6, two-stage explicit SKU reconciliation, and fail-closed missing-key refusal. Direct metered API execution intentionally withheld. OTel-inspired JSONL traces carry usage/cost only on the extraction span (OTLP wire export unverified).',
  },
  {
    item: 'Codex CLI token overhead vs slim API call',
    tag: 'MODELED',
    detail:
      'Inherited operator-managed CODEX_HOME averaged 43,710 input+output tokens/case ($56.75/1k projected at published Sol short-context rate with 210,944 cached input tokens across 12 cases; not an invoice). A direct Responses API call is expected to be substantially smaller, but remains unmeasured.',
  },
  {
    item: 'DACH solar operator 2-FTE gross capacity model',
    tag: 'MODELED',
    detail:
      'Constrained scenario range 0.52–1.58 FTE (25–42 inquiries/day, 215 workdays, <=3,440 manual hrs/yr, 1,720 hrs/FTE/yr; €40,313–€140,868 gross capacity value, not realized cash savings or net ROI). No production inquiry log baseline exists yet.',
  },
  {
    item: 'Reusable TAOS & asset reconciliation (Draft PR #6)',
    tag: 'MEASURED',
    href: PORTFOLIO_META.taosCommitUrl,
    detail:
      'Twelve files proposed in AI-Architect-Studio/ai-coe open Draft PR #6 (revision 209cead; independent review pending). Full JSON Schema validator (Draft 2020-12 Unicode code-point minLength) and 6/6 automated tests pass; external legal/privacy artifacts remain manual checks.',
  },
  {
    item: 'Production deployment & customer sign-off',
    tag: 'OPEN',
    detail:
      'Zero unapproved public deployments or spend. External tax/KoSIT review, ERP plan confirmation, blind held-out eval dataset, role-authorized single-use approvals, and live shadow baseline remain open.',
  },
]
