'use client'

import type { FounderRecommendation } from '@/lib/ai-architecture/founder-stack-data'

export function TopologyDiagram({ rec }: { rec: FounderRecommendation }) {
  const isGame = rec.archetype.id === 'game-studio'
  const isEval = rec.archetype.id === 'eval-lab'
  const isCredits = rec.phase.id !== 'phase-3-scale'

  const computeTitle = isGame
    ? 'OVH Anti-DDoS Game + Mac M4'
    : isEval
      ? 'Hetzner GEX44 / GEX130 vLLM'
      : isCredits
        ? 'OVHcloud / UpCloud / Scaleway'
        : 'Hetzner EX44 / AX52 Floor'

  const computeSub = isCredits
    ? `Year-1 Credits (EUR ${rec.phase.creditYearOneMonthlyEur}/mo cash)`
    : `Permanent Bare Metal (EUR ${rec.phase.hetznerPermanentMonthlyEur}/mo)`

  const agentSub = isGame
    ? 'Hermes Maker/Verifier · E2B'
    : isEval
      ? 'LiteLLM :4000/v1 · Node Bench'
      : 'OpenClaw (cap_drop ALL) · MCP'

  return (
    <figure
      className="rounded-xl border border-white/10 bg-[#0d110e] p-4 md:p-6"
      aria-label={`Live architecture topology diagram for ${rec.archetype.label}`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7fee64]">
          Live architecture topology · {rec.archetype.label}
        </p>
        <span className="font-mono text-[11px] text-[#a8aba6] tabular-nums">
          {rec.phase.horizon} · Save ~${rec.monthlySavingsUsdVsPaas}/mo vs default PaaS
        </span>
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox="0 0 920 220"
          role="img"
          aria-label={`Four-plane topology: Edge Storefront, ${computeTitle}, Inference and Agent Plane, and Observability Human Gates`}
          className="h-auto w-full min-w-[680px]"
        >
          <defs>
            <marker
              id="fx-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#7fee64" />
            </marker>
          </defs>

          {/* Connecting edges */}
          <line x1="210" y1="95" x2="246" y2="95" stroke="#7fee64" strokeWidth="1.5" markerEnd="url(#fx-arrow)" />
          <line x1="444" y1="95" x2="480" y2="95" stroke="#7fee64" strokeWidth="1.5" markerEnd="url(#fx-arrow)" />
          <line x1="678" y1="95" x2="714" y2="95" stroke="#7fee64" strokeWidth="1.5" markerEnd="url(#fx-arrow)" />

          {/* Return exit portability rail */}
          <path
            d="M 578 150 L 578 188 L 345 188 L 345 154"
            fill="none"
            stroke="#52525b"
            strokeWidth="1.25"
            strokeDasharray="4 4"
            markerEnd="url(#fx-arrow)"
          />
          <text x="461" y="205" textAnchor="middle" fill="#a8aba6" fontSize="10" fontFamily="monospace">
            Portable Docker Compose / Coolify exit (&lt;30 min to Hetzner EX44 before credit expiry)
          </text>

          {/* Node 1: Experience & Edge */}
          <g transform="translate(14, 34)">
            <rect width="196" height="118" rx="10" fill="#040804" stroke="#ffffff" strokeOpacity="0.16" />
            <text x="14" y="24" fill="#7fee64" fontSize="10" fontFamily="monospace">
              01 · EDGE &amp; TRUTH
            </text>
            <text x="14" y="48" fill="#e3e5e1" fontSize="13" fontWeight="600">
              Vercel + Supabase + CF
            </text>
            <text x="14" y="68" fill="#a8aba6" fontSize="11">
              Durable Objects · Vercel Blob / R2
            </text>
            <text x="14" y="86" fill="#a8aba6" fontSize="11">
              RLS Postgres · Auth
            </text>
            <text x="14" y="104" fill="#7fee64" fontSize="10" fontFamily="monospace">
              Workers AI excluded Dec 2026
            </text>
          </g>

          {/* Node 2: Compute */}
          <g transform="translate(248, 34)">
            <rect width="196" height="118" rx="10" fill="#09150b" stroke="#7fee64" strokeOpacity="0.65" />
            <text x="14" y="24" fill="#7fee64" fontSize="10" fontFamily="monospace">
              02 · SOVEREIGN COMPUTE
            </text>
            <text x="14" y="48" fill="#e3e5e1" fontSize="13" fontWeight="600">
              {computeTitle}
            </text>
            <text x="14" y="68" fill="#e3e5e1" fontSize="11">
              {computeSub}
            </text>
            <text x="14" y="86" fill="#a8aba6" fontSize="11">
              Ubuntu 24.04 · Tailscale UFW
            </text>
            <text x="14" y="104" fill="#a8aba6" fontSize="10" fontFamily="monospace">
              Coolify + Private Runner
            </text>
          </g>

          {/* Node 3: Inference & Agents */}
          <g transform="translate(482, 34)">
            <rect width="196" height="118" rx="10" fill="#040804" stroke="#ffffff" strokeOpacity="0.16" />
            <text x="14" y="24" fill="#7fee64" fontSize="10" fontFamily="monospace">
              03 · ROUTER &amp; AGENTS
            </text>
            <text x="14" y="48" fill="#e3e5e1" fontSize="13" fontWeight="600">
              LiteLLM :4000/v1
            </text>
            <text x="14" y="68" fill="#a8aba6" fontSize="11">
              {agentSub}
            </text>
            <text x="14" y="86" fill="#a8aba6" fontSize="11">
              Single Remote POST /mcp
            </text>
            <text x="14" y="104" fill="#a8aba6" fontSize="10" fontFamily="monospace">
              $1 Canary Bill Verification
            </text>
          </g>

          {/* Node 4: Telemetry & Human Gates */}
          <g transform="translate(716, 34)">
            <rect width="190" height="118" rx="10" fill="#040804" stroke="#ffffff" strokeOpacity="0.16" />
            <text x="14" y="24" fill="#7fee64" fontSize="10" fontFamily="monospace">
              04 · OPS &amp; HUMAN GATES
            </text>
            <text x="14" y="48" fill="#e3e5e1" fontSize="13" fontWeight="600">
              Langfuse + Better Stack
            </text>
            <text x="14" y="68" fill="#a8aba6" fontSize="11">
              Out-of-band uptime alerts
            </text>
            <text x="14" y="86" fill="#a8aba6" fontSize="11">
              Maker != Checker signoff
            </text>
            <text x="14" y="104" fill="#fbbf24" fontSize="10" fontFamily="monospace">
              Spend and release gate: Founder
            </text>
          </g>
        </svg>
      </div>
    </figure>
  )
}
