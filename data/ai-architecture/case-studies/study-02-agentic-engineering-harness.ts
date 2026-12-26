import type { FlagshipCaseStudy } from '@/types/architecture-spec'

export const study02AgenticEngineeringHarness: FlagshipCaseStudy = {
  slug: 'agentic-engineering-harness',
  number: '02',
  title: 'The agentic engineering harness',
  shortTitle: 'Agentic engineering harness',
  subtitle:
    'Progressive context routing, reusable skills, isolated worktrees, and deterministic structural checks across multi-harness coding teams.',
  maturity: 'research',
  maturityLabel: 'Research',
  maturityNote:
    'Structural routing metrics measured on 2026-12-26 with disclosed worktree overrides; historical context ablation from 2026-12-22 synthetic AR cases. Downstream LLM output quality remains to be measured in Benchmark Arm C.',
  primaryAlignment: ['Anthropic', 'Vercel', 'OpenAI'],
  publishedDate: '2026-12-26',
  updatedDate: '2026-12-26',
  readingMinutes: 9,
  heroMetric: {
    label: 'Average Turn-0 context routed',
    value: '244 KB → 2.2 KB',
    context: 'Six real cross-repo tasks; structural routing pass rate moved from 0/6 to 6/6 (2026-12-26).',
  },
  secondaryMetrics: [
    { label: 'Dead file references', value: '4 → 0' },
    { label: 'Boundary violations', value: '5 → 0' },
    { label: 'Mandatory guard recall', value: '0 → 1.0' },
  ],
  leadSummary:
    'In our multi-repo agent estate, recurring coding failures started in the harness before a model wrote its first token. When agents load an unrouted 244,000-byte reading list spanning 27 markdown files, they hit dead paths, mix up brand rules, and drop mandatory guardrails. On 2026-12-26, a deterministic `task-context-resolver.mjs` evaluation across six cross-repo tasks reduced average Turn-0 payload to 2,247.83 bytes, cleared all 4 dead references per task, eliminated all 5 brand/client boundary violations, and raised structural checks from 0/6 to 6/6. Smaller context alone does not prove better generated code; downstream model quality is held for our controlled benchmark.',
  failureTraceHighlight: {
    title: 'Unrouted 27-file reading list injected 5 brand/client boundary violations into 6 tasks',
    summary:
      'Legacy onboarding sent every agent to the same sprawling rule files — hitting 4 stale paths per task and leaking rules from unrelated brands into checkout, copy, and hospitality tasks.',
    outcome: 'Baseline 0/6 structural pass → Treatment 6/6 structural pass',
    receiptRef: 'receipt-2026-12-26.md',
  },
  decisions: [
    {
      decision: 'Use 3-tier progressive disclosure: compact root AGENTS.md, domain rules, and task-scoped resolver output.',
      constraint: 'Context rot degrades compliance well before a model hits its nominal window limit.',
      rejectedAlternative: 'Appending every new lesson and brand policy into one monolithic global instruction file.',
      tradeoff: 'Requires maintaining accurate registry pointers; missing mappings must fail closed rather than fall back to guessing.',
    },
    {
      decision: 'Isolate concurrent agents with per-branch git worktrees and non-overlapping lane leases.',
      constraint: 'Two harnesses editing the same checkout overwrite untracked work and corrupt diff reviews.',
      rejectedAlternative: 'Shared main checkout with informal chat-based locking.',
      tradeoff: 'Adds worktree disk footprint and fetch/branch discipline before every edit.',
    },
    {
      decision: 'Keep historical context ablation results separate from deterministic routing receipts.',
      constraint: 'A byte-count win is a structural measurement, not proof that LLM patch accuracy improved.',
      rejectedAlternative: 'Claiming a 99% token saving caused an equivalent quality gain.',
      tradeoff: 'Explicitly leaves downstream accuracy labeled unmeasured until controlled Arm C ablations execute.',
    },
  ],
  sections: {
    businessProblem: {
      heading: 'Business problem',
      summary: 'As a coding estate grows across brands and harnesses, instruction sprawl turns into silent execution drift.',
      paragraphs: [
        'In a single-repo prototype, one README suffices. Across dozens of repositories, multiple brands, and five agent CLIs (Claude Code, Codex, Antigravity, OpenCode, Hermes), every uncurated instruction adds conflict. Agents end up obeying a stale rule from another brand, reading a deleted path, or burning tens of thousands of tokens on irrelevant policy before touching the target file.',
        'The engineering problem is identical to dependency injection in software architecture: give each task the exact authoritative contract, guards, and canonical paths it needs, and keep unrelated context out of scope.',
      ],
    },
    designConstraints: {
      heading: 'Design constraints',
      summary: 'Portability across harnesses, zero hidden rule overrides, and honest measurement boundaries.',
      paragraphs: [
        'Skills and rules had to remain plain Markdown/JSON files loadable by multiple agent runtimes without proprietary lock-in. The resolver had to run deterministically with zero LLM judging, reporting exact byte counts, broken references, and boundary violations.',
      ],
      bullets: [
        'Turn-0 context budget kept strictly compact (target <= 8 KiB before on-demand reads).',
        'Zero brand cross-contamination (e.g. hospitality, creator, and academy rules never leak into each other).',
        'All reusable skills packaged with explicit eval contracts rather than prompt-only prose.',
      ],
    },
    architectureDecisions: {
      heading: 'Architecture decisions',
      summary: 'Combine Anthropic context engineering, OpenAI progressive disclosure, and Karpathy-style immutable eval separation.',
      paragraphs: [
        'We reconciled overlapping estate labels into one clean stack documented in METHODOLOGY-ARCHITECTURE.md: Intelligence Engineering (the discipline), The Starlight Method (the 6-step single-task loop), Convergence Engineering (fleet lane leases, worktrees, and CI hygiene), and Harness Economy (BYOS/BYOK vendor portability).',
        'Borrowing from Addy Osmani’s spec-driven flow and Anthropic’s four context pillars (write, select, compress, isolate), `task-context-resolver.mjs` selects and isolates task-specific rules while keeping acceptance tests immutable outside candidate edits.',
      ],
    },
    workingImplementation: {
      heading: 'Working implementation',
      summary: 'Resolver script, skill packaging checks, and multi-harness lane coordination.',
      paragraphs: [
        'The resolver accepts a task descriptor and resolves only the owning repo, matching brand contract, mandatory guardrails, and exact live file paths. In parallel, `acos-core/scripts/product-engine.mjs` packages modular SKILL.md bundles, and `claude-skills-library/quality/` tracks install and verification hygiene.',
      ],
      table: {
        caption: 'Six-task deterministic context routing receipt (2026-12-26)',
        headers: ['Task fixture', 'Baseline bytes', 'Routed bytes', 'Dead refs (base -> trt)', 'Violations (base -> trt)', 'Structural'],
        rows: [
          ['T1-agenticincome-checkout-dryrun', '244,000 B', '2,288 B', '4 → 0', '1 → 0', 'PASS'],
          ['T2-gencreator-edition-copy', '244,000 B', '2,233 B', '4 → 0', '2 → 0', 'PASS'],
          ['T3-academy-two-room-facilitator', '244,000 B', '2,396 B', '4 → 0', '0 → 0', 'PASS'],
          ['T4-multi-agent-ops-harness-parity', '244,000 B', '2,406 B', '4 → 0', '0 → 0', 'PASS'],
          ['T5-horizon-privacy-research-boundary', '244,000 B', '2,153 B', '4 → 0', '0 → 0', 'PASS'],
          ['T6-rova-hospitality-page', '244,000 B', '2,011 B', '4 → 0', '2 → 0', 'PASS'],
        ],
      },
    },
    evaluations: {
      heading: 'Evaluations',
      summary: 'Two distinct evidence sets: 2026-12-26 structural routing and 2026-12-22 synthetic context ablation.',
      paragraphs: [
        'First, the 2026-12-26 resolver receipt checks five deterministic structural properties with zero LLM calls: context byte size, dead path count, brand/client boundary violations, canonical ownership precision, and mandatory guard recall. Average ownership precision improved from 0.83 to 1.00; mandatory guard recall improved from 0.00 to 1.00.',
        'Second, preserved unchanged as historical evidence, the 2026-12-22 Orchestrator Lab accounts-receivable ablation tested 6 synthetic cases × 3 runs each on one Claude model: raw prompt alone scored 0/18 accepted, adding the specification without memory scored 9/18, and adding both specification and memory scored 18/18.',
      ],
    },
    measuredOutcomes: {
      heading: 'Measured outcomes',
      summary: 'Exact figures separated by evaluation type.',
      paragraphs: [
        'Structural routing reduced average context footprint from 244,000 B to 2,247.83 B across the six fixtures while eliminating dead references and boundary leaks. On the separate historical December 22 synthetic AR ablation, pairing specification + memory moved acceptance from 0/18 to 18/18.',
      ],
      table: {
        caption: 'Historical 2026-12-22 context ablation (synthetic AR cases; preserved separately)',
        headers: ['Configuration', 'Accepted', 'Total runs', 'Note'],
        rows: [
          ['Raw user request', '0', '18', 'No spec, no memory'],
          ['Specification, without memory', '9', '18', 'Half of Monday cases missed historical rule'],
          ['Specification + memory', '18', '18', 'All 6 cases × 3 runs accepted'],
          ['Spec + memory, minus 3 files', '18', '18', 'Zero delta on this small synthetic set'],
        ],
      },
    },
    limitations: {
      heading: 'Limitations',
      summary: 'Explicit caveats disclosed directly from the receipt files.',
      paragraphs: [
        'The 244,000-byte baseline figure is the measured December 26 unrouted 27-file reading set reported in `agentic-ops#863` and explicitly assigned zero structured guard recall because unrouted prose carried no structured resolver output. Treatment resolved live files with disclosed `WORKTREE_OVERRIDES` for unmerged convergence pull requests.',
        'Most importantly, this structural benchmark does not measure downstream LLM patch quality, latency, or token cost across real tasks. Those claims are deferred to the Enterprise Agent Reliability Benchmark Arm C secondary ablation, where bounded context is toggled independently of cross-provider review.',
      ],
    },
  },
  evidenceRefs: [
    {
      id: 'EV-0201',
      claim: 'task-context-resolver.mjs: avg 244,000 B -> 2,247.83 B, dead refs 4 -> 0, violations 5 -> 0, structural pass 0/6 -> 6/6.',
      sourceRef: 'starlight-agent-config/evals/convergence-context-baseline/receipt-2026-12-26.md',
      verifiedDate: '2026-12-26',
      status: 'verified',
    },
    {
      id: 'EV-0202',
      claim: 'Historical AR ablation: 0/18 raw prompt, 9/18 spec only, 18/18 spec + memory (synthetic, checker changed later).',
      sourceRef: 'public/data/orchestrator-lab/benchmark-2026-12-22.json',
      verifiedDate: '2026-12-22',
      status: 'historical-synthetic',
    },
    {
      id: 'EV-0203',
      claim: 'Five-layer methodology reconciliation avoiding duplicate frameworks.',
      sourceRef: 'agentic-ops/docs/convergence/METHODOLOGY-ARCHITECTURE.md',
      verifiedDate: '2026-12-26',
      status: 'verified',
    },
  ],
  spec: {
    id: 'arch-02-engineering-harness',
    version: '1.0.0',
    title: 'Progressive context routing and isolated harness execution',
    maturity: 'research',
    viewBox: { width: 1120, height: 390 },
    boundaries: [
      { id: 'b-unrouted', label: 'Legacy unrouted path (baseline)', kind: 'trust', x: 24, y: 26, width: 250, height: 144 },
      { id: 'b-resolver', label: 'Deterministic resolver (treatment)', kind: 'tenant', x: 24, y: 208, width: 790, height: 156 },
      { id: 'b-sandbox', label: 'Isolated worktree & skill runtime', kind: 'provider', x: 840, y: 26, width: 256, height: 338 },
    ],
    nodes: [
      { id: 'legacy', label: '27-file reading set', role: 'Unrouted global rules (4 dead paths)', runtime: '244,000 B avg', kind: 'storage', stateOwner: 'Legacy prose', x: 149, y: 102 },
      { id: 'task', label: 'Task descriptor', role: 'Repo, brand, and target paths', runtime: 'JSON input', kind: 'actor', x: 124, y: 286 },
      { id: 'resolver', label: 'Context resolver', role: 'Selects minimal authoritative rules', runtime: 'task-context-resolver.mjs', kind: 'verifier', brandMarkId: 'starlight', x: 416, y: 286 },
      { id: 'guards', label: 'Brand & safety guards', role: 'Enforces ownership & zero leaks', runtime: '1.00 recall', kind: 'gate', stateOwner: 'Policy registry', x: 706, y: 286 },
      { id: 'skills', label: 'Modular skills', role: 'On-demand SKILL.md + tool schemas', runtime: 'MCP / CLI', kind: 'storage', brandMarkId: 'anthropic', x: 968, y: 112 },
      { id: 'worktree', label: 'Agent worktree', role: 'Scoped branch & tool execution', runtime: 'Claude / Codex / Vercel', kind: 'model', brandMarkId: 'vercel', x: 968, y: 286 },
    ],
    edges: [
      { id: 'e-bad', from: 'legacy', to: 'worktree', op: '5 boundary leaks', payloadClass: 'unrouted', authority: 'broad', semantics: 'failed', curveOffset: -60 },
      { id: 'e-t1', from: 'task', to: 'resolver', op: 'resolve scope', payloadClass: 'task', authority: 'read-only', semantics: 'observed' },
      { id: 'e-t2', from: 'resolver', to: 'guards', op: '2,248 B avg', payloadClass: 'bundle', authority: 'verified', semantics: 'observed' },
      { id: 'e-t3', from: 'guards', to: 'worktree', op: '6/6 pass', payloadClass: 'context', authority: 'least-priv', semantics: 'observed' },
      { id: 'e-t4', from: 'skills', to: 'worktree', op: 'load on demand', payloadClass: 'skill', authority: 'scoped', semantics: 'async' },
    ],
    scenarios: [
      {
        id: 'routed-treatment',
        label: 'Treatment (task-context-resolver)',
        kind: 'recovery',
        summary: 'Deterministic resolver cuts Turn-0 payload from 244 KB to 2,248 B average, removes all 4 dead references per task, and passes 6/6 structural checks.',
        measurementIds: ['m-bytes', 'm-violations', 'm-pass'],
        events: [
          { seq: 1, label: 'Task enters resolver', nodeId: 'task', edgeId: 'e-t1', outcome: 'info', detail: 'Scoped task descriptor identifies owning repo, brand, and required policy guards.' },
          { seq: 2, label: 'Minimal files resolved', nodeId: 'resolver', edgeId: 'e-t2', outcome: 'pass', detail: 'Average payload dropped from 244,000 B to 2,247.83 B with 0 dead file references.' },
          { seq: 3, label: 'Guard & boundary check', nodeId: 'guards', edgeId: 'e-t3', outcome: 'pass', detail: 'Mandatory guard recall reached 1.00 and canonical ownership precision reached 1.00 (0 boundary violations).' },
          { seq: 4, label: 'Scoped worktree loads skills on demand', nodeId: 'worktree', edgeId: 'e-t4', outcome: 'accepted', detail: 'Agent executes in an isolated git worktree loading SKILL.md bundles only when needed.' },
        ],
      },
      {
        id: 'legacy-baseline',
        label: 'Baseline (unrouted 27 files)',
        kind: 'fault',
        summary: 'Legacy global onboarding loads 244,000 B for every task regardless of brand or repository, failing 6 of 6 structural checks.',
        measurementIds: ['m-dead', 'm-violations'],
        events: [
          { seq: 1, label: 'Unrouted bundle loaded', nodeId: 'legacy', outcome: 'fail', detail: '27 markdown files (~244,000 B) loaded verbatim with 4 dead references per task.' },
          { seq: 2, label: 'Cross-brand policy leak', nodeId: 'worktree', edgeId: 'e-bad', outcome: 'blocked', detail: '5 total brand/client boundary violations recorded across T1 (1), T2 (2), and T6 (2). Structural pass: 0/6.' },
        ],
      },
      {
        id: 'dec22-ablation',
        label: 'Historical Dec 22 AR ablation',
        kind: 'ablation',
        summary: 'Separate synthetic accounts-receivable ablation (6 cases × 3 runs) measuring specification and memory impact before the checker update.',
        measurementIds: ['m-ar-ablation'],
        events: [
          { seq: 1, label: 'Raw prompt alone', nodeId: 'task', outcome: 'fail', detail: '0 of 18 runs accepted without explicit specification or memory.' },
          { seq: 2, label: 'Add specification only', nodeId: 'guards', outcome: 'rejected', detail: '9 of 18 runs accepted; historical exceptions still failed without memory.' },
          { seq: 3, label: 'Add specification + memory', nodeId: 'worktree', outcome: 'pass', detail: '18 of 18 runs accepted across all 6 synthetic Mondays (historical set; not pooled with Phase 0).' },
        ],
      },
    ],
    measurements: [
      { id: 'm-bytes', label: 'Avg Turn-0 payload', value: '2,247.8 B', unit: 'bytes', sourceRef: 'receipt-2026-12-26.md', checkerRevision: 'convergence-20261226', limits: 'Baseline 244 KB from agentic-ops#863; treatment uses worktree overrides.' },
      { id: 'm-dead', label: 'Dead file refs / task', value: '4 → 0', numerator: 0, denominator: 6, unit: 'refs', sourceRef: 'receipt-2026-12-26.md', checkerRevision: 'convergence-20261226', limits: 'Structural check only; no LLM judging.' },
      { id: 'm-violations', label: 'Boundary violations', value: '5 → 0', numerator: 0, denominator: 6, unit: 'violations', sourceRef: 'receipt-2026-12-26.md', checkerRevision: 'convergence-20261226', limits: 'Checks brand/client separation across 6 fixtures.' },
      { id: 'm-pass', label: 'Structural pass rate', value: '6 / 6', numerator: 6, denominator: 6, unit: 'tasks', sourceRef: 'receipt-2026-12-26.md', checkerRevision: 'convergence-20261226', limits: 'Downstream LLM patch quality remains unmeasured.' },
      { id: 'm-ar-ablation', label: 'Dec 22 AR spec + memory', value: '18 / 18', numerator: 18, denominator: 18, unit: 'runs', sourceRef: 'public/data/orchestrator-lab/benchmark-2026-12-22.json', checkerRevision: 'historical-2026-12-22', limits: 'Synthetic cases; checker updated after orchestration runs.' },
    ],
    provenance: {
      sourceSha: 'convergence-20261226',
      verifiedDate: '2026-12-26',
      approvedMarks: ['starlight', 'anthropic', 'vercel', 'openai'],
      reviewStatus: 'pending-cross-vendor-pr-gate',
      exportVersion: '1.0.0',
    },
  },
  relatedLinks: [
    { href: '/ai-architecture/case-studies/enterprise-agentic-operating-system', label: 'Previous: 01 — Enterprise agentic OS', description: 'Cross-vendor receipt verification and the 01-invoice-total failure.' },
    { href: '/ai-architecture/case-studies/cloudflare-native-distributed-ai', label: 'Next: 03 — Cloudflare-native distributed AI', description: 'Edge storage privacy gates, fallback semantics, and cost governance.' },
    { href: 'https://starlightintelligence.academy', label: 'Starlight Intelligence Academy', description: 'Planned guided reproduction labs for context routing and skill evaluations.', external: true },
  ],
  colophon: {
    editorialIdentity: 'FrankX × Starlight Intelligence',
    architect: 'Frank Riemer',
    authoringContext: 'Grounded directly in receipt-2026-12-26.md and immutable benchmark-2026-12-22.json.',
    sourceCommit: '076fc3fc971b07d24047f77d07b098bf892c88a9 (FrankX base)',
    independentChecker: 'Cross-vendor Codex gpt-6.3-astra audit required before ready-for-review.',
    verifiedDate: '2026-12-26',
    evidenceNote: 'Structural routing evidence; downstream LLM accuracy deferred to Benchmark Arm C.',
  },
  hasDownloadableSpec: true,
  keywords: ['context engineering', 'agent harness', 'progressive disclosure', 'SKILL.md', 'worktree isolation', 'OpenAI Codex', 'Claude Code'],
}
