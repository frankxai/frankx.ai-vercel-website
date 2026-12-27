import type { FlagshipCaseStudy } from '@/types/architecture-spec'

export const study04EnterpriseAiAdoption: FlagshipCaseStudy = {
  slug: 'enterprise-ai-adoption-workshop-to-production',
  number: '04',
  title: 'Enterprise AI adoption: from workshop to deterministic cutover',
  shortTitle: 'Enterprise AI adoption',
  subtitle:
    'A synthetic European renewables EPC and solar configurator reference pattern showing how deterministic validation gates sit between AI proposals and ERP commitments.',
  maturity: 'synthetic',
  maturityLabel: 'Synthetic reference pattern',
  maturityNote:
    'Real enterprise and client implementations remain confidential pending written naming clearance. Every company name, invoice, and order fixture below uses synthetic Example Solar GmbH data.',
  primaryAlignment: ['Enterprise FDE', 'OpenAI', 'Anthropic', 'Google'],
  publishedDate: '2026-12-26',
  updatedDate: '2026-12-26',
  readingMinutes: 8,
  heroMetric: {
    label: 'Cutover invariants enforced',
    value: '6 blocking checks',
    context: 'Synthetic reconciliation fixture: missing openings, currency/amount drift, duplicates, repeat approvals, malformed inputs.',
  },
  secondaryMetrics: [
    { label: 'Public naming status', value: 'Synthetic twin' },
    { label: 'Live customer ROI claimed', value: 'None (held)' },
    { label: 'Approval gate', value: 'Mandatory' },
  ],
  leadSummary:
    'Enterprise AI workshops fail when teams wire a language model straight to an ERP, quote engine, or accounting ledger without deterministic validation in between. Because real client and partner deployments remain confidential without written naming clearance, this study presents a 100% synthetic European renewables EPC and solar configurator pattern (`Example Solar GmbH`). It combines the rollout cadence drawn from my past enterprise AI Center of Excellence work in EMEA (2024–June 2026) with a runnable reconciliation gate pattern that blocks missing opening balances, currency mismatches, duplicate records, reopened closed invoices, and replayed storefront events before any human approves cutover.',
  failureTraceHighlight: {
    title: 'Synthetic reconciliation blocks duplicate approvals and currency mismatches before ERP commit',
    summary:
      'In the synthetic fixture, an automated proposal arriving with a mismatched currency (`USD` vs `EUR`), a shifted balance, or a replayed webhook event is halted deterministically with named finding codes.',
    outcome: 'Passed: false · Findings: [open_balance_mismatch, currency_mismatch]',
    receiptRef: 'synthetic:example-solar-cutover-v1',
  },
  decisions: [
    {
      decision: 'Publish an anonymized synthetic twin rather than naming confidential partners without written clearance.',
      constraint: 'Real business records, client identities, and unvalidated accounting artifacts cannot appear on public web pages.',
      rejectedAlternative: 'Publishing internal company names or illustrative ROI percentages as verified outcomes.',
      tradeoff: 'Sacrifices logo appeal in exchange for intact confidentiality and zero fabricated adoption metrics.',
    },
    {
      decision: 'Place deterministic schema and ledger reconciliation between every AI sizing/proposal output and ERP write.',
      constraint: 'A language model can explain options and draft proposals, yet rounding, tax, and idempotency require exact arithmetic.',
      rejectedAlternative: 'Letting an agent write directly into accounting openings or dispatch quotes autonomously.',
      tradeoff: 'Requires maintaining explicit cutover invariants and human approval queues for exceptions.',
    },
    {
      decision: 'Anchor employee enablement on one repeatable operational job with a pass/fail rubric.',
      constraint: 'General prompting sessions do not define acceptance checks, rollback rules, or handoff criteria for an ERP workflow.',
      rejectedAlternative: 'Broad slide decks covering dozens of hypothetical AI use cases without an evaluated handoff target.',
      tradeoff: 'Narrower initial workshop scope in exchange for one concrete workflow that can be audited after handoff.',
    },
  ],
  sections: {
    businessProblem: {
      heading: 'Business problem',
      summary: 'Bridging the gap between an impressive AI workshop demo and an auditable day-to-day operational handoff.',
      paragraphs: [
        'Small and mid-market European industrial teams — such as regional renewables EPCs and solar hardware distributors — run on tight margins across fragmented tooling: a web configurator or intake quiz, an older invoicing tool, a newer ERP, spreadsheets, and email follow-ups. Manual re-entry between those systems drives quote delays and billing errors.',
        'When automating that chain with AI alone, this architecture guards specifically against two recurring operational failure modes: silent numeric or currency drift during ERP migration, and duplicate order execution when webhook events replay.',
      ],
    },
    designConstraints: {
      heading: 'Design constraints',
      summary: 'Confidentiality hygiene, exact integer minor-unit arithmetic, and strict human sign-off.',
      paragraphs: [
        'Every public example in this study uses synthetic `Example Solar GmbH` records with `.invalid` contact addresses and integer minor units (cents) instead of floating-point currency math. No unvalidated tax or statutory e-invoicing compliance claim is asserted.',
      ],
      bullets: [
        'Historical enterprise background accurately stated in past tense (former EMEA AI Center of Excellence role, 2024–June 2026; independent today).',
        'Zero confidential customer names, invoices, email addresses, or unverified ROI claims.',
        'All currency values validated as integer minor units with strict ISO-8601 date validation (rejecting dates like 30 February).',
      ],
    },
    architectureDecisions: {
      heading: 'Architecture decisions',
      summary: 'Four-stage workflow: intake quiz -> deterministic sizing & validation -> proposal draft -> human-approved ERP handoff.',
      paragraphs: [
        'Rather than building one monolithic autonomous sales bot, the pattern decomposes into bounded layers: an intake workflow gathers structured site parameters, a deterministic sizing engine computes validated kWp/budget bands, a proposal agent drafts the human-readable PDF summary, and a cutover/handoff gate validates every event before passing context to the sales co-pilot or ERP.',
      ],
    },
    workingImplementation: {
      heading: 'Working implementation',
      summary: 'Six deterministic reconciliation invariants verified against synthetic cutover fixtures.',
      paragraphs: [
        'In the synthetic cutover pattern, two datasets are reconciled before go-live: legacy open invoices and target ERP opening balances, plus storefront order lifecycle events. Valid lifecycle transitions (such as `order_paid` followed by `order_refunded`) may share an order ID; replayed identical event IDs or duplicate approval events with shifted totals fail closed.',
      ],
      table: {
        caption: 'Synthetic cutover & handoff validation checks (Example Solar GmbH fixture)',
        headers: ['Check code', 'Injected fault condition', 'Expected gate action'],
        rows: [
          ['missing_odoo_opening', 'Open legacy invoice lacks target ERP opening entry', 'Block cutover'],
          ['open_balance_mismatch', 'Legacy open minor units differ from ERP opening', 'Block cutover'],
          ['currency_mismatch', 'USD opening matched against EUR legacy invoice', 'Block cutover'],
          ['closed_invoice_reopened', 'Previously closed legacy invoice reopened in target ERP', 'Block cutover'],
          ['replayed_shop_event', 'Identical storefront eventId delivered twice', 'Reject replay'],
          ['duplicate_order_approval', 'Second approval event with altered totalMinor', 'Block & escalate'],
        ],
      },
    },
    evaluations: {
      heading: 'Evaluations',
      summary: 'Synthetic fixture pass/fail matrix — intentionally separate from live adoption claims.',
      paragraphs: [
        'The synthetic test suite verifies positive and negative controls: reconciled open balances pass with zero findings; closed historical invoices stay excluded from new ERP openings; invalid timestamps (`2026-02-30`), fractional minor units (`12.5`), unverified sources, and missing privacy stripping throw explicit errors before writing any state.',
      ],
    },
    measuredOutcomes: {
      heading: 'Measured outcomes',
      summary: 'Verified deterministic test behavior; zero unverified commercial savings claimed.',
      paragraphs: [
        'For this public edition, the verified outcome is strictly architectural and test-level: all six synthetic cutover fault classes fail closed deterministically while legitimate lifecycle events pass through with stable provider-prefixed idempotency keys (`<provider>:demo-site:demo-order`, e.g. `shopify:demo-site:demo-order`). No customer revenue lift, hours-saved multiplier, or commercial adoption claim is published without signed client measurement.',
      ],
    },
    limitations: {
      heading: 'Limitations',
      summary: 'Explicit confidentiality hold and scope boundaries.',
      paragraphs: [
        'This case study does not report live production telemetry, tax-advisor sign-off, or statutory e-invoicing certification. Real-world adoption metrics from private implementations remain unpublished until written naming clearance and independently audited post-cutover baselines exist. Readers can reproduce all six synthetic cutover checks directly in this repository via lib/ai-architecture/example-solar-cutover.mjs and scripts/tests/example-solar-cutover.test.mjs; private production telemetry remains unpublished.',
        'Process redesign, employee trust, and change-management friction are critical rollout risks in mid-market deployments that cannot be measured by a synthetic fixture suite.',
      ],
    },
  },
  evidenceRefs: [
    {
      id: 'EV-0401',
      claim: 'Synthetic reconciliation fixture verifies blocking of missing openings, mismatches, duplicates, reopened closed invoices, and replayed events.',
      sourceRef: 'lib/ai-architecture/example-solar-cutover.mjs + scripts/tests/example-solar-cutover.test.mjs',
      verifiedDate: '2026-12-27',
      status: 'synthetic-fixture',
    },
    {
      id: 'EV-0402',
      claim: 'Public workshop methodology informed by past EMEA AI Center of Excellence role (2024–June 2026; departed, independent today).',
      sourceRef: 'content/partnerships/university-experience.ts',
      verifiedDate: '2026-12-26',
      status: 'verified',
    },
  ],
  spec: {
    id: 'arch-04-enterprise-adoption',
    version: '1.0.0',
    title: 'Synthetic Example Solar GmbH workshop-to-cutover validation pattern',
    maturity: 'synthetic',
    viewBox: { width: 960, height: 360 },
    boundaries: [
      { id: 'b-intake', label: 'Customer-facing intake (synthetic)', kind: 'provider', x: 24, y: 26, width: 256, height: 308 },
      { id: 'b-gate', label: 'Deterministic validation & human approval', kind: 'human-gate', x: 308, y: 26, width: 356, height: 308 },
      { id: 'b-erp', label: 'Target ERP / sales system', kind: 'tenant', x: 692, y: 26, width: 244, height: 308 },
    ],
    nodes: [
      { id: 'quiz', label: 'Configurator intake', role: 'Structured site parameters', runtime: 'Synthetic quiz', kind: 'actor', x: 152, y: 112 },
      { id: 'proposal', label: 'Proposal drafter', role: 'Drafts PDF summary from calc output', runtime: 'AI draft only', kind: 'model', brandMarkId: 'openai', x: 152, y: 252 },
      { id: 'sizing', label: 'Sizing & tax calc', role: 'Exact integer minor-unit math', runtime: 'Deterministic fn', kind: 'verifier', x: 486, y: 112 },
      { id: 'reconcile', label: 'Cutover & replay gate', role: 'Blocks mismatch, dupes, bad dates', runtime: '6 blocking checks', kind: 'gate', stateOwner: 'Validation rules', x: 486, y: 252 },
      { id: 'erp', label: 'ERP opening ledger', role: 'Open balances & approved orders', runtime: 'Idempotent write', kind: 'storage', stateOwner: 'Operations team', x: 814, y: 112 },
      { id: 'copilot', label: 'Sales co-pilot queue', role: 'Human approves final send/commit', runtime: 'Human review', kind: 'actor', x: 814, y: 252 },
    ],
    edges: [
      { id: 'e-s1', from: 'quiz', to: 'sizing', op: 'typed inputs', payloadClass: 'json', authority: 'untrusted', semantics: 'observed' },
      { id: 'e-s2', from: 'sizing', to: 'proposal', op: 'verified numbers', payloadClass: 'band', authority: 'read-only', semantics: 'observed' },
      { id: 'e-s3', from: 'proposal', to: 'reconcile', op: 'propose handoff', payloadClass: 'draft', authority: 'untrusted', semantics: 'observed' },
      { id: 'e-s4', from: 'reconcile', to: 'erp', op: 'commit if 0 findings', payloadClass: 'ledger', authority: 'gated', semantics: 'proposed' },
      { id: 'e-s5', from: 'reconcile', to: 'copilot', op: 'escalate findings', payloadClass: 'alert', authority: 'human-only', semantics: 'blocked' },
    ],
    scenarios: [
      {
        id: 'cutover-blocked',
        label: 'Synthetic fault blocked (currency + duplicate)',
        kind: 'fault',
        summary: 'Demonstrates how deterministic checks halt mismatched balances, USD/EUR drift, and replayed approval events before touching the ERP ledger.',
        measurementIds: ['m-checks', 'm-status'],
        events: [
          { seq: 1, label: 'Intake parameters captured', nodeId: 'quiz', edgeId: 'e-s1', outcome: 'info', detail: 'Synthetic Example Solar GmbH quote intake submitted.' },
          { seq: 2, label: 'Deterministic sizing runs', nodeId: 'sizing', edgeId: 'e-s2', outcome: 'pass', detail: 'Integer minor-unit calculations lock pricing and currency before text generation.' },
          { seq: 3, label: 'AI drafts proposal summary', nodeId: 'proposal', edgeId: 'e-s3', outcome: 'info', detail: 'Model produces narrative draft without direct write credentials to ERP.' },
          { seq: 4, label: 'Cutover gate blocks mismatch & replay', nodeId: 'reconcile', edgeId: 'e-s5', outcome: 'blocked', detail: 'Findings raised: [open_balance_mismatch, currency_mismatch, replayed_shop_event]. Escalated to human reviewer.' },
        ],
      },
      {
        id: 'clean-handoff',
        label: 'Clean synthetic reconciliation',
        kind: 'normal',
        summary: 'When balances reconcile in EUR minor units and timestamps pass strict validation, the handoff key is prepared for human-approved ERP entry.',
        measurementIds: ['m-checks', 'm-roi'],
        events: [
          { seq: 1, label: 'Inputs and dates validated', nodeId: 'sizing', edgeId: 'e-s1', outcome: 'pass', detail: 'Zero fractional cents, valid ISO-8601 dates, closed history excluded.' },
          { seq: 2, label: 'Reconciliation returns 0 findings', nodeId: 'reconcile', edgeId: 'e-s4', outcome: 'pass', detail: 'Stable idempotency key generated; lifecycle events ordered cleanly.' },
          { seq: 3, label: 'Queued for human sign-off', nodeId: 'copilot', outcome: 'accepted', detail: 'Operations lead reviews summary before external send or ledger commit.' },
        ],
      },
    ],
    measurements: [
      { id: 'm-checks', label: 'Synthetic fault checks', value: '6 blocking', numerator: 6, denominator: 6, unit: 'checks', sourceRef: 'synthetic:example-solar-cutover-v1', checkerRevision: 'v1-synthetic', limits: 'Synthetic test invariants only; not live customer traffic.' },
      { id: 'm-status', label: 'Confidential naming status', value: 'Synthetic twin', unit: 'policy', sourceRef: 'confidentiality-hold-2026-12-26', checkerRevision: 'policy', limits: 'Real partner naming held until written clearance.' },
      { id: 'm-roi', label: 'Live customer ROI claimed', value: 'None (unverified)', unit: 'disclosure', sourceRef: 'evidence-policy', checkerRevision: 'policy', limits: 'No operational savings claim published without audited baselines.' },
    ],
    provenance: {
      sourceSha: 'synthetic-v1',
      verifiedDate: '2026-12-26',
      approvedMarks: ['openai'],
      reviewStatus: 'pending-cross-vendor-pr-gate',
      exportVersion: '1.0.0',
    },
  },
  relatedLinks: [
    { href: '/ai-architecture/case-studies/cloudflare-native-distributed-ai', label: 'Previous: 03 — Cloudflare-native distributed AI', description: 'Edge visibility checks and zero-500 degradation.' },
    { href: '/ai-architecture/case-studies/multimodal-creative-intelligence', label: 'Next: 05 — Multimodal creative intelligence', description: 'Shot-state recovery and upload-time rights verification.' },
    { href: '/orchestrator-lab', label: 'Orchestrator Lab', description: 'Hands-on six-week program for teams building one evaluated workflow.' },
  ],
  colophon: {
    editorialIdentity: 'FrankX × Starlight Intelligence',
    architect: 'Frank Riemer',
    authoringContext: '100% synthetic Example Solar GmbH reference pattern preserving client confidentiality.',
    sourceCommit: '076fc3fc971b07d24047f77d07b098bf892c88a9 (FrankX base)',
    independentChecker: 'Cross-vendor Codex gpt-6.3-astra audit required before ready-for-review.',
    verifiedDate: '2026-12-26',
    evidenceNote: 'Zero confidential entity names, zero live customer telemetry, zero fabricated ROI.',
  },
  hasDownloadableSpec: true,
  keywords: ['enterprise AI adoption', 'ERP reconciliation', 'idempotency', 'forward deployed engineering', 'synthetic fixture', 'human in the loop'],
}
