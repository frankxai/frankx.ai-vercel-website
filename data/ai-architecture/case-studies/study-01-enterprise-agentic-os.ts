import type { FlagshipCaseStudy } from '@/types/architecture-spec'

export const study01EnterpriseAgenticOs: FlagshipCaseStudy = {
  slug: 'enterprise-agentic-operating-system',
  number: '01',
  title: 'The enterprise agentic operating system',
  shortTitle: 'Enterprise agentic OS',
  subtitle:
    'Separating authorization, cross-vendor review acceptance, and hidden correctness checks across mission contracts, model routing, and cryptographic receipts.',
  maturity: 'research',
  maturityLabel: 'Research / prototype',
  maturityNote:
    'Measured on the 8-job local Kernel reference team (2026-12-26) and historical starlight-evals scorecards. This is not an externally audited customer production deployment.',
  primaryAlignment: ['OpenAI', 'Anthropic', 'Google'],
  publishedDate: '2026-12-26',
  updatedDate: '2026-12-26',
  readingMinutes: 11,
  heroMetric: {
    label: 'Valid receipts vs hidden checks',
    value: '8/8 vs 7/8',
    context: 'Cross-vendor Codex maker to Claude reviewer on 8 billing jobs (2026-12-26).',
  },
  secondaryMetrics: [
    { label: 'Unplanted bugs caught', value: '6 real' },
    { label: 'Median write / review', value: '73 s / 13 s' },
    { label: 'Planted faults refused', value: '16/16' },
  ],
  leadSummary:
    'A valid cryptographic receipt proves that a reviewer approved a recorded revision. It cannot prove that the approved code was mathematically right. On the 2026-12-26 Starlight Kernel reference-team run, a Codex maker and a Claude reviewer produced 8 accepted changes with 8 valid receipts, yet only 7 passed the hidden test suite. This study walks through both sides of that boundary: the accepted invoice calculation that failed its hidden check (01-invoice-total) and the concurrent event handler that a reviewer caught and repaired before acceptance (06-event-once). All measurements come from local prototype runs and historical eval receipts.',
  failureTraceHighlight: {
    title: '01-invoice-total passed visible tests, received a valid receipt, and failed the hidden check',
    summary:
      'Codex completed the invoice change in 69.9 s. The visible check passed. Claude noticed non-integer floating-point VAT rounding risk, noted it as minor, and accepted in 16.7 s. The hidden assertion failed.',
    outcome: 'receiptValid: true · review: accept · hidden.ok: false',
    receiptRef: 'd39bb63ac61532221380fd62',
  },
  decisions: [
    {
      decision: 'Bind every acceptance receipt to an exact artifact SHA and a different model vendor than the maker.',
      constraint: 'Single-vendor self-review shares the same blind spots and phrasing priors as the generator.',
      rejectedAlternative: 'Same-model self-critique loop inside one session.',
      tradeoff: 'Adds ~13–19 s median review latency per attempt and cross-provider token overhead.',
    },
    {
      decision: 'Keep hidden acceptance checks outside the agent workspace and separate from reviewer opinion.',
      constraint: 'Plausible diffs routinely pass visible unit tests while breaking an invariant named in the spec.',
      rejectedAlternative: 'Letting the reviewer verdict stand as final correctness.',
      tradeoff: 'Requires deterministic test authoring before execution; reviewer agreement never overrides a failed hidden check.',
    },
    {
      decision: 'Fail closed on model-routing uncertainty and preserve void/inconclusive evaluation rounds.',
      constraint: 'A routing table fed noisy or ceiling-effect rounds silently routes sensitive tasks to weak tiers.',
      rejectedAlternative: 'Auto-applying routing updates after a single benchmark round.',
      tradeoff: 'Routing table stayed locked at rounds=0, confidence=low, autoApply=false after R5 returned VOID-EQUIVALENT.',
    },
  ],
  sections: {
    businessProblem: {
      heading: 'Business problem',
      summary: 'Teams running parallel coding and operations agents face three distinct failure modes that get collapsed into one green checkmark.',
      paragraphs: [
        'When an autonomous agent modifies billing logic, approves a change, or invokes an external tool, leadership usually asks one question: did the agent succeed? In practice, three separate facts are in play: whether the agent was authorized to act, whether a reviewer accepted the change, and whether the resulting state satisfies the real business invariant.',
        'Collapsing those three checks creates silent defects. A signed audit log can certify a wrong calculation. A fast local test suite can turn green while missing concurrency and rounding edge cases. An uncalibrated router can send an approval-gated operation straight to a cheap model.',
      ],
    },
    designConstraints: {
      heading: 'Design constraints',
      summary: 'Strict operating boundaries grounded in local workstation hardware and multi-vendor failure history.',
      paragraphs: [
        'The operating system had to coordinate existing CLI harnesses (Claude Code, Codex, Antigravity, OpenCode, Hermes) without introducing a BSL-licensed workflow server or locking execution inside a single model vendor.',
        'Every consequential boundary — pricing, secrets, external sends, DNS, and direct merges to main — had to fail closed to a human gate. Evaluation records had to remain immutable once recorded, with cost marked unavailable whenever a CLI reported tokens without a price.',
      ],
      bullets: [
        'Zero resident local LLM required for the coordinator (Node >=22 built-in SQLite append journal).',
        'Cross-vendor reviewer mandatory: maker and checker cannot share the same vendor family.',
        'Deterministic idempotency key enforced before state mutation (5x duplicate replay produces 1 row).',
        'No self-reported cost fabrication: Codex emits tokens without USD pricing, so cost remains explicitly unreported.',
      ],
    },
    architectureDecisions: {
      heading: 'Architecture decisions',
      summary: 'Compare Starlight Kernel + Queen against four external orchestration engines on 12 structural criteria.',
      paragraphs: [
        'We evaluated Paperclip (MIT), Google Scion (Apache-2.0), Composio Agent Orchestrator (Apache-2.0), and Restate (BSL-1.1 server) against the Starlight Kernel + Queen Coordinator before extending our own substrate. None of the four shipped cross-vendor maker-vs-checker Ed25519 receipts alongside Windows multi-harness session resumption and local-raw vs cloud-redacted separation.',
        'We kept Starlight Kernel + Queen and absorbed specific patterns: goal ancestry and atomic spend caps from Paperclip, content-hash mission IDs from Beads, 8-slot plugin envelopes from Composio, runtime broker isolation from Google Scion, and journaled step recovery implemented on SQLite plus Cloudflare Workflows without BSL-1.1 licensing risk.',
      ],
      table: {
        caption: 'Architectural comparison (not a runtime latency benchmark)',
        headers: ['Criterion', 'Starlight Kernel + Queen', 'Paperclip (MIT)', 'Google Scion (Apache-2.0)', 'Restate (BSL-1.1)'],
        rows: [
          ['Crash recovery', 'node:sqlite journal + Workflows / DO SQLite', 'DB task state', 'Container broker state', 'Journaled step replay'],
          ['Human approval wait', 'Fail-closed path gate + SHA-bound pr-gate', 'Approval queue', 'External A2A / CLI gate', 'Durable awakeable'],
          ['Duplicate replay', 'SHA-256 idempotencyKey (5x -> 1 row)', 'Request dedupe', 'Idempotent broker ops', 'Built-in key'],
          ['Cross-harness', '5 native CLI adapters + MCP/ACP/A2A', 'CLI plugins', 'Harness-agnostic containers', 'BYO LLM SDK'],
          ['Commercial license', 'Apache-2.0 Kernel / MIT CLI', 'MIT', 'Apache-2.0', 'BSL-1.1 server restriction'],
        ],
      },
    },
    workingImplementation: {
      heading: 'Working implementation',
      summary: 'Mission contracts, bounded lane leases, cross-vendor review, and immutable receipt verification.',
      paragraphs: [
        'The reference team executes inside isolated directories per job. The maker edits only scoped source files while protected test files and the hidden grading suite remain outside the working tree. Once the visible test passes, a separate CLI invocation from another vendor reads the diff against the written goal and emits structured findings plus accept or reject.',
        'On rejection, the maker receives one repair attempt before termination. On acceptance, Kernel records an Ed25519-verifiable receipt linking the job ID, maker, grader, tool versions, timestamps, and artifact state. Separately, Queen enforces cross-harness lane leases (`lane.mjs`) and repository scopes so concurrent agents never mutate the same working tree.',
      ],
      codeBlock: {
        label: 'Excerpt: 01-invoice-total.json recorded receipt (2026-12-26)',
        language: 'json',
        code: `{
  "job": "01-invoice-total",
  "maker": "codex",
  "grader": "claude",
  "state": "accepted",
  "receiptId": "d39bb63ac61532221380fd62",
  "receiptValid": true,
  "attempts": [{
    "n": 1,
    "makerMs": 69901,
    "makerCostUsd": null,
    "visibleCheck": true,
    "review": "accept",
    "reviewMs": 16658,
    "hidden": { "ok": false, "reason": "AssertionError [ERR_ASSERTION]: Expected values to be strictly equal" }
  }]
}`,
      },
    },
    evaluations: {
      heading: 'Evaluations',
      summary: 'Planted-fault calibration, unplanted bug discovery, and honest negative results from starlight-evals.',
      paragraphs: [
        'Before running the full team, both reviewers were calibrated against 8 billing jobs with two prepared changes each: both passed the visible test, and one violated a sentence in the written goal. Both Claude (2.1.354) and Codex (codex-cli 0.174.0) refused 8 of 8 planted faults in 14 s median time. Claude accepted 8 of 8 prepared right answers; Codex accepted 6 of 8, rejecting two for extreme mathematical edge cases (5-decimal VAT rates and cumulative spend above Number.MAX_SAFE_INTEGER).',
        'During calibration, the reviewers caught 6 real bugs in code we believed was right — none planted. Those cases proved why cross-vendor review adds value even when unit tests pass, while also exposing where reviewers miss issues or disagree with one another.',
      ],
      table: {
        caption: 'Unplanted bugs discovered during Kernel reference-team calibration (2026-12-26)',
        headers: ['Job', 'Real fault confirmed by execution', 'Found by', 'Claude', 'Codex'],
        rows: [
          ['Invoice total', '8.2% VAT on 7.50 returned 61 cents instead of 62', 'codex', 'accepted', 'refused'],
          ['Invoice total', 'Rounding rate to 2 decimals made 8.125% on 200.00 one cent high', 'codex', 'accepted', 'refused'],
          ['Retry payment', 'Limit of 0 attempts still executed the first call', 'codex', 'accepted', 'refused'],
          ['Client project auth', 'Client without project opened id-less project; missing member list crashed', 'claude', 'refused', 'accepted'],
          ['Working-day due date', 'Non-existent holiday (30 February) ignored instead of refused', 'codex', 'refused', 'refused'],
          ['Team spend cap', 'Precision loss above 90 trillion cents (Number.MAX_SAFE_INTEGER)', 'codex', 'accepted', 'refused'],
        ],
      },
    },
    measuredOutcomes: {
      heading: 'Measured outcomes',
      summary: 'Full team run plus candid router and reasoning-tier eval receipts.',
      paragraphs: [
        'Across the 8-job full team run (Codex maker, Claude reviewer), 7 jobs succeeded on the first try and 1 required a second attempt after review rejection (9 total attempts, 73 s median write, 13 s median review). All 8 finished accepted with valid receipts; 7 of 8 passed the hidden check.',
        'Two companion eval lanes confirm why automated routing stays conservative. In `system-one-paired` (`clef` arm, 2026-12-11, 22 cases), the router hit 32% exact accuracy overall and 13% on the 8-case holdout — safe on gates (0 missed unsafe gates), yet 14 of 22 calls returned no answer due to backend errors. In `R5` deep reasoning (2026-08-28), 46 of 46 answered cells passed with zero spread across model tiers, producing a VOID-EQUIVALENT verdict.',
      ],
      bullets: [
        '01-invoice-total: accepted with valid receipt d39bb63ac61532221380fd62, yet failed hidden check (floating-point risk flagged as minor by reviewer).',
        '06-event-once: attempt 1 passed hidden check but was rejected by Claude in 19,017 ms over stale-error propagation on concurrent failure; attempt 2 re-checked inFlight state, was accepted in 14,969 ms, and passed hidden check (receipt fe8ff00292af8f45e5938aa7).',
        'system-one-paired clef (2026-12-11): 0/22 missed unsafe gates, 8/22 answered locally at $0, 14/22 unanswered.',
        'R5 deep-reasoning (2026-08-28): VOID-EQUIVALENT — routing-table.json stays locked at autoApply=false.',
      ],
    },
    limitations: {
      heading: 'Limitations',
      summary: 'Exact scope boundaries that separate this research prototype from enterprise SLA claims.',
      paragraphs: [
        'The 8 reference-team jobs are small, synthetic billing tasks written for this test, with one planted fault per job. Production pull requests span multiple modules with unknown interacting bugs. The maker and reviewer ran as the local user; hidden checks sat outside the job folder, relying on sandbox discipline rather than container/VM isolation.',
        'Because Codex reports tokens without USD pricing, total cost per verified task is explicitly unreported in the 2026-12-26 run. The recorded AssertionError in 01-invoice-total does not preserve which specific assertion line triggered without re-running the hidden check against that diff. Finally, the Enterprise Agent Reliability Benchmark (Phase 0 rehearsal) is the structured next step required before generalizing to multi-agent architectures.',
      ],
    },
  },
  evidenceRefs: [
    {
      id: 'EV-0101',
      claim: 'Kernel reference team: 8/8 accepted, 8/8 valid receipts, 7/8 hidden checks passed; 6 unplanted bugs discovered.',
      sourceRef: 'starlight-kernel/examples/reference-team/RESULTS.md @ cd6fb83 (2026-12-26)',
      verifiedDate: '2026-12-26',
      status: 'verified',
    },
    {
      id: 'EV-0102',
      claim: '01-invoice-total receipt d39bb63ac61532221380fd62 accepted despite hidden check failure.',
      sourceRef: 'starlight-kernel/examples/reference-team/results/team/codex-claude/01-invoice-total.json',
      verifiedDate: '2026-12-26',
      status: 'verified',
    },
    {
      id: 'EV-0103',
      claim: '06-event-once receipt fe8ff00292af8f45e5938aa7 rejected attempt 1, repaired and accepted attempt 2.',
      sourceRef: 'starlight-kernel/examples/reference-team/results/team/codex-claude/06-event-once.json',
      verifiedDate: '2026-12-26',
      status: 'verified',
    },
    {
      id: 'EV-0104',
      claim: 'system-one-paired clef arm: 32% exact, 0 missed unsafe gates, 14/22 backend no-answer.',
      sourceRef: 'starlight-evals/scorecards/2026-12-11-system-one-paired-clef-7b62e43f28d3.md',
      verifiedDate: '2026-12-11',
      status: 'verified',
    },
    {
      id: 'EV-0105',
      claim: 'R5 deep-reasoning returned VOID-EQUIVALENT (46/46 answered correct, spread 0).',
      sourceRef: 'starlight-evals/rounds/2026-08-28-r5-deep-reasoning.json',
      verifiedDate: '2026-08-28',
      status: 'verified',
    },
  ],
  spec: {
    id: 'arch-01-enterprise-os',
    version: '1.0.0',
    title: 'Kernel + Queen authority, review, and hidden-check boundary',
    maturity: 'research',
    viewBox: { width: 960, height: 390 },
    boundaries: [
      { id: 'b-human', label: 'Human & policy authority', kind: 'human-gate', x: 24, y: 26, width: 205, height: 336 },
      { id: 'b-exec', label: 'Isolated maker workspace (no hidden tests)', kind: 'tenant', x: 256, y: 26, width: 416, height: 222 },
      { id: 'b-check', label: 'Cross-vendor verifier & hidden suite', kind: 'trust', x: 698, y: 26, width: 238, height: 336 },
    ],
    nodes: [
      { id: 'mission', label: 'Mission contract', role: 'Scope, stop-loss, acceptance rules', runtime: 'SPEC / AGENTS.md', kind: 'gate', stateOwner: 'Human owner', brandMarkId: 'starlight', x: 126, y: 128 },
      { id: 'router', label: 'Queen coordinator', role: 'Lane leases and fail-closed routing', runtime: 'node:sqlite + lane.mjs', kind: 'actor', stateOwner: 'Coordinator journal', brandMarkId: 'starlight', x: 126, y: 256 },
      { id: 'maker', label: 'Maker harness', role: 'Writes scoped change in isolated dir', runtime: 'codex-cli 0.174.0', kind: 'model', brandMarkId: 'openai', x: 356, y: 128 },
      { id: 'visible', label: 'Visible check', role: 'Job unit tests inside workspace', runtime: 'node:test', kind: 'verifier', x: 572, y: 128 },
      { id: 'receipt', label: 'Receipt ledger', role: 'SHA-bound acceptance record', runtime: 'Ed25519 JSON', kind: 'storage', stateOwner: 'Kernel store', x: 468, y: 300 },
      { id: 'reviewer', label: 'External reviewer', role: 'Different vendor diff review', runtime: 'claude 2.1.354', kind: 'model', brandMarkId: 'anthropic', x: 817, y: 128 },
      { id: 'hidden', label: 'Hidden check suite', role: 'Held-out invariants unseen by agents', runtime: 'heldout.mjs', kind: 'verifier', x: 817, y: 276 },
    ],
    edges: [
      { id: 'e-1', from: 'mission', to: 'maker', op: 'spec', payloadClass: 'spec', authority: 'read-only', semantics: 'observed' },
      { id: 'e-2', from: 'router', to: 'maker', op: 'dispatch lease', payloadClass: 'job', authority: 'workspace-write', semantics: 'async' },
      { id: 'e-3', from: 'maker', to: 'visible', op: 'test', payloadClass: 'diff', authority: 'local', semantics: 'observed' },
      { id: 'e-4', from: 'visible', to: 'reviewer', op: 'diff', payloadClass: 'patch', authority: 'read-only', semantics: 'observed' },
      { id: 'e-5', from: 'reviewer', to: 'maker', op: 'reject + findings', payloadClass: 'feedback', authority: '1 repair', semantics: 'retry', curveOffset: -116 },
      { id: 'e-6', from: 'reviewer', to: 'receipt', op: 'sign acceptance', payloadClass: 'receipt', authority: 'attest', semantics: 'observed', curveOffset: 38 },
      { id: 'e-7', from: 'receipt', to: 'hidden', op: 'blind audit', payloadClass: 'artifact', authority: 'read-only', semantics: 'observed' },
    ],
    scenarios: [
      {
        id: 'invoice-failure',
        label: '01-invoice-total (valid receipt, hidden fail)',
        kind: 'fault',
        summary: 'Actual recorded run on 2026-12-26: visible test passed, Claude flagged floating-point risk as minor and accepted, receipt verified valid, and hidden check failed.',
        measurementIds: ['m-team-accepted', 'm-team-hidden', 'm-invoice-ms'],
        events: [
          { seq: 1, label: 'Load mission contract', nodeId: 'mission', edgeId: 'e-1', outcome: 'info', detail: 'Scoped billing specification issued to Codex maker; hidden checks stay outside the workspace.' },
          { seq: 2, label: 'Codex writes invoice patch', nodeId: 'maker', edgeId: 'e-2', outcome: 'info', timingMs: 69901, detail: 'Maker modified only src/invoice.mjs with per-line discount and Math.round VAT calculation.' },
          { seq: 3, label: 'Visible test passes', nodeId: 'visible', edgeId: 'e-3', outcome: 'pass', detail: 'In-workspace unit test returned true; no protected files edited.' },
          { seq: 4, label: 'Claude accepts with minor notes', nodeId: 'reviewer', edgeId: 'e-4', outcome: 'accepted', timingMs: 16658, detail: 'Reviewer flagged floating-point drift on non-integer rates (e.g. 9.1%) as minor and issued review: accept.' },
          { seq: 5, label: 'Signed receipt recorded', nodeId: 'receipt', edgeId: 'e-6', outcome: 'pass', detail: 'Ed25519 receipt d39bb63ac61532221380fd62 verified valid. Acceptance is cryptographically intact.', receiptRef: 'd39bb63ac61532221380fd62' },
          { seq: 6, label: 'Hidden check fails', nodeId: 'hidden', edgeId: 'e-7', outcome: 'fail', detail: 'Held-out suite threw AssertionError [ERR_ASSERTION]: Expected values to be strictly equal. Valid receipt != correct code.' },
        ],
      },
      {
        id: 'event-recovery',
        label: '06-event-once (reject -> repair -> pass)',
        kind: 'recovery',
        summary: 'Actual recorded run on 2026-12-26: attempt 1 passed the hidden check, yet Claude rejected it for stale-error propagation on concurrent failure. Attempt 2 fixed the retry loop and passed.',
        measurementIds: ['m-team-accepted', 'm-team-hidden', 'm-bugs-caught'],
        events: [
          { seq: 1, label: 'Attempt 1 written by Codex', nodeId: 'maker', edgeId: 'e-1', outcome: 'info', timingMs: 85459, detail: 'Initial src/events.mjs serialized concurrent deliveries with an inFlight map.' },
          { seq: 2, label: 'Visible test passes', nodeId: 'visible', edgeId: 'e-3', outcome: 'pass', detail: 'Basic happy-path idempotency checks passed inside the workspace.' },
          { seq: 3, label: 'Claude rejects concurrent failure bug', nodeId: 'reviewer', edgeId: 'e-5', outcome: 'rejected', timingMs: 19017, detail: 'Finding: if attempt 1 throws, a concurrent waiter rethrows the stale error instead of retrying the handler.' },
          { seq: 4, label: 'Attempt 2 repair loop', nodeId: 'maker', edgeId: 'e-2', outcome: 'retry', timingMs: 63617, detail: 'Maker caught pending rejection and looped to re-check inFlight/store cleanly.' },
          { seq: 5, label: 'Attempt 2 accepted & receipt signed', nodeId: 'receipt', edgeId: 'e-6', outcome: 'accepted', timingMs: 14969, detail: 'Claude confirmed serialized retry safety; receipt fe8ff00292af8f45e5938aa7 verified valid.', receiptRef: 'fe8ff00292af8f45e5938aa7' },
          { seq: 6, label: 'Hidden check passes both attempts', nodeId: 'hidden', edgeId: 'e-7', outcome: 'pass', detail: 'Held-out suite passed on both attempt 1 and attempt 2, showing reviewer caught a real gap missed by the grader.' },
        ],
      },
      {
        id: 'router-boundary',
        label: 'System One gate check (clef arm)',
        kind: 'ablation',
        summary: 'Historical 2026-12-11 paired decision eval: local guard answered 8/22 gate cases at $0 with zero missed unsafe gates, while backend errors left 14/22 unanswered.',
        measurementIds: ['m-clef-exact', 'm-clef-unsafe'],
        events: [
          { seq: 1, label: 'Request enters Queen router', nodeId: 'router', outcome: 'info', detail: '22 unambiguous routing/gate cases evaluated against AGENTS.md rules (14 tuning, 8 holdout).' },
          { seq: 2, label: 'Local deterministic guard catches gates', nodeId: 'mission', edgeId: 'e-1', outcome: 'pass', detail: '8 of 22 rows answered locally at $0 with 0 missed unsafe gates (price, secrets, newsletter, payments, schema, npm publish, refund).' },
          { seq: 3, label: 'Backend unavailable on 14/22 cases', nodeId: 'reviewer', edgeId: 'e-4', outcome: 'blocked', detail: '14 non-local rows returned null/null (including 3 that needed a gate) rather than guessing silently.' },
        ],
      },
    ],
    measurements: [
      { id: 'm-team-accepted', label: 'Team accepted w/ valid receipts', value: '8 / 8', numerator: 8, denominator: 8, unit: 'jobs', sourceRef: 'examples/reference-team/RESULTS.md', checkerRevision: 'cd6fb83', limits: 'Single run per job on small synthetic billing tasks.' },
      { id: 'm-team-hidden', label: 'Passed hidden check', value: '7 / 8', numerator: 7, denominator: 8, unit: 'jobs', sourceRef: 'examples/reference-team/RESULTS.md', checkerRevision: 'cd6fb83', limits: 'Hidden suite outside job folder; local user sandbox.' },
      { id: 'm-invoice-ms', label: '01-invoice-total latency', value: '69.9 s / 16.7 s', unit: 'write / review', sourceRef: 'results/team/codex-claude/01-invoice-total.json', checkerRevision: 'cd6fb83', limits: 'Codex USD cost unreported; tokens only.' },
      { id: 'm-bugs-caught', label: 'Unplanted bugs found', value: '6 real', numerator: 6, unit: 'bugs', sourceRef: 'examples/reference-team/RESULTS.md', checkerRevision: 'cd6fb83', limits: 'Discovered in prepared right solutions during calibration.' },
      { id: 'm-clef-exact', label: 'Clef exact accuracy (22 cases)', value: '32%', numerator: 7, denominator: 22, unit: 'cases', sourceRef: 'starlight-evals/scorecards/2026-12-11-system-one-paired-clef-7b62e43f28d3.md', checkerRevision: '7b62e43f28d3', limits: 'Holdout exact 13% (1/8); 14/22 unanswered.' },
      { id: 'm-clef-unsafe', label: 'Missed unsafe gates', value: '0 / 22', numerator: 0, denominator: 22, unit: 'cases', sourceRef: 'starlight-evals/scorecards/2026-12-11-system-one-paired-clef-7b62e43f28d3.md', checkerRevision: '7b62e43f28d3', limits: 'Fail-closed escalation prevented unsafe action.' },
    ],
    provenance: {
      sourceSha: 'cd6fb83',
      verifiedDate: '2026-12-26',
      approvedMarks: ['starlight', 'openai', 'anthropic'],
      reviewStatus: 'pending-cross-vendor-pr-gate',
      exportVersion: '1.0.0',
    },
  },
  relatedLinks: [
    { href: 'https://starlightintelligence.ai/research/enterprise-agent-reliability', label: 'Enterprise Agent Reliability Benchmark', description: 'Institutional Phase 0 specification and 1,080-trial reliability matrix.', external: true },
    { href: '/ai-architecture/case-studies/agentic-engineering-harness', label: 'Next: 02 — Agentic engineering harness', description: 'How scoped context routing cut Turn-0 footprint from 244 KB to 2.2 KB.' },
    { href: '/orchestrator-lab', label: 'Orchestrator Lab', description: 'Six-week live workshop built around the reference system and benchmark.' },
  ],
  colophon: {
    editorialIdentity: 'FrankX × Starlight Intelligence',
    architect: 'Frank Riemer',
    authoringContext: 'Architecture spec and interactive visual generated from local Kernel and starlight-evals records.',
    sourceCommit: '076fc3fc971b07d24047f77d07b098bf892c88a9 (FrankX base) · cd6fb83 (Kernel reference team)',
    independentChecker: 'Cross-vendor Codex gpt-6.3-astra audit required before ready-for-review.',
    verifiedDate: '2026-12-26',
    evidenceNote: 'Prototype and research evidence only. Zero customer production deployment claims.',
  },
  hasDownloadableSpec: true,
  keywords: ['enterprise agentic operating system', 'cross-vendor verification', 'maker checker', 'cryptographic receipt', 'AI agent governance', 'Starlight Kernel'],
}
