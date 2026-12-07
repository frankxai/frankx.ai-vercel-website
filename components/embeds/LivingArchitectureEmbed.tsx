'use client'

import { useMemo, useState } from 'react'
import {
  FAMILY_BADGE,
  FRANKX_LIVING_ARCHITECTURES,
  compileEmbedSvgLayout,
  exportEmbedMermaid,
  type FrankXArchitectureId,
} from '@/lib/embeds/living-architecture'

interface LivingArchitectureEmbedProps {
  specId?: FrankXArchitectureId
  defaultDepth?: 'executive' | 'principal'
  className?: string
}

export function LivingArchitectureEmbed({
  specId = 'forward-deployed-engineering',
  defaultDepth = 'executive',
  className = '',
}: LivingArchitectureEmbedProps) {
  const spec = FRANKX_LIVING_ARCHITECTURES[specId] ?? FRANKX_LIVING_ARCHITECTURES['forward-deployed-engineering']
  const layout = useMemo(() => compileEmbedSvgLayout(spec), [spec])
  const [depth, setDepth] = useState<'executive' | 'principal'>(defaultDepth)
  const [selectedNodeId, setSelectedNodeId] = useState<string>(spec.nodes[0]?.id ?? '')
  const [traceStep, setTraceStep] = useState<number>(-1)
  const [notice, setNotice] = useState<string>('')

  const activeNode = useMemo(
    () => spec.nodes.find((node) => node.id === selectedNodeId) ?? spec.nodes[0],
    [spec, selectedNodeId],
  )
  const activeEdge = traceStep >= 0 ? layout.edges[traceStep] : undefined

  async function copyMermaid() {
    const mermaid = exportEmbedMermaid(spec)
    try {
      await navigator.clipboard.writeText(mermaid)
      setNotice('Mermaid diagram copied to clipboard.')
    } catch {
      setNotice('Clipboard unavailable — download JSON spec instead.')
    }
  }

  function downloadJson() {
    const blob = new Blob([JSON.stringify(spec, null, 2)], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${spec.id}.architecture.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNotice(`Downloaded ${spec.id}.architecture.json`)
  }

  return (
    <section
      className={`my-8 rounded-xl border border-white/15 bg-[#090d16] p-5 text-white ${className}`}
      aria-label={`${spec.title} architecture diagram`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-300">
            Living Architecture · {spec.schemaVersion}
          </p>
          <h3 className="mt-1 text-xl font-semibold text-white">{spec.title}</h3>
          <p className="mt-1 max-w-2xl text-sm text-white/70">{spec.summary}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-white/15 bg-black/30 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setDepth('executive')}
              aria-pressed={depth === 'executive'}
              className={`rounded-md px-2.5 py-1 font-medium ${depth === 'executive' ? 'bg-cyan-400 text-slate-950' : 'text-white/70'}`}
            >
              Executive
            </button>
            <button
              type="button"
              onClick={() => setDepth('principal')}
              aria-pressed={depth === 'principal'}
              className={`rounded-md px-2.5 py-1 font-medium ${depth === 'principal' ? 'bg-cyan-400 text-slate-950' : 'text-white/70'}`}
            >
              Principal
            </button>
          </div>
          <button
            type="button"
            onClick={() => setTraceStep((prev) => (prev + 1) % layout.edges.length)}
            className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white hover:border-cyan-400/50"
          >
            {traceStep < 0 ? 'Step trace' : `Step ${traceStep + 1}/${layout.edges.length}`}
          </button>
          <button
            type="button"
            onClick={copyMermaid}
            className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white/85 hover:border-white/30"
          >
            Copy Mermaid
          </button>
          <button
            type="button"
            onClick={downloadJson}
            className="rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-400/20"
          >
            Download JSON
          </button>
        </div>
      </div>

      {notice && (
        <p className="mt-2 text-xs text-cyan-300" role="status" aria-live="polite">
          {notice}
        </p>
      )}

      <div className="mt-4 overflow-x-auto rounded-lg border border-white/10 bg-[#050810] p-3">
        <svg
          className="block h-auto w-full min-w-[760px]"
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          role="img"
          aria-label={`${spec.title} interactive flow`}
        >
          <defs>
            <marker id={`arrow-${spec.id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#67e8f9" />
            </marker>
          </defs>

          {layout.lanes.map((lane) => (
            <g key={lane.id}>
              <rect
                x={lane.x}
                y={lane.y}
                width={lane.width}
                height={lane.height}
                fill="#0b1120"
                stroke="#1e293b"
                strokeWidth="1"
              />
              <text x={lane.x + 12} y={lane.y + 22} fill="#67e8f9" fontSize="11" fontWeight="600">
                {lane.title}
              </text>
              <text x={lane.x + 12} y={lane.y + 37} fill="#64748b" fontSize="9.5">
                {lane.trustZone}
              </text>
            </g>
          ))}

          {layout.edges.map((edge, idx) => {
            const isHighlighted = traceStep === idx
            return (
              <g key={edge.id}>
                <path
                  d={edge.path}
                  fill="none"
                  stroke={isHighlighted ? '#fbbf24' : edge.trustCrossing ? '#22d3ee' : '#475569'}
                  strokeWidth={isHighlighted ? 2.4 : 1.4}
                  strokeDasharray={edge.trustCrossing ? '5 4' : undefined}
                  markerEnd={`url(#arrow-${spec.id})`}
                />
                <rect
                  x={edge.labelX - 48}
                  y={edge.labelY - 9}
                  width="96"
                  height="16"
                  fill="#050810"
                  stroke="#1e293b"
                  strokeWidth="0.75"
                />
                <text x={edge.labelX} y={edge.labelY + 2} textAnchor="middle" fill={isHighlighted ? '#fbbf24' : '#cbd5e1'} fontSize="9">
                  {edge.label}
                </text>
              </g>
            )
          })}

          {layout.nodes.map((node) => {
            const selected = node.id === activeNode.id
            const traceHit = activeEdge && (activeEdge.from === node.id || activeEdge.to === node.id)
            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-pressed={selected}
                aria-label={`${node.label} (${node.provider})`}
                onClick={() => setSelectedNodeId(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setSelectedNodeId(node.id)
                  }
                }}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.width}
                  height={node.height}
                  fill={selected ? '#132033' : '#0d1526'}
                  stroke={selected ? '#fbbf24' : traceHit ? '#22d3ee' : '#334155'}
                  strokeWidth={selected || traceHit ? 2 : 1}
                />
                <rect x={node.x + 10} y={node.y + 9} width="24" height="16" fill="#17253b" stroke="#334155" strokeWidth="0.75" />
                <text x={node.x + 22} y={node.y + 20} textAnchor="middle" fill="#67e8f9" fontSize="9" fontWeight="700">
                  {FAMILY_BADGE[node.family]}
                </text>
                {node.humanGate && (
                  <text x={node.x + node.width - 10} y={node.y + 20} textAnchor="end" fill="#fbbf24" fontSize="8.5" fontWeight="600">
                    HUMAN GATE
                  </text>
                )}
                <text x={node.x + 10} y={node.y + 42} fill="#f8fafc" fontSize="11.5" fontWeight="600">
                  {node.label.slice(0, 26)}
                </text>
                <text x={node.x + 10} y={node.y + 58} fill="#94a3b8" fontSize="9.5">
                  {node.provider.slice(0, 28)}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-white/10 bg-white/[0.02] p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-cyan-300">
            Selected Node · {activeNode.family}
          </p>
          <h4 className="mt-1 text-base font-semibold text-white">{activeNode.label}</h4>
          <p className="mt-1 text-sm text-white/75">{activeNode.purpose}</p>
          <dl className="mt-3 space-y-1.5 text-xs text-white/70">
            <div>
              <dt className="inline font-semibold text-white">Protocol: </dt>
              <dd className="inline font-mono">{activeNode.protocol}</dd>
            </div>
            <div>
              <dt className="inline font-semibold text-white">Auth boundary: </dt>
              <dd className="inline">{activeNode.authBoundary}</dd>
            </div>
            <div>
              <dt className="inline font-semibold text-white">Fallback: </dt>
              <dd className="inline">{activeNode.failureFallback}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-lg border border-white/10 bg-white/[0.02] p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-amber-300">
            {depth === 'executive' ? 'Executive Brief' : 'Principal Constraints & Gates'}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-white/80">
            {depth === 'executive' ? spec.executiveTakeaway : spec.principalDetails}
          </p>
          <ul className="mt-3 space-y-1 text-xs text-white/65">
            <li>• p95 latency target: {spec.targetP95LatencyMs} ms · Cost: {spec.estimatedRunCostUsd}</li>
            <li>• Boundary: {spec.securityBoundaryRule}</li>
            <li>• Gate: {spec.humanApprovalRule}</li>
          </ul>
        </div>
      </div>
    </section>
  )
}
