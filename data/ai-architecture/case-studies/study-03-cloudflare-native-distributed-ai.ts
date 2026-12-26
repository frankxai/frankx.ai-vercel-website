import type { FlagshipCaseStudy } from '@/types/architecture-spec'

export const study03CloudflareNativeDistributedAi: FlagshipCaseStudy = {
  slug: 'cloudflare-native-distributed-ai',
  number: '03',
  title: 'Cloudflare-native distributed AI',
  shortTitle: 'Cloudflare-native distributed AI',
  subtitle:
    'Edge storage inventory across 780 legacy R2 objects (three buckets bound in v1, one unbound), fail-closed transform privacy guards, graceful degradation without 500s, and spend governance.',
  maturity: 'prototype',
  maturityLabel: 'Prototype',
  maturityNote:
    'Verified against starlight-dam ARCHITECTURE.md, unit tests (privacy.test.mjs, transforms.test.mjs), and the 2026-12-05 Operation Vega free-tier probe. The separate agents Worker README documents an undeployed implementation.',
  primaryAlignment: ['Cloudflare', 'Supabase', 'Vercel'],
  publishedDate: '2026-12-26',
  updatedDate: '2026-12-26',
  readingMinutes: 10,
  heroMetric: {
    label: 'Legacy R2 objects inventoried',
    value: '780 objects',
    context: '4 buckets inventoried (3 bound / 673 objects in v1; creator-command-media / 107 objects unbound). Actual adoption requires an execution receipt.',
  },
  secondaryMetrics: [
    { label: 'Free-tier probe cost', value: '$0.00' },
    { label: 'Private transform leak', value: 'Blocked (403)' },
    { label: 'Missing binding errors', value: '0 HTTP 500s' },
  ],
  leadSummary:
    'An edge AI diagram containing Workers, Durable Objects, R2, D1, Queues, and Vectorize says nothing about availability or security until you inspect what happens when a binding disappears or an asset is private. In `starlight-dam`, the first transform implementation lacked a visibility check and streamed immutable cache headers directly — risking exposure of private bytes. Regression tests in `privacy.test.mjs` now lock transforms to public assets only, returning 403 even to bearer-authenticated callers and keeping signed private responses `private, no-store`. Alongside that, a candid $0.00 model probe and directive `D-20261223-c23c49` (stopping Workers AI model usage while moving public sites except `frankx.ai` on Vercel to Cloudflare Workers) shaped strict spend governance.',
  failureTraceHighlight: {
    title: 'First transform path lacked visibility checks on immutable-cached image responses',
    summary:
      'Had a private asset ID been requested on the direct `images` transform route, bytes would have returned with `cache-control: public, immutable`. Now blocked with HTTP 403 and covered by regression tests.',
    outcome: 'Private & unlisted transform requests → 403 FORBIDDEN; signed origin → private, no-store',
    receiptRef: 'starlight-dam/tests/privacy.test.mjs',
  },
  decisions: [
    {
      decision: 'Inventory existing R2 objects in place and bind only the three v1 buckets without moving or renaming keys.',
      constraint: '780 live objects spanned 4 incompatible conventions across 4 buckets (public 48, private 600, archive 25, creator-command-media 107 excluded from v1).',
      rejectedAlternative: 'Running a bulk bucket migration before launching metadata indexing.',
      tradeoff: 'Catalogue schema must carry explicit origin_bucket + origin_key mappings and skip non-media prefixes like git-bundles.',
    },
    {
      decision: 'Enforce visibility checks independently on every transform and delivery path, never relying on bearer auth alone.',
      constraint: 'API authorization to invoke a Worker is distinct from authorization to publish a private asset under public cache headers.',
      rejectedAlternative: 'Allowing authenticated transform requests to bypass visibility checks.',
      tradeoff: 'Private thumbnails require signed origin delivery until signed transforms are explicitly engineered.',
    },
    {
      decision: 'Degrade optional bindings (`IMAGES`, `ASSETS_VEC`, `ASSET_QUEUE`) with explicit flags instead of HTTP 500s.',
      constraint: 'Edge environments and staging accounts frequently omit optional bindings or paid media add-ons.',
      rejectedAlternative: 'Crashing at request time when an optional binding is absent.',
      tradeoff: 'Clients must inspect `degraded: true` or `enrichment: "pending"` rather than assuming transforms ran.',
    },
  ],
  sections: {
    businessProblem: {
      heading: 'Business problem',
      summary: 'Multi-brand creative and agent assets scattered across R2 buckets with inconsistent keys and unguarded transforms.',
      paragraphs: [
        'As sites and agent pipelines accumulated images, audio, manifests, and video, four incompatible R2 naming schemes emerged across four buckets: brand-first SHA-256 paths, type-first folders, app-first dumps, and dated backups. Agents needed semantic search, transforms, and MCP tool access (`dam_url`) without breaking existing Vercel uploads or exposing private assets.',
        'At the same time, running inference across edge platforms demands explicit cost boundaries. Per directive `D-20261223-c23c49` (2026-12-23), we moved public sites except `frankx.ai` (on Vercel) toward Cloudflare Workers and stopped using Cloudflare Workers AI models.',
      ],
    },
    designConstraints: {
      heading: 'Design constraints',
      summary: 'Zero destructive R2 moves, zone-bound transforms, and honest degradation semantics.',
      paragraphs: [
        'The Worker builds cleanly with esbuild to a single ESM bundle (`dist/index.js`, `nodejs_compat` only if required). Transform delivery separates the R2 custom domain (`media.starlightintelligence.ai` for raw bytes) from the Cloudflare zone hostname (`TRANSFORM_HOST`, where `/cdn-cgi/image/` actually serves).',
      ],
      bullets: [
        'Non-public assets can never be written into `starlight-media-public` (400 INVALID_ARGUMENT).',
        'Quarantined SVGs return 404 even when marked public.',
        'Signed private URLs emit `cache-control: private, no-store` and `pragma: no-cache`.',
        'Local-only inference policy returns UNAVAILABLE when local endpoints are closed — never silently falling back to a remote cloud API.',
      ],
    },
    architectureDecisions: {
      heading: 'Architecture decisions',
      summary: 'Stateless Worker gateway + D1/FTS5 record of truth + optional Vectorize/Queues/Images + explicit fallback.',
      paragraphs: [
        'D1 stores canonical metadata (`assets`, `tags`, `collections`, `transform_specs`, `triggers`) with SHA-256 uniqueness and FTS5 triggers for keyword recall. When `ASSETS_VEC` is absent, search falls back to FTS5 and discloses the fallback. When `ASSET_QUEUE` is absent, ingest completes synchronously with `enrichment: "pending"`. When `IMAGES` is absent, `dam_url` returns origin URLs with `degraded: true`.',
        'For stateful multi-turn agent workloads, our architecture pairs stateless Workers with Durable Objects (SQLite per tenant/agent) and Workflows for long-running approvals — keeping the public site deployment boundary clearly documented (Vercel hosts `frankx.ai`; Cloudflare Workers power edge APIs and staging surfaces).',
      ],
    },
    workingImplementation: {
      heading: 'Working implementation',
      summary: 'Verified `starlight-dam` Worker tests, security invariants, and Operation Vega free-tier routing probe.',
      paragraphs: [
        'All privacy guards in `starlight-dam/tests/privacy.test.mjs` run with zero network dependencies against D1/R2/fetch shims. Note the explicit scope boundary: `starlightintelligence.ai/workers/agents/README.md` documents an undeployed agent Worker implementation, and `starlight-worker-foundry`’s inspected 2026-12-09 receipt covers Apify scraping rather than general edge agent SLAs.',
      ],
      table: {
        caption: 'Existing R2 bucket inventory documented by starlight-dam (verified 2026-11-28; adoption requires an execution receipt)',
        headers: ['R2 bucket', 'Objects', 'Bound in v1', 'Observed prefix conventions'],
        rows: [
          ['starlight-media-public', '48', 'Yes (BUCKET_PUBLIC)', 'images/'],
          ['starlight-media-private', '600', 'Yes (BUCKET_PRIVATE)', 'arcanea/, audio/, best-of-brand/, git-bundles-20261021/, manifests/, masters/, products/, research/'],
          ['starlight-media-archive', '25', 'Yes (BUCKET_ARCHIVE)', 'frankx.ai-vercel-website/, visual-studio/'],
          ['creator-command-media', '107', 'Open item (not bound)', 'cinematic/, media/'],
        ],
      },
    },
    evaluations: {
      heading: 'Evaluations',
      summary: 'Privacy regression suite plus $0.00 Cloudflare Workers AI free-tier JSON bugfix probe.',
      paragraphs: [
        'On 2026-12-05, Operation Vega evaluated four free-tier Cloudflare Workers AI models on a deterministic JSON bugfix probe (total paid spend: $0.00). Only `gpt-oss-120b` passed all deterministic checks; the other three returned HTTP 200 yet failed schema/key checks — proving HTTP 200 latency is meaningless without deterministic assertions.',
      ],
      table: {
        caption: 'Operation Vega free-tier Workers AI probe (2026-12-05, USD 0.00 paid spend)',
        headers: ['Model', 'HTTP', 'Accepted', 'Latency', 'Neurons', 'Failure / outcome'],
        rows: [
          ['@cf/openai/gpt-oss-120b', '200', 'true', '2,025 ms', '8.74', 'all_deterministic_checks_passed'],
          ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '200', 'false', '950 ms', '3.69', 'missing status/ok/valid_json'],
          ['@cf/qwen/qwen2.5-coder-32b-instruct', '200', 'false', '612 ms', '3.88', 'missing status/ok/valid_json'],
          ['@cf/zai-org/glm-4.7-flash', '200', 'false', '1,614 ms', '3.63', 'failed valid_json check'],
        ],
      },
    },
    measuredOutcomes: {
      heading: 'Measured outcomes',
      summary: 'Verified security refusals, zero-500 degradation tests, and honest negative availability results.',
      paragraphs: [
        'The privacy test suite proves private, unlisted, non-image, and quarantined SVG assets are blocked on transform routes regardless of bearer tokens. Signed private origin responses enforce `private, no-store`, while public origin assets return `public, max-age=31536000, immutable` with `x-content-type-options: nosniff`.',
        'In Operation Vega’s routing receipt, offline `ollama` and `llama.cpp` endpoints caused the `local-only` policy to return `UNAVAILABLE` deterministically with zero silent cloud fallback, and `opencode-cli-v2.2.5` errors were preserved verbatim.',
      ],
    },
    limitations: {
      heading: 'Limitations',
      summary: 'Honest boundaries on the Workers AI directive, unbound bucket, undeployed workers, and unmeasured production SLAs.',
      paragraphs: [
        'Directive `D-20261223-c23c49` (2026-12-23) records moving public sites (except `frankx.ai` on Vercel) to Cloudflare Workers and stopping use of Cloudflare Workers AI models. It does not record a narrower credit-cutoff cause. The `creator-command-media` bucket (107 objects) remains unbound in v1, so only 673 of 780 inventoried objects sit inside bound v1 buckets; actual adoption counts require an execution receipt.',
        'All `starlight-dam` privacy and transform receipts come from deterministic shim-based unit tests, not multi-region production load testing. The separate agent Worker README explicitly describes an undeployed implementation, so no production SLA or throughput claim is made here.',
      ],
    },
  },
  evidenceRefs: [
    {
      id: 'EV-0301',
      claim: '780 legacy R2 objects inventoried across 4 buckets (3 buckets / 673 objects bound in v1; creator-command-media / 107 objects unbound).',
      sourceRef: 'starlight-dam/ARCHITECTURE.md (verified live 2026-11-28)',
      verifiedDate: '2026-11-28',
      status: 'verified',
    },
    {
      id: 'EV-0302',
      claim: 'Transform route visibility check regression locked: private/unlisted return 403; signed origin returns private, no-store.',
      sourceRef: 'starlight-dam/tests/privacy.test.mjs',
      verifiedDate: '2026-12-26',
      status: 'verified',
    },
    {
      id: 'EV-0303',
      claim: 'Operation Vega $0.00 probe: gpt-oss-120b accepted (2025ms), 3 peer free models returned HTTP 200 but failed JSON checks.',
      sourceRef: 'starlight-kernel/docs/vega/ROUTING-COMPARISON-RECEIPT.md (2026-12-05)',
      verifiedDate: '2026-12-05',
      status: 'verified',
    },
  ],
  spec: {
    id: 'arch-03-cloudflare-dam',
    version: '1.0.0',
    title: 'starlight-dam edge gateway, visibility guard, and fallback path',
    maturity: 'prototype',
    viewBox: { width: 1120, height: 390 },
    boundaries: [
      { id: 'b-edge', label: 'Cloudflare Worker boundary (no 500s on optional bindings)', kind: 'provider', x: 24, y: 26, width: 816, height: 336 },
      { id: 'b-store', label: 'Bound v1 R2 buckets (673 of 780)', kind: 'tenant', x: 866, y: 26, width: 230, height: 336 },
    ],
    nodes: [
      { id: 'client', label: 'Caller / MCP client', role: 'Anonymous or bearer request', runtime: 'GET /t/* · POST /mcp', kind: 'actor', x: 120, y: 118 },
      { id: 'auth', label: 'Visibility guard', role: 'Checks public status before cache', runtime: '403 on private/unlisted', kind: 'gate', brandMarkId: 'cloudflare', x: 412, y: 118 },
      { id: 'd1', label: 'D1 + FTS5 index', role: 'SHA-256 metadata & search fallback', runtime: 'DB binding', kind: 'storage', stateOwner: 'Metadata SSOT', brandMarkId: 'cloudflare', x: 412, y: 288 },
      { id: 'transform', label: 'Transform engine', role: 'cdn-cgi / images / stored fallback', runtime: 'degraded: true flag', kind: 'edge', brandMarkId: 'cloudflare', x: 704, y: 118 },
      { id: 'vec', label: 'Vectorize + Queue', role: 'Optional enrichment & semantic search', runtime: 'dam-events', kind: 'edge', brandMarkId: 'cloudflare', x: 704, y: 288 },
      { id: 'r2pub', label: 'starlight-media-public', role: 'Public immutable bytes (48 objects)', runtime: 'R2 public', kind: 'storage', stateOwner: 'media.starlight...', x: 981, y: 118 },
      { id: 'r2priv', label: 'starlight-media-private', role: 'HMAC signed, no-store (600 objects)', runtime: 'R2 private', kind: 'storage', stateOwner: 'Signed origin', x: 981, y: 288 },
    ],
    edges: [
      { id: 'e-c1', from: 'client', to: 'auth', op: 'GET /t/:id', payloadClass: 'request', authority: 'untrusted', semantics: 'observed' },
      { id: 'e-c2', from: 'auth', to: 'd1', op: 'check vis', payloadClass: 'sql', authority: 'read', semantics: 'observed' },
      { id: 'e-c3', from: 'auth', to: 'transform', op: 'public only', payloadClass: 'image', authority: 'allowed', semantics: 'observed' },
      { id: 'e-c4', from: 'transform', to: 'r2pub', op: 'immutable', payloadClass: 'bytes', authority: 'public', semantics: 'observed' },
      { id: 'e-c5', from: 'd1', to: 'vec', op: 'async enrich', payloadClass: 'event', authority: 'optional', semantics: 'async' },
      { id: 'e-c6', from: 'auth', to: 'r2priv', op: 'signed /o/:id', payloadClass: 'hmac', authority: 'no-store', semantics: 'blocked', curveOffset: -10 },
    ],
    scenarios: [
      {
        id: 'private-blocked',
        label: 'Private asset transform refused (403)',
        kind: 'fault',
        summary: 'Regression locked by privacy.test.mjs: even a bearer-authenticated caller cannot transform a private or unlisted asset onto a public-cached route.',
        measurementIds: ['m-priv', 'm-buckets'],
        events: [
          { seq: 1, label: 'Authenticated GET /t/w_400/:id', nodeId: 'client', edgeId: 'e-c1', outcome: 'info', detail: 'Bearer token holder requests thumbnail transform on a private asset.' },
          { seq: 2, label: 'D1 reports visibility: private', nodeId: 'd1', edgeId: 'e-c2', outcome: 'info', detail: 'Authoritative metadata confirms the asset is not marked public.' },
          { seq: 3, label: 'Visibility guard refuses (403)', nodeId: 'auth', edgeId: 'e-c6', outcome: 'blocked', detail: 'HTTP 403 FORBIDDEN returned. Transform path never touches immutable public cache headers.' },
          { seq: 4, label: 'Signed origin delivery enforces no-store', nodeId: 'r2priv', outcome: 'pass', detail: 'Authorized /o/:id access requires HMAC signature and responds with cache-control: private, no-store.' },
        ],
      },
      {
        id: 'public-fallback',
        label: 'Public asset + graceful binding fallback',
        kind: 'recovery',
        summary: 'When optional IMAGES, ASSETS_VEC, or ASSET_QUEUE bindings are absent, public requests still succeed with explicit degradation flags instead of HTTP 500s.',
        measurementIds: ['m-degrade', 'm-vega'],
        events: [
          { seq: 1, label: 'Public request validated', nodeId: 'auth', edgeId: 'e-c3', outcome: 'pass', detail: 'D1 confirms visibility: public and status != quarantined.' },
          { seq: 2, label: 'Transform degrades cleanly to stored', nodeId: 'transform', edgeId: 'e-c4', outcome: 'retry', detail: 'IMAGES binding absent -> resolves origin URL with degraded: true instead of crashing with 500.' },
          { seq: 3, label: 'Optional Queue/Vectorize falls back to FTS5', nodeId: 'vec', edgeId: 'e-c5', outcome: 'info', detail: 'Search serves FTS5 results; ingest marks enrichment: "pending" synchronously.' },
        ],
      },
    ],
    measurements: [
      { id: 'm-buckets', label: 'Legacy R2 objects inventoried', value: '780 objects', unit: 'objects', sourceRef: 'starlight-dam/ARCHITECTURE.md', checkerRevision: '2026-11-28', limits: '3 buckets (673 objects) bound in v1; creator-command-media (107) unbound. Adoption requires an execution receipt.' },
      { id: 'm-priv', label: 'Private transform leak test', value: '403 blocked', unit: 'HTTP status', sourceRef: 'starlight-dam/tests/privacy.test.mjs', checkerRevision: '2026-12-26', limits: 'Shim-based unit test; not live pen-test.' },
      { id: 'm-degrade', label: 'Optional binding absence', value: 'degraded: true', unit: 'fallback', sourceRef: 'starlight-dam/ARCHITECTURE.md', checkerRevision: '2026-12-26', limits: 'Zero 500s contract verified via unit tests.' },
      { id: 'm-vega', label: 'Vega free-tier probe', value: '$0.00 / 1 of 4 pass', numerator: 1, denominator: 4, unit: 'models', sourceRef: 'docs/vega/ROUTING-COMPARISON-RECEIPT.md', checkerRevision: '2026-12-05', limits: 'Single JSON bugfix probe on free neurons.' },
    ],
    provenance: {
      sourceSha: '2026-12-26',
      verifiedDate: '2026-12-26',
      approvedMarks: ['cloudflare', 'starlight'],
      reviewStatus: 'pending-cross-vendor-pr-gate',
      exportVersion: '1.0.0',
    },
  },
  relatedLinks: [
    { href: '/ai-architecture/case-studies/agentic-engineering-harness', label: 'Previous: 02 — Agentic engineering harness', description: 'Minimal context routing and isolated worktree orchestration.' },
    { href: '/ai-architecture/case-studies/enterprise-ai-adoption-workshop-to-production', label: 'Next: 04 — Enterprise AI adoption (synthetic pattern)', description: 'Deterministic ERP cutover gates for a synthetic European solar EPC.' },
    { href: 'https://starlightintelligence.ai/research/enterprise-agent-reliability', label: 'Starlight Intelligence Research', description: 'Institutional benchmark and durable execution roadmap.', external: true },
  ],
  colophon: {
    editorialIdentity: 'FrankX × Starlight Intelligence',
    architect: 'Frank Riemer',
    authoringContext: 'Built from starlight-dam ARCHITECTURE.md, privacy.test.mjs, and Operation Vega routing receipt.',
    sourceCommit: '076fc3fc971b07d24047f77d07b098bf892c88a9 (FrankX base)',
    independentChecker: 'Cross-vendor Codex gpt-6.3-astra audit required before ready-for-review.',
    verifiedDate: '2026-12-26',
    evidenceNote: 'Prototype unit-test and free-tier probe evidence. Workers AI model usage stopped per directive D-20261223-c23c49.',
  },
  hasDownloadableSpec: true,
  keywords: ['Cloudflare Workers', 'R2', 'D1', 'FTS5', 'Vectorize', 'Durable Objects', 'edge AI privacy', 'cost governance'],
}
