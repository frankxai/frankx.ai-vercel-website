'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Check,
  Copy,
  Database,
  GitBranch,
  Layers,
  ShieldCheck,
  Sparkles,
  Terminal,
  ArrowRight,
} from 'lucide-react'

type NodeId = 'surface' | 'runtime' | 'memory' | 'gate'

interface TopologyNode {
  id: NodeId
  label: string
  tech: string
  role: string
  failureMode: string
  recovery: string
  boundary: string
}

interface TopologySpec {
  id: string
  name: string
  tag: string
  summary: string
  whenToPick: string
  starterJson: string
  nodes: Record<NodeId, TopologyNode>
  freeRoute: { label: string; href: string }
  kitRoute: { label: string; href: string }
}

const NODE_ORDER: NodeId[] = ['surface', 'runtime', 'memory', 'gate']

const TOPOLOGIES: TopologySpec[] = [
  {
    id: 'solo',
    name: 'Solo builder stack',
    tag: 'Fastest start',
    summary:
      'One Next.js application paired with a typed tool contract and local Markdown vault files you can read and version in Git.',
    whenToPick:
      'Start here for a personal workspace, documentation hub, or early paid utility before adding multi-worker coordination.',
    freeRoute: { label: 'Browse free templates', href: '/templates' },
    kitRoute: { label: 'Preview starter kits', href: '/shop/templates' },
    starterJson: `{
  "mcpServers": {
    "filesystem": { "command": "npx", "args": ["-y", "@modelcontextprotocol/server-filesystem", "./vault"] },
    "github": { "command": "npx", "args": ["-y", "@modelcontextprotocol/server-github"] }
  }
}`,
    nodes: {
      surface: {
        id: 'surface',
        label: 'App surface',
        tech: 'Next.js App Router + React',
        role: 'Server-rendered pages paint visible HTML immediately and call route handlers only on user action.',
        failureMode: 'Client-only animation wrappers hide initial content behind opacity: 0 on SSR.',
        recovery: 'Keep hero and catalog markup visible on first byte and layer interactive charts progressively.',
        boundary: 'Public read access only; forms write nothing without explicit validation.',
      },
      runtime: {
        id: 'runtime',
        label: 'Single specialist',
        tech: '1 model router + scoped tools',
        role: 'Executes bounded reads, diff checks, and file generation with clear input and output schemas.',
        failureMode: 'Unbounded tool loops retry the same failing shell command until budget runs out.',
        recovery: 'Cap tool iterations per task and escalate after the second failed attempt.',
        boundary: 'Runs in an isolated branch or worktree with no direct production push access.',
      },
      memory: {
        id: 'memory',
        label: 'Git vault',
        tech: 'Markdown ledgers + JSON schemas',
        role: 'Stores architecture decisions, tested claims, and style rules next to source code.',
        failureMode: 'Chat-only context vanishes between sessions and causes repeated contradictory edits.',
        recovery: 'Commit dated session notes and schemas directly beside code changes.',
        boundary: 'Zero secrets, API keys, or personal data in tracked files.',
      },
      gate: {
        id: 'gate',
        label: 'Release check',
        tech: 'Contract tests + pull request diff',
        role: 'Verifies broken links, editorial rules, and build output before merging to main.',
        failureMode: 'Self-approved commits bypass independent verification and ship broken links.',
        recovery: 'Require one independent check pass on the exact commit SHA prior to merge.',
        boundary: 'Human approval required for billing, auth, dependencies, and DNS.',
      },
    },
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare edge crew mesh',
    tag: 'Low-latency HTTP',
    summary:
      'Dedicated specialist crews running inside Cloudflare Durable Objects with SQLite state, R2 artifacts, and Vectorize retrieval.',
    whenToPick:
      'Use this pattern when parallel research, visual page captures, or PR review workloads would stall a local laptop.',
    freeRoute: { label: 'Read pattern library', href: '/ai-architect-academy/patterns' },
    kitRoute: { label: 'Inspect AI kit specs', href: '/shop/templates' },
    starterJson: `{
  "mcpServers": {
    "starlight-swarm": {
      "url": "https://your-worker.workers.dev/mcp",
      "headers": { "Authorization": "Bearer \${SWARM_TOKEN}" }
    },
    "starlight-research": {
      "url": "https://your-research-worker.workers.dev/mcp",
      "headers": { "Authorization": "Bearer \${RESEARCH_TOKEN}" }
    }
  }
}`,
    nodes: {
      surface: {
        id: 'surface',
        label: 'Streamable MCP',
        tech: 'Workers + RFC 9728 metadata',
        role: 'Exposes OAuth discovery, typed tool annotations, and structured JSON payloads over HTTP.',
        failureMode: 'Unauthenticated endpoints allow anonymous compute triggers and quota exhaustion.',
        recovery: 'Fail closed with HTTP 401 and WWW-Authenticate resource metadata on protected paths.',
        boundary: 'Bearer tokens stay in encrypted secret bindings and never enter source control.',
      },
      runtime: {
        id: 'runtime',
        label: 'Crew Durable Objects',
        tech: 'Stateful DO actors + AI Gateway',
        role: 'Routes fast extraction to flash tiers and complex synthesis to stronger reasoning models.',
        failureMode: 'Upstream 429 rate limits stall parallel crew tasks without backoff or circuit breaking.',
        recovery: 'Enforce per-crew daily USD caps, retry jitter, and an emergency hibernate switch.',
        boundary: 'Workers AI spend caps fail closed before executing an unbudgeted batch.',
      },
      memory: {
        id: 'memory',
        label: 'R2 & Vectorize',
        tech: '768d BGE embeddings + object store',
        role: 'Persists screenshot evidence, research briefs, and semantic chunks outside request lifetimes.',
        failureMode: 'Partial uploads leave unverified manifests claiming an object exists when reads fail.',
        recovery: 'Read back uploaded R2 objects and verify exact UTF-8 byte parity before recording PASS.',
        boundary: 'No customer PII or raw private documents enter shared public indexes.',
      },
      gate: {
        id: 'gate',
        label: 'Cross-provider check',
        tech: 'Maker != Checker model family',
        role: 'Routes generated diffs through a different model provider before posting a verdict.',
        failureMode: 'Same-model self-critique misses hallucinations and rubber-stamps weak copy.',
        recovery: 'Require an independent checker pass plus explicit disposition on every finding.',
        boundary: 'Infrastructure, billing, and deploy-workflow edits hold for human review.',
      },
    },
  },
  {
    id: 'foundry',
    name: 'Hybrid web and Android foundry',
    tag: 'Apps & games',
    summary:
      'Separates the public Next.js store from edge agent orchestration and scale-to-zero GCP Cloud Build for Android APK/AAB artifacts.',
    whenToPick:
      'Use when building browser-playable PWAs, interactive galleries, or Android apps that exceed local laptop RAM.',
    freeRoute: { label: 'Explore visual gallery', href: '/gallery' },
    kitRoute: { label: 'View commercial kits', href: '/shop/templates' },
    starterJson: `{
  "substitutions": {
    "_UPLOAD_PLAY_INTERNAL": "false",
    "_BUILD_VARIANT": "release"
  },
  "options": {
    "machineType": "E2_HIGHCPU_8"
  }
}`,
    nodes: {
      surface: {
        id: 'surface',
        label: 'Web store & gallery',
        tech: 'Next.js + Capacitor PWA',
        role: 'Delivers crisp visuals, interactive audio/canvas previews, and direct downloads in browser.',
        failureMode: 'Heavy WebGL scenes or blocking hydration freezes mobile viewports under 390px.',
        recovery: 'Render semantic HTML immediately and lazy-mount optional 3D layers cleanly.',
        boundary: 'Reduced-motion preferences pause decorative motion without hiding controls.',
      },
      runtime: {
        id: 'runtime',
        label: 'Cloud Build runner',
        tech: 'GCP scale-to-zero Gradle',
        role: 'Offloads 8 GB+ Android compilation bursts to ephemeral cloud machines billed per minute.',
        failureMode: 'Running multiple Gradle and Next builds locally swaps laptop RAM and stalls IDE tools.',
        recovery: 'Dispatch native mobile builds remotely while keeping the laptop on lightweight checks.',
        boundary: 'Play Console internal upload defaults to disabled until signed off manually.',
      },
      memory: {
        id: 'memory',
        label: 'Asset & build registry',
        tech: 'SHA-256 receipts + manifests',
        role: 'Links every exported bundle, print asset, and preview PNG to a verifiable commit SHA.',
        failureMode: 'Stale ZIP downloads or mismatched screenshots slip into release directories.',
        recovery: 'Verify archive member checksums against a signed manifest on every build.',
        boundary: 'Keystores and Play service-account JSON never touch repository storage.',
      },
      gate: {
        id: 'gate',
        label: 'Device & billing gate',
        tech: 'Play Billing v7 / Polar MoR',
        role: 'Enforces real device visual QA and fail-closed checkout configuration before enabling sales.',
        failureMode: 'Unconfigured webhook or test product IDs break customer fulfillment after launch.',
        recovery: 'Return explicit 503 checkout_unconfigured until all live product keys pass rehearsal.',
        boundary: 'Frank signs off pricing, store uploads, and live payment activation.',
      },
    },
  },
  {
    id: 'sovereign',
    name: 'Sovereign local and review gate',
    tag: 'Zero lock-in',
    summary:
      'Forkable multi-harness workspace combining Claude Code, Codex, OpenCode, and local tooling behind one ownership ledger.',
    whenToPick:
      'Pick this structure when multiple AI coding agents work concurrently on the same codebase without overwriting each other.',
    freeRoute: { label: 'Explore system blueprints', href: '/blueprints' },
    kitRoute: { label: 'Open FrankX shop', href: '/shop' },
    starterJson: `{
  "branch": "agent/<harness>/<scope>",
  "gate": "node tools/pr-gate.mjs verify --repo owner/repo --pr <number>",
  "rule": "authorHarness !== checkerHarness && authorProvider !== checkerProvider"
}`,
    nodes: {
      surface: {
        id: 'surface',
        label: 'Multi-harness entry',
        tech: 'AGENTS.md + CLAUDE.md contracts',
        role: 'Gives every local or cloud coding harness identical brand, security, and verification rules.',
        failureMode: 'Each assistant invents conflicting conventions and overwrites another agent branch.',
        recovery: 'Pin one shared root contract and isolate every write task to a dedicated worktree.',
        boundary: 'File claims lock exact paths prior to commit via pre-commit hooks.',
      },
      runtime: {
        id: 'runtime',
        label: 'Parallel worktrees',
        tech: 'Isolated Git worktree per PR',
        role: 'Lets specialist agents fix UI, run tests, and write docs concurrently on clean branches.',
        failureMode: 'Two harnesses editing the primary checkout leave half-finished unstaged files.',
        recovery: 'One harness owns each worktree branch; merge cleanly via atomic commit matching.',
        boundary: 'Never push directly to main or mutate another harness branch without approval.',
      },
      memory: {
        id: 'memory',
        label: 'Operations ledger',
        tech: 'Session logs + handover index',
        role: 'Records exact PR SHAs, verified counts, rejected alternatives, and next pickup steps.',
        failureMode: 'Downstream sessions repeat already-fixed work or assume unverified drafts passed.',
        recovery: 'Audit open PRs at exact head SHA before picking up or merging any handover.',
        boundary: 'Keep private operator notes separated from public repository trees.',
      },
      gate: {
        id: 'gate',
        label: 'Maker != Checker CLI',
        tech: 'pr-gate.mjs exact-SHA signoff',
        role: 'Binds cross-harness pass/block verdicts to the exact commit SHA under review.',
        failureMode: 'An approval on an older commit silently authorizes unreviewed follow-up pushes.',
        recovery: 'Invalidate prior sign-offs whenever HEAD changes and require fresh verification.',
        boundary: 'Critical paths (auth, billing, workflows, lockfiles) hold for human approval.',
      },
    },
  },
]

const NODE_ICONS: Record<NodeId, typeof Layers> = {
  surface: Layers,
  runtime: Terminal,
  memory: Database,
  gate: ShieldCheck,
}

export function SwarmTopologyExplorer() {
  const [topologyId, setTopologyId] = useState<string>('cloudflare')
  const [activeNode, setActiveNode] = useState<NodeId>('runtime')
  const [copied, setCopied] = useState(false)

  const topology = TOPOLOGIES.find((t) => t.id === topologyId) ?? TOPOLOGIES[0]
  const nodeDetail = topology.nodes[activeNode]

  const handleCopyStarter = async () => {
    try {
      await navigator.clipboard.writeText(topology.starterJson)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section
      aria-labelledby="topology-explorer-heading"
      className="py-16 border-t border-white/5"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3.5 py-1 text-xs font-medium text-cyan-300">
              <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
              Interactive system map
            </span>
            <h2
              id="topology-explorer-heading"
              className="text-2xl font-bold text-white sm:text-3xl"
            >
              Inspect how agent systems connect before you build
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
              Pick a deployment shape below and select any stage in the flow to inspect its role,
              failure recovery, and human approval boundary.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={topology.freeRoute.href}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              {topology.freeRoute.label}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href={topology.kitRoute.href}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              {topology.kitRoute.label}
            </Link>
          </div>
        </div>

        {/* Architecture shape tabs */}
        <div
          role="tablist"
          aria-label="Production architecture topologies"
          className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          onKeyDown={(event) => {
            const navKeys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End']
            if (!navKeys.includes(event.key)) return
            event.preventDefault()
            const tabs = Array.from(
              event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
            )
            if (tabs.length === 0) return
            const current = tabs.indexOf(document.activeElement as HTMLButtonElement)
            let next = current < 0 ? 0 : current
            if (event.key === 'Home') next = 0
            else if (event.key === 'End') next = tabs.length - 1
            else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (current + 1) % tabs.length
            else next = (current - 1 + tabs.length) % tabs.length
            const target = tabs[next]
            if (target) {
              target.focus()
              target.click()
            }
          }}
        >
          {TOPOLOGIES.map((item) => {
            const selected = item.id === topology.id
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`topo-tab-${item.id}`}
                aria-controls={`topo-panel-${item.id}`}
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => {
                  setTopologyId(item.id)
                  setCopied(false)
                }}
                className={`flex flex-col rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  selected
                    ? 'border-cyan-400/50 bg-cyan-500/10 text-white'
                    : 'border-white/10 bg-white/[0.02] text-slate-300 hover:border-white/25 hover:bg-white/[0.04]'
                }`}
              >
                <span className="text-[11px] font-medium text-cyan-300">{item.tag}</span>
                <span className="mt-1 text-sm font-semibold text-white">{item.name}</span>
                <span className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
                  {item.summary}
                </span>
              </button>
            )
          })}
        </div>

        {/* Visual diagram + Inspector panel */}
        <div
          role="tabpanel"
          id={`topo-panel-${topology.id}`}
          aria-labelledby={`topo-tab-${topology.id}`}
          className="rounded-2xl border border-white/10 bg-[#0d1117] p-5 sm:p-6"
        >
          <div className="mb-5 flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">{topology.name}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">{topology.whenToPick}</p>
            </div>
            <button
              type="button"
              onClick={handleCopyStarter}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  <span>Copied starter config</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
                  <span>Copy starter config</span>
                </>
              )}
            </button>
          </div>

          {/* Interactive flow nodes + connecting visual lines */}
          <div className="mb-6">
            <svg
              viewBox="0 0 720 44"
              className="mb-3 hidden w-full md:block"
              aria-hidden="true"
            >
              <line x1="90" y1="22" x2="270" y2="22" stroke="rgba(34,211,238,0.35)" strokeWidth="2" strokeDasharray="5 5" />
              <line x1="270" y1="22" x2="450" y2="22" stroke="rgba(16,185,129,0.35)" strokeWidth="2" strokeDasharray="5 5" />
              <line x1="450" y1="22" x2="630" y2="22" stroke="rgba(167,139,250,0.35)" strokeWidth="2" strokeDasharray="5 5" />
              {[90, 270, 450, 630].map((cx, idx) => (
                <g key={cx}>
                  <circle
                    cx={cx}
                    cy={22}
                    r={7}
                    fill={NODE_ORDER[idx] === activeNode ? '#22d3ee' : '#1e293b'}
                    stroke="#38bdf8"
                    strokeWidth="2"
                  />
                </g>
              ))}
            </svg>

            <div className="grid gap-3 md:grid-cols-4">
              {NODE_ORDER.map((id, idx) => {
                const node = topology.nodes[id]
                const Icon = NODE_ICONS[id]
                const isSelected = activeNode === id
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveNode(id)}
                    aria-pressed={isSelected}
                    className={`group flex flex-col rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                      isSelected
                        ? 'border-cyan-400/60 bg-cyan-500/10'
                        : 'border-white/10 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-slate-400">
                        0{idx + 1} · {node.label}
                      </span>
                      <Icon
                        className={`h-4 w-4 ${isSelected ? 'text-cyan-300' : 'text-slate-400'}`}
                        aria-hidden="true"
                      />
                    </div>
                    <span className="text-sm font-semibold text-white">{node.tech}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Selected stage breakdown + copyable starter snippet */}
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="min-w-0 rounded-xl border border-white/10 bg-black/30 p-5">
              <div className="mb-3 flex items-center gap-2 text-xs font-medium text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Stage detail · {nodeDetail.label}</span>
              </div>
              <h4 className="text-base font-semibold text-white">{nodeDetail.tech}</h4>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{nodeDetail.role}</p>

              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-amber-500/20 bg-amber-500/[0.05] p-3">
                  <dt className="text-xs font-semibold text-amber-300">Common failure</dt>
                  <dd className="mt-1 text-xs leading-relaxed text-slate-300">
                    {nodeDetail.failureMode}
                  </dd>
                </div>
                <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/[0.05] p-3">
                  <dt className="text-xs font-semibold text-emerald-300">Recovery design</dt>
                  <dd className="mt-1 text-xs leading-relaxed text-slate-300">
                    {nodeDetail.recovery}
                  </dd>
                </div>
              </dl>

              <div className="mt-3 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs text-slate-300">
                <span className="font-semibold text-white">Control boundary: </span>
                {nodeDetail.boundary}
              </div>
            </div>

            <div className="min-w-0 flex flex-col rounded-xl border border-white/10 bg-black/50 p-4">
              <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
                <span className="font-mono">Starter config snippet</span>
                <span>Env-var placeholders only</span>
              </div>
              <pre className="flex-1 overflow-x-auto rounded-lg bg-[#090d13] p-3 font-mono text-xs leading-relaxed text-slate-200">
                <code>{topology.starterJson}</code>
              </pre>
            </div>
          </div>
          <span className="sr-only" aria-live="polite">
            {copied ? 'Starter configuration copied to clipboard' : ''}
          </span>
        </div>
      </div>
    </section>
  )
}
