/**
 * Reusable Living Architecture embedding engine for FrankX guides, role hubs, and MDX articles.
 * Mirrors starlight.living_architecture.v1 semantics with deterministic SSR SVG output.
 */

export type FrankXArchitectureId =
  | 'forward-deployed-engineering'
  | 'ai-native-company'
  | 'personal-ai-os'

export type ArchitectureNodeFamily =
  | 'human'
  | 'agent'
  | 'harness'
  | 'model-provider'
  | 'mcp-tool'
  | 'memory-retrieval'
  | 'database-storage'
  | 'compute-runtime'
  | 'security-gate'
  | 'eval-observability'

export interface ArchitectureLaneSpec {
  id: string
  order: number
  title: string
  trustZone: 'human-edge' | 'harness-control' | 'model-inference' | 'memory-data' | 'external-boundary'
}

export interface ArchitectureNodeSpec {
  id: string
  laneId: string
  row: number
  family: ArchitectureNodeFamily
  label: string
  provider: string
  protocol: string
  purpose: string
  authBoundary: string
  failureFallback: string
  humanGate: boolean
}

export interface ArchitectureEdgeSpec {
  id: string
  from: string
  to: string
  label: string
  transport: string
  trustCrossing: boolean
}

export interface LivingArchitectureEmbedSpec {
  schemaVersion: 'starlight.living_architecture.v1'
  id: FrankXArchitectureId
  title: string
  summary: string
  executiveTakeaway: string
  principalDetails: string
  targetP95LatencyMs: number
  estimatedRunCostUsd: string
  lanes: ArchitectureLaneSpec[]
  nodes: ArchitectureNodeSpec[]
  edges: ArchitectureEdgeSpec[]
  securityBoundaryRule: string
  humanApprovalRule: string
}

export const FAMILY_BADGE: Record<ArchitectureNodeFamily, string> = {
  human: 'HM',
  agent: 'AG',
  harness: 'HR',
  'model-provider': 'MD',
  'mcp-tool': 'MC',
  'memory-retrieval': 'MM',
  'database-storage': 'DB',
  'compute-runtime': 'RT',
  'security-gate': 'SG',
  'eval-observability': 'EV',
}

export interface CompiledSvgArchitecture {
  width: number
  height: number
  lanes: Array<ArchitectureLaneSpec & { x: number; y: number; width: number; height: number }>
  nodes: Array<ArchitectureNodeSpec & { x: number; y: number; width: number; height: number; cx: number; cy: number }>
  edges: Array<ArchitectureEdgeSpec & { path: string; labelX: number; labelY: number }>
}

export function compileEmbedSvgLayout(spec: LivingArchitectureEmbedSpec): CompiledSvgArchitecture {
  const orderedLanes = [...spec.lanes].sort((a, b) => a.order - b.order)
  const padX = 20
  const padY = 20
  const laneWidth = 224
  const laneGap = 24
  const headerH = 48
  const nodeWidth = 194
  const nodeHeight = 76
  const rowGap = 24

  const maxRow = Math.max(0, ...spec.nodes.map((n) => n.row))
  const laneHeight = headerH + (maxRow + 1) * nodeHeight + Math.max(0, maxRow) * rowGap + 24
  const width = padX * 2 + orderedLanes.length * laneWidth + Math.max(0, orderedLanes.length - 1) * laneGap
  const height = padY * 2 + laneHeight

  const laneCol = new Map<string, number>()
  const lanes = orderedLanes.map((lane, idx) => {
    laneCol.set(lane.id, idx)
    return {
      ...lane,
      x: padX + idx * (laneWidth + laneGap),
      y: padY,
      width: laneWidth,
      height: laneHeight,
    }
  })

  const nodeById = new Map<string, ArchitectureNodeSpec & { x: number; y: number; width: number; height: number; cx: number; cy: number }>()
  const nodes = spec.nodes.map((node) => {
    const col = laneCol.get(node.laneId) ?? 0
    const x = padX + col * (laneWidth + laneGap) + (laneWidth - nodeWidth) / 2
    const y = padY + headerH + node.row * (nodeHeight + rowGap)
    const entry = {
      ...node,
      x,
      y,
      width: nodeWidth,
      height: nodeHeight,
      cx: x + nodeWidth / 2,
      cy: y + nodeHeight / 2,
    }
    nodeById.set(node.id, entry)
    return entry
  })

  const edges = spec.edges
    .map((edge, idx) => {
      const from = nodeById.get(edge.from)
      const to = nodeById.get(edge.to)
      if (!from || !to) return null
      if (Math.abs(from.x - to.x) < 1) {
        const down = to.y >= from.y
        const startY = down ? from.y + from.height : from.y
        const endY = down ? to.y : to.y + to.height
        return {
          ...edge,
          path: `M ${from.cx} ${startY} L ${to.cx} ${endY}`,
          labelX: from.cx + 8,
          labelY: (startY + endY) / 2,
        }
      }
      const leftToRight = to.x > from.x
      const startX = leftToRight ? from.x + from.width : from.x
      const endX = leftToRight ? to.x : to.x + to.width
      const midX = (startX + endX) / 2 + ((idx % 3) - 1) * 5
      return {
        ...edge,
        path: `M ${startX} ${from.cy} L ${midX} ${from.cy} L ${midX} ${to.cy} L ${endX} ${to.cy}`,
        labelX: midX,
        labelY: (from.cy + to.cy) / 2 - 6,
      }
    })
    .filter((x): x is ArchitectureEdgeSpec & { path: string; labelX: number; labelY: number } => x !== null)

  return { width, height, lanes, nodes, edges }
}

export function exportEmbedMermaid(spec: LivingArchitectureEmbedSpec): string {
  const safeId = (id: string) => id.replace(/[^a-zA-Z0-9_]/g, '_')
  const lines = ['flowchart LR']
  for (const lane of [...spec.lanes].sort((a, b) => a.order - b.order)) {
    lines.push(`  subgraph ${safeId(lane.id)}["${lane.title}"]`)
    for (const n of spec.nodes.filter((item) => item.laneId === lane.id)) {
      lines.push(`    ${safeId(n.id)}["${n.label}\\n${n.provider}${n.humanGate ? ' [HUMAN GATE]' : ''}"]`)
    }
    lines.push('  end')
  }
  for (const e of spec.edges) {
    lines.push(`  ${safeId(e.from)} ${e.trustCrossing ? '-.->' : '-->'}|"${e.label}"| ${safeId(e.to)}`)
  }
  return lines.join('\n')
}

export const FRANKX_LIVING_ARCHITECTURES: Record<FrankXArchitectureId, LivingArchitectureEmbedSpec> = {
  'forward-deployed-engineering': {
    schemaVersion: 'starlight.living_architecture.v1',
    id: 'forward-deployed-engineering',
    title: 'Forward-Deployed AI Engineering System',
    summary: '5-day isolated customer delivery loop from failure spec to verified portable handover.',
    executiveTakeaway:
      'Ships production customer agents inside isolated tenant runtimes while proving reliability against 20-50 golden scenarios before cutover.',
    principalDetails:
      'Separates client secrets into customer-owned Workers/VPC sandboxes, wires typed MCP tools via Streamable HTTP, and blocks production promotion without golden eval receipts.',
    targetP95LatencyMs: 3200,
    estimatedRunCostUsd: 'Tenant-metered BYOK',
    lanes: [
      { id: 'scope', order: 0, title: '01 · Spec & Guardrails', trustZone: 'human-edge' },
      { id: 'build', order: 1, title: '02 · Customer Sandbox', trustZone: 'harness-control' },
      { id: 'eval', order: 2, title: '03 · Golden Evals', trustZone: 'model-inference' },
      { id: 'ship', order: 3, title: '04 · Portable Handover', trustZone: 'external-boundary' },
    ],
    nodes: [
      {
        id: 'fde-lead',
        laneId: 'scope',
        row: 0,
        family: 'human',
        label: 'FDE & Customer Owner',
        provider: 'Human Gate',
        protocol: 'ADR + SLA Contract',
        purpose: 'Defines allowed actions, hard dollar ceilings, and human approval triggers.',
        authBoundary: 'No customer PII leaves tenant environment',
        failureFallback: 'Escalate ambiguous permissions before implementation',
        humanGate: true,
      },
      {
        id: 'mcp-bridge',
        laneId: 'build',
        row: 0,
        family: 'mcp-tool',
        label: 'Scoped MCP Gateway',
        provider: 'Cloudflare Workers / Docker',
        protocol: 'Streamable HTTP MCP',
        purpose: 'Exposes strict read/write schemas validated with @frankxai/mcp-doctor.',
        authBoundary: 'Short-lived OIDC / scoped tenant keys',
        failureFallback: 'Circuit-break upstream tool calls on budget breach',
        humanGate: false,
      },
      {
        id: 'golden-harness',
        laneId: 'eval',
        row: 0,
        family: 'eval-observability',
        label: 'Golden Dataset Runner',
        provider: 'Deterministic CLI Suite',
        protocol: 'Node Test + Judge',
        purpose: 'Replays anonymized customer edge cases to measure accuracy, latency, and refusals.',
        authBoundary: 'Anonymized test fixtures only',
        failureFallback: 'Reject release cutover below pass threshold',
        humanGate: false,
      },
      {
        id: 'repo-handover',
        laneId: 'ship',
        row: 0,
        family: 'security-gate',
        label: 'Customer Repo & Runbook',
        provider: 'Signed Release Tag',
        protocol: 'Git + IaC',
        purpose: 'Delivers self-contained code, Terraform/Wrangler specs, and rollback checklist.',
        authBoundary: 'Keys rotated prior to handover signoff',
        failureFallback: 'Instant rollback to pinned baseline deployment',
        humanGate: true,
      },
    ],
    edges: [
      { id: 'e1', from: 'fde-lead', to: 'mcp-bridge', label: 'Scoped Policy', transport: 'JSON Schema', trustCrossing: true },
      { id: 'e2', from: 'mcp-bridge', to: 'golden-harness', label: 'Replay Suite', transport: 'CI Runner', trustCrossing: false },
      { id: 'e3', from: 'golden-harness', to: 'repo-handover', label: 'Signed Receipt', transport: 'Git Tag', trustCrossing: true },
    ],
    securityBoundaryRule: 'Client credentials and data remain inside tenant Workers/VPC custody.',
    humanApprovalRule: 'Live production cutover requires signed FDE + Customer Tech Lead approval.',
  },
  'ai-native-company': {
    schemaVersion: 'starlight.living_architecture.v1',
    id: 'ai-native-company',
    title: 'AI-Native Company Operating Plane',
    summary: 'Connecting open-source editorial authority to BYOK products, verifiable free kits, and human-gated rails.',
    executiveTakeaway:
      'Turns engineering guides and open skill packs into measurable waitlist and digital-product conversions without hidden compute drain.',
    principalDetails:
      'Combines static/SSR content authority, SHA-256 verified starter artifacts (`/api/gates`), source-tagged `DemandSignal` capture, and HMAC-verified Polar/Whop/Stripe webhooks.',
    targetP95LatencyMs: 420,
    estimatedRunCostUsd: '$0.00 / organic visit',
    lanes: [
      { id: 'media', order: 0, title: '01 · Authority Funnel', trustZone: 'human-edge' },
      { id: 'artifact', order: 1, title: '02 · Free Utility Gate', trustZone: 'harness-control' },
      { id: 'signal', order: 2, title: '03 · Demand Signal', trustZone: 'memory-data' },
      { id: 'payout', order: 3, title: '04 · Human Commerce', trustZone: 'external-boundary' },
    ],
    nodes: [
      {
        id: 'guides-hub',
        laneId: 'media',
        row: 0,
        family: 'harness',
        label: 'Role Hubs & Guides',
        provider: 'FrankX Next.js SSR',
        protocol: 'HTTPS / JSON-LD',
        purpose: 'Delivers primary-source technical guides and interactive blueprint embeds.',
        authBoundary: 'Public static content with zero fabricated claims',
        failureFallback: 'Markdown + static SVG accessible without JavaScript',
        humanGate: false,
      },
      {
        id: 'starter-gate',
        laneId: 'artifact',
        row: 0,
        family: 'mcp-tool',
        label: 'Starter Kit Catalog',
        provider: 'Agentic Income /api/gates',
        protocol: 'HTTP + SHA-256',
        purpose: 'Serves free standalone kit verified against published release allowlist.',
        authBoundary: 'Rejects withdrawn or draft products fail-closed',
        failureFallback: 'Direct Markdown download works offline',
        humanGate: false,
      },
      {
        id: 'waitlist-kv',
        laneId: 'signal',
        row: 0,
        family: 'database-storage',
        label: 'Attributed Signal Store',
        provider: 'Upstash KV / D1',
        protocol: 'POST /api/waitlist',
        purpose: 'Captures ?source= tag, role, and price band honestly.',
        authBoundary: 'Origin allowlist, rate cap, zero PII exposure',
        failureFallback: 'Honest error message on unreachable store',
        humanGate: false,
      },
      {
        id: 'commerce-rail',
        laneId: 'payout',
        row: 0,
        family: 'security-gate',
        label: 'Polar / Whop Settlement',
        provider: 'Signed Webhooks',
        protocol: 'HMAC-SHA256',
        purpose: 'Fulfills EUR 149-199 playbooks after cryptographic payment confirmation.',
        authBoundary: 'Doctrine 0 forbids agent price changes or spend',
        failureFallback: 'Manual operator dashboard reconciliation',
        humanGate: true,
      },
    ],
    edges: [
      { id: 'c1', from: 'guides-hub', to: 'starter-gate', label: 'Guided Handoff', transport: 'HTTPS Link', trustCrossing: false },
      { id: 'c2', from: 'starter-gate', to: 'waitlist-kv', label: 'Attributed Capture', transport: 'HTTPS POST', trustCrossing: true },
      { id: 'c3', from: 'waitlist-kv', to: 'commerce-rail', label: 'Human-Gated Offer', transport: 'Checkout', trustCrossing: true },
    ],
    securityBoundaryRule: 'Agents stage offers and manifests; humans hold pricing, DNS, and money keys.',
    humanApprovalRule: 'All SKU prices, payouts, and external partner messages require founder approval.',
  },
  'personal-ai-os': {
    schemaVersion: 'starlight.living_architecture.v1',
    id: 'personal-ai-os',
    title: 'Personal AI Operating System',
    summary: 'Cross-harness instruction spine + loopback memory + git worktree isolation.',
    executiveTakeaway:
      'Lets one builder run Claude Code, Codex, and Gemini against a single clean repository contract with automatic secret scanning.',
    principalDetails:
      'Projects unified skills across `~/.claude`, `~/.codex`, and `~/.gemini`, enforces file-level leases via `starlight-ops`, and backs context with local FTS5 memory.',
    targetP95LatencyMs: 1800,
    estimatedRunCostUsd: '$0.02 - $0.15 / session',
    lanes: [
      { id: 'user', order: 0, title: '01 · Operator', trustZone: 'human-edge' },
      { id: 'spine', order: 1, title: '02 · Unified Spine', trustZone: 'harness-control' },
      { id: 'memory', order: 2, title: '03 · Local Memory', trustZone: 'memory-data' },
      { id: 'git', order: 3, title: '04 · Verification Gate', trustZone: 'external-boundary' },
    ],
    nodes: [
      {
        id: 'builder',
        laneId: 'user',
        row: 0,
        family: 'human',
        label: 'Builder Workstation',
        provider: 'OS Session',
        protocol: 'CLI / Editor',
        purpose: 'Approves plans and owns provider API keys.',
        authBoundary: 'No ambient root writes outside assigned worktree',
        failureFallback: 'Work stays isolated on agent branch',
        humanGate: true,
      },
      {
        id: 'harness-spine',
        laneId: 'spine',
        row: 0,
        family: 'harness',
        label: 'Projected Multi-Harness',
        provider: 'Claude / Codex / Gemini',
        protocol: 'MCP + Skills',
        purpose: 'Consumes shared rules and skills from canonical spine.',
        authBoundary: 'Fail-closed on secret patterns during projection compile',
        failureFallback: 'Fallback to mechanical diff verification',
        humanGate: false,
      },
      {
        id: 'local-fts',
        laneId: 'memory',
        row: 0,
        family: 'memory-retrieval',
        label: 'Loopback Memory Store',
        provider: 'SQLite FTS5',
        protocol: 'MCP / 127.0.0.1',
        purpose: 'Recalls prior architecture notes tagged with dates and repos.',
        authBoundary: 'Advisory only — never overrides live Git files',
        failureFallback: 'Falls back to direct codebase search',
        humanGate: false,
      },
      {
        id: 'gitleaks-gate',
        laneId: 'git',
        row: 0,
        family: 'security-gate',
        label: 'Ops Lease + Secret Guard',
        provider: 'starlight-ops + gitleaks',
        protocol: 'Git Pre-Commit',
        purpose: 'Validates active worktree claim and blocks accidental secrets.',
        authBoundary: 'Abort commit on unclaimed files or token hits',
        failureFallback: 'Clear CLI remediation output',
        humanGate: true,
      },
    ],
    edges: [
      { id: 'p1', from: 'builder', to: 'harness-spine', label: 'Scoped Task', transport: 'CLI', trustCrossing: false },
      { id: 'p2', from: 'harness-spine', to: 'local-fts', label: 'Recall Decisions', transport: 'MCP', trustCrossing: true },
      { id: 'p3', from: 'harness-spine', to: 'gitleaks-gate', label: 'Verified Commit', transport: 'Git Hook', trustCrossing: true },
    ],
    securityBoundaryRule: 'Secrets never commit to Git and memory recall never supersedes live files.',
    humanApprovalRule: 'Owner merges reviewed PRs after independent checker verification.',
  },
}
