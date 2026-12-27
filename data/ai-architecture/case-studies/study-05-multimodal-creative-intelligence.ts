import type { FlagshipCaseStudy } from '@/types/architecture-spec'

export const study05MultimodalCreativeIntelligence: FlagshipCaseStudy = {
  slug: 'multimodal-creative-intelligence',
  number: '05',
  title: 'Multimodal creative intelligence',
  shortTitle: 'Multimodal creative intelligence',
  subtitle:
    'Separating artistic generation from deterministic typography, keeping shot state recoverable under bad edits, and re-checking rights at upload time.',
  maturity: 'prototype',
  maturityLabel: 'Prototype',
  maturityNote:
    'Built from two separately verified prototype test suites (gencreator.ai cinema-engine.test.ts and visual-intelligence upload-gates.test.mjs) plus the starlight-dam provenance schema and an unrendered remotion-video walkthrough composition. They are not yet presented as one unified end-to-end studio.',
  primaryAlignment: ['Google Gemini', 'OpenAI', 'ElevenLabs'],
  publishedDate: '2026-12-26',
  updatedDate: '2026-12-26',
  readingMinutes: 9,
  heroMetric: {
    label: 'Rights recheck at upload',
    value: '0 / 2 stale uploaded',
    context: 'VIS upload-gates.test.mjs refuses unknown-rights and candidate records even when staged in an older plan.',
  },
  secondaryMetrics: [
    { label: 'Shot-state recovery', value: 'Per-shot safe' },
    { label: 'Typography rule', value: 'Code-layered' },
    { label: 'Irreversible targets', value: 'Refused (R2/IPFS)' },
  ],
  leadSummary:
    'Generative creative pipelines break in two predictable ways: one malformed edit wipes out an entire multi-shot sequence, or an unreviewed image slips into public distribution after a rights change. Two separate prototypes in this estate test those invariants directly. In `gencreator.ai`, `cinema-engine.test.ts` recovers per shot when edits are empty or overlong, preserving unaffected shots and escaping unsafe HTML/URLs before HyperFrames compilation. In `visual-intelligence`, `upload-gates.test.mjs` requires a human gate env flag, refuses direct irreversible uploads, and re-checks live rights before transferring anything — blocking stale `unknown` and `candidate` records.',
  failureTraceHighlight: {
    title: 'VIS upload gate refused both stale unreviewed assets (uploaded_count: 0)',
    summary:
      'Even when VIS_ENABLE_PUBLISH=1 was active, passing a stale upload plan containing an `unknown`-rights asset and a `candidate` asset caused executeStorageUpload to re-query SQLite and refuse both.',
    outcome: 'uploaded_count: 0 · refused: [candidate, unknown]',
    receiptRef: 'visual-intelligence/tests/upload-gates.test.mjs',
  },
  decisions: [
    {
      decision: 'Split pure artwork generation from crisp deterministic typography, charts, and architecture labels.',
      constraint: 'Image models routinely garble spellings, metrics, and brand names inside infographics.',
      rejectedAlternative: 'Asking an image model to render full diagrams or embedded text tables in one pass.',
      tradeoff: 'Requires a two-layer pipeline (text-free art plate + HTML/SVG/Remotion overlay) and provenance sidecars.',
    },
    {
      decision: 'Validate creative timelines per shot with safe fallbacks and strict HTML/URL sanitization.',
      constraint: 'In-progress storyboards contain blank titles, overlong prompts, or pasted links that should never crash compilation.',
      rejectedAlternative: 'Rejecting or resetting the entire project JSON on a single invalid field.',
      tradeoff: 'Normalizers must substitute safe defaults (`Untitled shot`, capped lengths) and strip `javascript:` or backslash URLs.',
    },
    {
      decision: 'Present GenCreator, Arcanea, VIS, and Remotion honestly as separate prototypes until an integrated replay exists.',
      constraint: 'Four repos sharing design principles do not prove one automated production assembly line.',
      rejectedAlternative: 'Drawing a single glowing end-to-end studio pipeline as if already running autonomously.',
      tradeoff: 'Clearer technical honesty at the expense of a simpler marketing story.',
    },
  ],
  sections: {
    businessProblem: {
      heading: 'Business problem',
      summary: 'Keeping multimodal worlds coherent, rights-clean, and editable across image, audio, and video engines.',
      paragraphs: [
        'Producing repeatable visual stories across Gemini image models, OpenAI tools, ElevenLabs voice, Veo/Kling video, and Remotion compositions quickly devolves into asset sprawl. Misspelled AI-baked labels erode technical credibility immediately, while orphaned media files lose the prompt, model, and licensing history needed for safe publication.',
      ],
    },
    designConstraints: {
      heading: 'Design constraints',
      summary: 'Human creative direction stays primary; irreversible uploads stay gated; media provenance is mandatory.',
      paragraphs: [
        'Every generated or curated asset requires structured provenance fields (`sha256`, `rights`, `visibility`, `generation_prompt`, `generation_model`). Third-party trademarked mascots stay isolated from commercial headers. No auto-playing video with sound; web motion respects `prefers-reduced-motion`.',
      ],
      bullets: [
        'Cinema HyperFrames compiler escapes HTML titles/words and rejects `javascript:` and `/\\evil.com` URLs.',
        'Camera tag stack capped at 4 active tags per shot (FIFO rotation when adding a 5th).',
        'VIS blocks direct R2 key uploads and irreversible IPFS pins inside `executeStorageUpload`.',
      ],
    },
    architectureDecisions: {
      heading: 'Architecture decisions',
      summary: 'Recoverable shot state (GenCreator) + live rights re-check (VIS) + unrendered frame-based composition (Remotion).',
      paragraphs: [
        'We separated creative authoring state from publication gating. GenCreator normalizes and compiles multi-shot sequences into deterministic HTML/HyperFrames timelines and shot-sheet Markdown. VIS manages the SQLite asset catalog (`rights_status`, `approval_status`) and blocks publish execution unless `VIS_ENABLE_PUBLISH=1` and live records remain `owned` + `approved`. `remotion-video` defines a frame-based composition consuming Study 01’s exact `ArchitectureSpec` JSON; dependency-backed typechecking and MP4 rendering remain unverified pending repository setup.',
      ],
    },
    workingImplementation: {
      heading: 'Working implementation',
      summary: 'Separate tested components — connected conceptually by provenance sidecars, not yet one unified runner.',
      paragraphs: [
        'In `gencreator.ai`, `parseStoredCinemaProject` recovers malformed JSON gracefully, preserves valid sibling shots when shot 0 has an empty title and 1,000-char prompt, supports 2.39:1 ultrawide frames (`1920×804`), and converts 12-shot timelines into unapproved `draft` agency reels (`sourcePermissionConfirmed: false`).',
        'In `visual-intelligence`, `planStorageUpload` filters strictly to `owned` + `approved` assets by default, while `executeStorageUpload` refuses execution without the human gate env var and re-queries live SQLite status before uploading a single byte.',
      ],
    },
    evaluations: {
      heading: 'Evaluations',
      summary: 'Unit-test suites verifying shot recovery, injection sanitization, and live rights rechecks.',
      paragraphs: [
        'Both test suites execute deterministically with zero external API calls. Notice how they guard complementary failure classes: GenCreator protects editing durability and compiler safety; VIS protects publication rights integrity.',
      ],
      table: {
        caption: 'Verified creative-intelligence prototype checks (run independently)',
        headers: ['Suite', 'Test assertion', 'Verified outcome'],
        rows: [
          ['cinema-engine.test.ts', 'Empty title + 1,000-char action on shot 0', 'Shot 0 normalized to 800 chars; shot 1 preserved untouched'],
          ['cinema-engine.test.ts', 'XSS title + javascript: / backslash media URLs', 'HTML escaped; unsafe media URLs stripped'],
          ['cinema-engine.test.ts', 'Agency reel conversion', 'status=draft, sourcePermissionConfirmed=false'],
          ['upload-gates.test.mjs', 'Default plan vs includeUnreviewed', 'Only owned+approved asset queued by default'],
          ['upload-gates.test.mjs', 'Execute without VIS_ENABLE_PUBLISH / R2 / IPFS', 'Rejected with explicit human-gate / irreversible error'],
          ['upload-gates.test.mjs', 'Stale plan carrying unknown + candidate assets', 'uploaded_count: 0; both refused on live re-check'],
        ],
      },
    },
    measuredOutcomes: {
      heading: 'Measured outcomes',
      summary: 'Zero unverified visual-consistency scores or asset-count vanity claims.',
      paragraphs: [
        'Verified outcomes are binary test invariants: unaffected shots survive malformed edits, unsafe HTML/URLs are neutralized before HyperFrames rendering, and 0 of 2 stale unreviewed assets slip past the VIS upload gate. Asset counts and track counts are intentionally excluded because volume does not prove visual consistency or rights clearance.',
      ],
    },
    limitations: {
      heading: 'Limitations',
      summary: 'No unified end-to-end replay between Arcanea, GenCreator, VIS, and Remotion yet.',
      paragraphs: [
        'Today gencreator.ai and visual-intelligence run their own unit test suites independently, while remotion-video ships a composition package without a dedicated unit-test runner. While `starlight-dam` defines the shared provenance schema and `remotion-video` defines Study 01’s deterministic `ArchitectureSpec` composition, there is not yet one automated cross-repo replay binding creative generation, voice synthesis, VIS rights check, and final video export in a single receipt.',
      ],
    },
  },
  evidenceRefs: [
    {
      id: 'EV-0501',
      claim: 'GenCreator cinema-engine preserves sibling shots under malformed edits, strips unsafe URLs, and creates unapproved drafts.',
      sourceRef: 'gencreator.ai/tests/unit/cinema-engine.test.ts',
      verifiedDate: '2026-12-26',
      status: 'verified',
    },
    {
      id: 'EV-0502',
      claim: 'VIS upload-gates refuse execution without human gate, block R2/IPFS direct targets, and refuse stale unknown/candidate assets (0/2 uploaded).',
      sourceRef: 'visual-intelligence/tests/upload-gates.test.mjs',
      verifiedDate: '2026-12-26',
      status: 'verified',
    },
    {
      id: 'EV-0503',
      claim: 'Remotion composition source targets deterministic 30 fps rendering from Study 01 ArchitectureSpec via useCurrentFrame(); dependency-backed typecheck and MP4 rendering remain unverified pending repo setup.',
      sourceRef: 'remotion-video/src/ArchitectureWalkthrough.tsx',
      verifiedDate: '2026-12-26',
      status: 'unmeasured',
    },
  ],
  spec: {
    id: 'arch-05-multimodal-creative',
    version: '1.0.0',
    title: 'Separately verified shot recovery and rights gate, plus unrendered Remotion composition',
    maturity: 'prototype',
    viewBox: { width: 1120, height: 390 },
    boundaries: [
      { id: 'b-author', label: 'GenCreator authoring prototype (separate suite)', kind: 'provider', x: 24, y: 26, width: 516, height: 162 },
      { id: 'b-vis', label: 'VIS rights & upload gate (separate suite)', kind: 'human-gate', x: 24, y: 212, width: 516, height: 150 },
      { id: 'b-render', label: 'Deterministic composition & DAM provenance', kind: 'tenant', x: 568, y: 26, width: 528, height: 336 },
    ],
    nodes: [
      { id: 'director', label: 'Shot storyboard', role: 'Human creative direction + 4-tag cap', runtime: 'cinema-engine.ts', kind: 'actor', brandMarkId: 'google', x: 130, y: 114 },
      { id: 'norm', label: 'Per-shot normalizer', role: 'Isolates malformed edits & XSS URLs', runtime: 'HyperFrames HTML', kind: 'verifier', x: 428, y: 114 },
      { id: 'visdb', label: 'VIS SQLite catalog', role: 'Live rights_status & approval_status', runtime: 'vis.sqlite', kind: 'storage', stateOwner: 'VIS core', x: 130, y: 294 },
      { id: 'gate', label: 'Upload rights gate', role: 'Blocks stale unknown/candidate assets', runtime: 'VIS_ENABLE_PUBLISH', kind: 'gate', stateOwner: 'Human gate', x: 428, y: 294 },
      { id: 'dam', label: 'DAM provenance store', role: 'SHA-256 + prompt/model/rights sidecar', runtime: 'starlight-dam', kind: 'storage', stateOwner: 'Asset metadata', brandMarkId: 'starlight', x: 714, y: 114 },
      { id: 'remotion', label: 'Remotion renderer', role: '30 fps deterministic walkthroughs (unrendered)', runtime: 'useCurrentFrame()', kind: 'edge', brandMarkId: 'elevenlabs', x: 988, y: 266 },
    ],
    edges: [
      { id: 'e-m1', from: 'director', to: 'norm', op: 'normalize shot', payloadClass: 'project', authority: 'local', semantics: 'observed' },
      { id: 'e-m2', from: 'norm', to: 'dam', op: 'planned link', payloadClass: 'reel-draft', authority: 'unapproved', semantics: 'proposed' },
      { id: 'e-m3', from: 'visdb', to: 'gate', op: 're-check live', payloadClass: 'rights', authority: 'read', semantics: 'observed' },
      { id: 'e-m4', from: 'gate', to: 'dam', op: 'refuse stale 0/2', payloadClass: 'plan', authority: 'human-gated', semantics: 'blocked', curveOffset: 52 },
      { id: 'e-m5', from: 'dam', to: 'remotion', op: 'JSON spec', payloadClass: 'spec', authority: 'read-only', semantics: 'proposed' },
    ],
    scenarios: [
      {
        id: 'rights-refusal',
        label: 'Stale upload plan refused (0/2)',
        kind: 'fault',
        summary: 'VIS upload-gates.test.mjs verifies that even with the human gate flag enabled, a stale plan carrying unknown-rights and candidate records uploads zero items.',
        measurementIds: ['m-vis-refuse', 'm-shot'],
        events: [
          { seq: 1, label: 'Stale plan submitted', nodeId: 'gate', outcome: 'info', detail: 'Plan lists two asset IDs: "unknown" (rights=unknown) and "candidate" (approval=candidate).' },
          { seq: 2, label: 'Live SQLite rights re-check', nodeId: 'visdb', edgeId: 'e-m3', outcome: 'info', detail: 'Gate ignores the stale plan cache and queries current rights_status and approval_status.' },
          { seq: 3, label: 'Both assets refused before upload', nodeId: 'gate', edgeId: 'e-m4', outcome: 'blocked', detail: 'uploaded_count: 0. Refused IDs: [candidate, unknown]. Direct R2/IPFS targets also rejected.' },
        ],
      },
      {
        id: 'shot-recovery',
        label: 'Per-shot edit recovery (GenCreator)',
        kind: 'recovery',
        summary: 'cinema-engine.test.ts verifies that empty titles and 1,000-character edits on shot 0 recover cleanly without discarding valid sibling shots.',
        measurementIds: ['m-shot', 'm-xss'],
        events: [
          { seq: 1, label: 'Malformed shot 0 edited', nodeId: 'director', edgeId: 'e-m1', outcome: 'info', detail: 'Shot 0 carries empty title and 1,000-char subjectAction; shot 1 remains valid.' },
          { seq: 2, label: 'Normalizer clamps shot 0 safely', nodeId: 'norm', outcome: 'pass', detail: 'Shot 0 becomes "Untitled shot" (800-char cap). Shot 1 retains its original title intact.' },
          { seq: 3, label: 'Draft exported unapproved', nodeId: 'norm', edgeId: 'e-m2', outcome: 'accepted', detail: 'Converted agency reel stays status: "draft" with sourcePermissionConfirmed: false.' },
        ],
      },
    ],
    measurements: [
      { id: 'm-vis-refuse', label: 'Stale unreviewed assets uploaded', value: '0 / 2', numerator: 0, denominator: 2, unit: 'assets', sourceRef: 'visual-intelligence/tests/upload-gates.test.mjs', checkerRevision: '2026-12-26', limits: 'Unit test against local SQLite fixture.' },
      { id: 'm-shot', label: 'Sibling shot survival on bad edit', value: '100% kept', unit: 'invariant', sourceRef: 'gencreator.ai/tests/unit/cinema-engine.test.ts', checkerRevision: '2026-12-26', limits: 'Tests GenCreator normalizer separately from VIS.' },
      { id: 'm-xss', label: 'Unsafe HTML/URL sanitization', value: 'Stripped', unit: 'invariant', sourceRef: 'gencreator.ai/tests/unit/cinema-engine.test.ts', checkerRevision: '2026-12-26', limits: 'Blocks script tags, javascript:, and backslash URLs.' },
    ],
    provenance: {
      sourceSha: '2026-12-26',
      verifiedDate: '2026-12-26',
      approvedMarks: ['google', 'elevenlabs', 'starlight'],
      reviewStatus: 'pending-cross-vendor-pr-gate',
      exportVersion: '1.0.0',
    },
  },
  relatedLinks: [
    { href: '/ai-architecture/case-studies/enterprise-ai-adoption-workshop-to-production', label: 'Previous: 04 — Enterprise AI adoption (synthetic)', description: 'Deterministic reconciliation gates between AI drafts and ERP commits.' },
    { href: '/ai-architecture/case-studies', label: 'All five case studies', description: 'Return to the architecture case studies index and benchmark links.' },
    { href: 'https://starlightintelligence.org', label: 'Starlight Intelligence .org', description: 'Planned open schemas and ArchitectureSpec downloads.', external: true },
  ],
  colophon: {
    editorialIdentity: 'FrankX × Starlight Intelligence',
    architect: 'Frank Riemer',
    authoringContext: 'Built from separately tested gencreator.ai and visual-intelligence suites, the starlight-dam provenance schema, and an unrendered remotion-video composition.',
    sourceCommit: '076fc3fc971b07d24047f77d07b098bf892c88a9 (FrankX base)',
    independentChecker: 'Cross-vendor Codex gpt-6.3-astra audit required before ready-for-review.',
    verifiedDate: '2026-12-26',
    evidenceNote: 'Separate prototype suites documented honestly without claiming one unified production pipeline.',
  },
  hasDownloadableSpec: true,
  keywords: ['multimodal AI', 'creative pipeline', 'provenance', 'rights gate', 'Remotion', 'HyperFrames', 'Google Gemini', 'ElevenLabs'],
}
