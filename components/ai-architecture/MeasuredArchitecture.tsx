'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactElement } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ChevronLeft, ChevronRight, Download, Pause, Play, RotateCcw } from 'lucide-react'
import { BrandMarkIcon, getBrandMonogram } from './BrandMarks'
import type {
  ArchitectureEdge,
  ArchitectureEdgeSemantics,
  ArchitectureNode,
  ArchitectureSpec,
  TraceEventOutcome,
} from '@/types/architecture-spec'

const NODE_W = 166
const NODE_H = 66

const OUTCOME_STYLES: Record<
  TraceEventOutcome,
  { stroke: string; badge: string; dot: string; label: string }
> = {
  pass: {
    stroke: '#10b981',
    badge: 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300',
    dot: 'bg-emerald-400',
    label: 'Pass',
  },
  accepted: {
    stroke: '#10b981',
    badge: 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300',
    dot: 'bg-emerald-400',
    label: 'Accepted',
  },
  fail: {
    stroke: '#f43f5e',
    badge: 'border-rose-400/40 bg-rose-400/10 text-rose-300',
    dot: 'bg-rose-400',
    label: 'Failed',
  },
  blocked: {
    stroke: '#f43f5e',
    badge: 'border-rose-400/40 bg-rose-400/10 text-rose-300',
    dot: 'bg-rose-400',
    label: 'Blocked',
  },
  rejected: {
    stroke: '#f59e0b',
    badge: 'border-amber-400/40 bg-amber-400/10 text-amber-300',
    dot: 'bg-amber-400',
    label: 'Rejected',
  },
  retry: {
    stroke: '#06b6d4',
    badge: 'border-cyan-400/40 bg-cyan-400/10 text-cyan-300',
    dot: 'bg-cyan-400',
    label: 'Retry',
  },
  info: {
    stroke: '#06b6d4',
    badge: 'border-cyan-400/35 bg-cyan-400/10 text-cyan-200',
    dot: 'bg-cyan-400',
    label: 'Observed',
  },
}

const EDGE_DASH: Record<ArchitectureEdgeSemantics, string | undefined> = {
  observed: undefined,
  async: '2 5',
  retry: '6 3',
  blocked: '4 3',
  failed: '5 3',
  proposed: '7 5',
}

const EDGE_BASE_COLOR: Record<ArchitectureEdgeSemantics, string> = {
  observed: 'rgba(148, 163, 184, 0.42)',
  async: 'rgba(6, 182, 212, 0.45)',
  retry: 'rgba(6, 182, 212, 0.55)',
  blocked: 'rgba(244, 63, 94, 0.58)',
  failed: 'rgba(244, 63, 94, 0.65)',
  proposed: 'rgba(148, 163, 184, 0.28)',
}

const BOUNDARY_STYLE = {
  tenant: { stroke: 'rgba(16, 185, 129, 0.28)', fill: 'rgba(16, 185, 129, 0.025)', text: '#6ee7b7' },
  provider: { stroke: 'rgba(6, 182, 212, 0.28)', fill: 'rgba(6, 182, 212, 0.025)', text: '#67e8f9' },
  trust: { stroke: 'rgba(245, 158, 11, 0.30)', fill: 'rgba(245, 158, 11, 0.025)', text: '#fcd34d' },
  'human-gate': { stroke: 'rgba(245, 158, 11, 0.45)', fill: 'rgba(245, 158, 11, 0.04)', text: '#fde68a' },
}

const KIND_ACCENT: Record<ArchitectureNode['kind'], string> = {
  actor: '#94a3b8',
  edge: '#06b6d4',
  model: '#67e8f9',
  storage: '#10b981',
  gate: '#f59e0b',
  verifier: '#34d399',
}

function getEdgePath(edge: ArchitectureEdge, nodeMap: Map<string, ArchitectureNode>): { d: string; mx: number; my: number } {
  const from = nodeMap.get(edge.from)
  const to = nodeMap.get(edge.to)
  if (!from || !to) return { d: '', mx: 0, my: 0 }

  const dx = to.x - from.x
  const dy = to.y - from.y
  const horizontal = Math.abs(dx) >= Math.abs(dy)

  const x1 = horizontal ? from.x + (dx >= 0 ? NODE_W / 2 : -NODE_W / 2) : from.x
  const y1 = horizontal ? from.y : from.y + (dy >= 0 ? NODE_H / 2 : -NODE_H / 2)
  const x2 = horizontal ? to.x + (dx >= 0 ? -NODE_W / 2 : NODE_W / 2) : to.x
  const y2 = horizontal ? to.y : to.y + (dy >= 0 ? -NODE_H / 2 : NODE_H / 2)

  const offset = edge.curveOffset ?? (edge.semantics === 'retry' ? -42 : 0)
  const cx = (x1 + x2) / 2 + (horizontal ? 0 : offset)
  const cy = (y1 + y2) / 2 + (horizontal ? offset : 0)

  if (offset !== 0) {
    return {
      d: `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`,
      mx: 0.25 * x1 + 0.5 * cx + 0.25 * x2 + (edge.labelOffset?.dx ?? 0),
      my: 0.25 * y1 + 0.5 * cy + 0.25 * y2 + (edge.labelOffset?.dy ?? 0),
    }
  }

  return {
    d: `M ${x1} ${y1} L ${x2} ${y2}`,
    mx: (x1 + x2) / 2 + (edge.labelOffset?.dx ?? 0),
    my: (y1 + y2) / 2 + (edge.labelOffset?.dy ?? 0),
  }
}

function NodeSilhouette({
  node,
  stroke,
  fill,
  strokeWidth,
}: {
  node: ArchitectureNode
  stroke: string
  fill: string
  strokeWidth: number
}): ReactElement {
  const x = node.x - NODE_W / 2
  const y = node.y - NODE_H / 2

  if (node.kind === 'storage') {
    return (
      <g>
        <rect x={x} y={y + 6} width={NODE_W} height={NODE_H - 12} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
        <ellipse cx={node.x} cy={y + 6} rx={NODE_W / 2} ry={8} fill="#14171d" stroke={stroke} strokeWidth={strokeWidth} />
        <path
          d={`M ${x} ${y + NODE_H - 6} A ${NODE_W / 2} 8 0 0 0 ${x + NODE_W} ${y + NODE_H - 6}`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      </g>
    )
  }

  if (node.kind === 'gate') {
    const cut = 12
    const pts = [
      `${x + cut},${y}`,
      `${x + NODE_W - cut},${y}`,
      `${x + NODE_W},${y + cut}`,
      `${x + NODE_W},${y + NODE_H - cut}`,
      `${x + NODE_W - cut},${y + NODE_H}`,
      `${x + cut},${y + NODE_H}`,
      `${x},${y + NODE_H - cut}`,
      `${x},${y + cut}`,
    ].join(' ')
    return (
      <g>
        <polygon points={pts} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
        <polygon
          points={[
            `${x + cut + 3},${y + 4}`,
            `${x + NODE_W - cut - 3},${y + 4}`,
            `${x + NODE_W - 4},${y + cut + 3}`,
            `${x + NODE_W - 4},${y + NODE_H - cut - 3}`,
            `${x + NODE_W - cut - 3},${y + NODE_H - 4}`,
            `${x + cut + 3},${y + NODE_H - 4}`,
            `${x + 4},${y + NODE_H - cut - 3}`,
            `${x + 4},${y + cut + 3}`,
          ].join(' ')}
          fill="none"
          stroke={stroke}
          strokeOpacity="0.35"
          strokeWidth="1"
        />
      </g>
    )
  }

  if (node.kind === 'verifier') {
    return (
      <g>
        <rect x={x} y={y} width={NODE_W} height={NODE_H} rx={8} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
        <line x1={x} y1={y + 18} x2={x + NODE_W} y2={y + 18} stroke={stroke} strokeOpacity="0.28" strokeWidth="1" />
      </g>
    )
  }

  if (node.kind === 'model') {
    return (
      <g>
        <rect x={x} y={y} width={NODE_W} height={NODE_H} rx={16} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
      </g>
    )
  }

  return (
    <g>
      <rect x={x} y={y} width={NODE_W} height={NODE_H} rx={10} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
    </g>
  )
}

export function MeasuredArchitecture({
  spec,
  slug,
}: {
  spec: ArchitectureSpec
  slug: string
}): ReactElement {
  const [scenarioIdx, setScenarioIdx] = useState(0)
  const [stepIdx, setStepIdx] = useState(() => Math.max(0, (spec.scenarios[0]?.events.length ?? 1) - 1))
  const [playing, setPlaying] = useState(false)
  const rootRef = useRef<HTMLElement>(null)
  const activeTweenRef = useRef<gsap.core.Tween | null>(null)

  const scenario = spec.scenarios[scenarioIdx] ?? spec.scenarios[0]
  const events = useMemo(() => scenario?.events ?? [], [scenario])
  const activeEvent = events[stepIdx] ?? events[events.length - 1]
  const nodeMap = useMemo(() => new Map(spec.nodes.map((n) => [n.id, n])), [spec.nodes])

  const visitedNodes = useMemo(() => {
    const map = new Map<string, TraceEventOutcome>()
    for (let i = 0; i <= stepIdx && i < events.length; i++) {
      map.set(events[i].nodeId, events[i].outcome)
    }
    return map
  }, [events, stepIdx])

  const visitedEdges = useMemo(() => {
    const map = new Map<string, TraceEventOutcome>()
    for (let i = 0; i <= stepIdx && i < events.length; i++) {
      if (events[i].edgeId) {
        map.set(events[i].edgeId as string, events[i].outcome)
      }
    }
    return map
  }, [events, stepIdx])

  const handleSelectScenario = useCallback(
    (idx: number) => {
      setPlaying(false)
      setScenarioIdx(idx)
      const nextEvents = spec.scenarios[idx]?.events ?? []
      setStepIdx(Math.max(0, nextEvents.length - 1))
    },
    [spec.scenarios],
  )

  const handlePlayToggle = useCallback(() => {
    if (playing) {
      setPlaying(false)
      return
    }
    if (stepIdx >= events.length - 1) {
      setStepIdx(0)
    }
    setPlaying(true)
  }, [playing, stepIdx, events.length])

  const handleReplay = useCallback(() => {
    setPlaying(false)
    setStepIdx(0)
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStepIdx(Math.max(0, events.length - 1))
      return
    }
    setPlaying(true)
  }, [events.length])

  useEffect(() => {
    if (!playing || events.length <= 1) return
    const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setStepIdx(events.length - 1)
      setPlaying(false)
      return
    }
    const timer = window.setTimeout(() => {
      if (stepIdx < events.length - 1) {
        setStepIdx((prev) => prev + 1)
      } else {
        setPlaying(false)
      }
    }, 1150)
    return () => window.clearTimeout(timer)
  }, [playing, stepIdx, events.length])

  useGSAP(
    () => {
      activeTweenRef.current?.kill()
      if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const target = rootRef.current?.querySelector('[data-active-node="true"]')
      if (target) {
        activeTweenRef.current = gsap.fromTo(
          target,
          { opacity: 0.72 },
          { opacity: 1, duration: 0.22, ease: 'power2.out' },
        )
      }
    },
    { scope: rootRef, dependencies: [scenarioIdx, stepIdx] },
  )

  const activeOutcome = activeEvent ? OUTCOME_STYLES[activeEvent.outcome] : OUTCOME_STYLES.info
  const scenarioMeasurements = spec.measurements.filter(
    (m) => !scenario?.measurementIds.length || scenario.measurementIds.includes(m.id),
  )

  return (
    <figure ref={rootRef} id={`fig-${spec.id}`} className="my-10 overflow-hidden rounded-2xl border border-white/10 bg-[#0d0f13]">
      {/* Header & scenario selector */}
      <div className="border-b border-white/10 px-5 py-4 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="font-mono text-[11px] text-emerald-300">
              Interactive blueprint · {spec.id} · v{spec.version}
            </p>
            <figcaption className="mt-1 text-base font-medium text-white">
              {spec.title}
            </figcaption>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <a
              href={`/data/ai-architecture/case-studies/${slug}.spec.json`}
              download
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-3 py-1.5 font-mono text-[11px] text-slate-200 transition-colors hover:border-emerald-400/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Spec JSON
            </a>
            <a
              href={`/images/ai-architecture/case-studies/${slug}.svg`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-3 py-1.5 font-mono text-[11px] text-slate-200 transition-colors hover:border-cyan-400/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              Static SVG
            </a>
          </div>
        </div>

        {/* Accessible native radio scenario picker */}
        <fieldset className="mt-4">
          <legend className="sr-only">Select execution scenario</legend>
          <div className="flex flex-wrap gap-2">
            {spec.scenarios.map((s, idx) => {
              const selected = idx === scenarioIdx
              return (
                <label
                  key={s.id}
                  className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-colors sm:text-[13px] ${
                    selected
                      ? 'border-emerald-400/50 bg-emerald-400/10 text-emerald-200'
                      : 'border-white/10 bg-white/[0.02] text-slate-300 hover:border-white/25 hover:text-white'
                  } has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-400`}
                >
                  <input
                    type="radio"
                    name={`scenario-${spec.id}`}
                    checked={selected}
                    onChange={() => handleSelectScenario(idx)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full ${
                      selected ? 'bg-emerald-400' : 'bg-white/25'
                    }`}
                  />
                  <span>{s.label}</span>
                </label>
              )
            })}
          </div>
        </fieldset>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">{scenario?.summary}</p>
      </div>

      {/* SVG Canvas */}
      <div className="relative overflow-x-auto bg-[#0a0a0b] px-3 py-4 sm:px-6 sm:py-6">
        <svg
          role="img"
          aria-labelledby={`svg-title-${spec.id} svg-desc-${spec.id}`}
          viewBox={`0 0 ${spec.viewBox.width} ${spec.viewBox.height}`}
          className="mx-auto block h-auto w-full min-w-[680px] max-w-full"
        >
          <title id={`svg-title-${spec.id}`}>{spec.title}</title>
          <desc id={`svg-desc-${spec.id}`}>
            {scenario?.summary} Use the structured table below for the full zero-JavaScript node, boundary, and measurement record.
          </desc>
          <defs>
            <pattern id={`grid-${spec.id}`} width="28" height="28" patternUnits="userSpaceOnUse">
              <path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
            </pattern>
            <marker id={`arrow-default-${spec.id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="rgba(148,163,184,0.65)" />
            </marker>
            <marker id={`arrow-cyan-${spec.id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#06b6d4" />
            </marker>
            <marker id={`arrow-emerald-${spec.id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
            </marker>
            <marker id={`arrow-amber-${spec.id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
            </marker>
            <marker id={`arrow-rose-${spec.id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e" />
            </marker>
          </defs>

          <rect width={spec.viewBox.width} height={spec.viewBox.height} fill={`url(#grid-${spec.id})`} />

          {/* Trust / tenant / provider boundaries */}
          {spec.boundaries.map((b) => {
            const style = BOUNDARY_STYLE[b.kind]
            return (
              <g key={b.id}>
                <rect
                  x={b.x}
                  y={b.y}
                  width={b.width}
                  height={b.height}
                  rx={14}
                  fill={style.fill}
                  stroke={style.stroke}
                  strokeWidth="1.15"
                  strokeDasharray={b.kind === 'human-gate' ? '6 4' : '4 4'}
                />
                <text
                  x={b.x + 12}
                  y={b.y + 18}
                  fill={style.text}
                  fontSize="10.5"
                  fontFamily="var(--font-mono), ui-monospace, monospace"
                >
                  {b.label}
                </text>
              </g>
            )
          })}

          {/* Edges (lines first, labels after nodes so arrows never cut text) */}
          {spec.edges.map((edge) => {
            const { d } = getEdgePath(edge, nodeMap)
            if (!d) return null
            const visitedOutcome = visitedEdges.get(edge.id)
            const isCurrent = activeEvent?.edgeId === edge.id
            const stroke = visitedOutcome
              ? OUTCOME_STYLES[visitedOutcome].stroke
              : EDGE_BASE_COLOR[edge.semantics]
            const markerId =
              visitedOutcome === 'pass' || visitedOutcome === 'accepted'
                ? `arrow-emerald-${spec.id}`
                : visitedOutcome === 'fail' || visitedOutcome === 'blocked'
                  ? `arrow-rose-${spec.id}`
                  : visitedOutcome === 'rejected'
                    ? `arrow-amber-${spec.id}`
                    : visitedOutcome === 'retry' || visitedOutcome === 'info'
                      ? `arrow-cyan-${spec.id}`
                      : `arrow-default-${spec.id}`

            return (
              <path
                key={edge.id}
                d={d}
                fill="none"
                stroke={stroke}
                strokeWidth={isCurrent ? 2.6 : visitedOutcome ? 1.9 : 1.35}
                strokeDasharray={EDGE_DASH[edge.semantics]}
                markerEnd={`url(#${markerId})`}
              />
            )
          })}

          {/* Nodes */}
          {spec.nodes.map((node) => {
            const visitedOutcome = visitedNodes.get(node.id)
            const isCurrent = activeEvent?.nodeId === node.id
            const stroke = visitedOutcome
              ? OUTCOME_STYLES[visitedOutcome].stroke
              : isCurrent
                ? '#06b6d4'
                : 'rgba(255,255,255,0.22)'
            const fill = isCurrent ? '#151922' : '#101216'
            const x = node.x - NODE_W / 2
            const y = node.y - NODE_H / 2
            return (
              <g key={node.id} data-active-node={isCurrent ? 'true' : undefined}>
                <NodeSilhouette node={node} stroke={stroke} fill={fill} strokeWidth={isCurrent ? 2.2 : 1.25} />
                {/* Top metadata row */}
                <circle
                  cx={x + 14}
                  cy={y + (node.kind === 'storage' ? 20 : 12)}
                  r={3.2}
                  fill={visitedOutcome ? OUTCOME_STYLES[visitedOutcome].stroke : KIND_ACCENT[node.kind]}
                />
                <text
                  x={x + 22}
                  y={y + (node.kind === 'storage' ? 23 : 15)}
                  fill="#94a3b8"
                  fontSize="9"
                  fontFamily="var(--font-mono), ui-monospace, monospace"
                >
                  {node.kind}
                </text>
                {node.brandMarkId === 'starlight' ? (
                  <foreignObject x={x + NODE_W - 24} y={y + (node.kind === 'storage' ? 12 : 6)} width="16" height="16">
                    <div className="flex h-4 w-4 items-center justify-center text-slate-300">
                      <BrandMarkIcon id="starlight" size={13} />
                    </div>
                  </foreignObject>
                ) : node.brandMarkId ? (
                  <text
                    x={x + NODE_W - 10}
                    y={y + (node.kind === 'storage' ? 23 : 15)}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="8.5"
                    fontFamily="var(--font-mono), ui-monospace, monospace"
                  >
                    {getBrandMonogram(node.brandMarkId)}
                  </text>
                ) : null}
                {/* Node title */}
                <text
                  x={node.x}
                  y={y + (node.kind === 'storage' ? 40 : 37)}
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="12"
                  fontWeight="600"
                  fontFamily="var(--font-inter), system-ui, sans-serif"
                >
                  {node.label}
                </text>
                {/* Node runtime / role */}
                <text
                  x={node.x}
                  y={y + (node.kind === 'storage' ? 54 : 53)}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="9.5"
                  fontFamily="var(--font-mono), ui-monospace, monospace"
                >
                  {node.runtime}
                </text>
              </g>
            )
          })}

          {/* Edge label pills drawn above nodes so text is never clipped */}
          {spec.edges.map((edge) => {
            const { mx, my } = getEdgePath(edge, nodeMap)
            const visitedOutcome = visitedEdges.get(edge.id)
            const isCurrent = activeEvent?.edgeId === edge.id
            const stroke = visitedOutcome
              ? OUTCOME_STYLES[visitedOutcome].stroke
              : EDGE_BASE_COLOR[edge.semantics]
            const pillW = Math.min(148, edge.op.length * 6.4 + 16)
            return (
              <g key={`lbl-${edge.id}`}>
                <rect
                  x={mx - pillW / 2}
                  y={my - 9.5}
                  width={pillW}
                  height={19}
                  rx={5}
                  fill="#0a0a0b"
                  stroke={isCurrent ? stroke : 'rgba(255,255,255,0.14)'}
                  strokeWidth={isCurrent ? 1.2 : 0.75}
                />
                <text
                  x={mx}
                  y={my + 3.2}
                  textAnchor="middle"
                  fill={isCurrent ? '#f8fafc' : '#cbd5e1'}
                  fontSize="9"
                  fontFamily="var(--font-mono), ui-monospace, monospace"
                >
                  {edge.op}
                </text>
              </g>
            )
          })}
        </svg>
        <p className="mt-2 text-center font-mono text-[10px] text-slate-400 sm:hidden">
          Scroll horizontally to inspect the full diagram, or read the structured table below.
        </p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-white/10 bg-white/[0.015] px-5 py-2.5 font-mono text-[11px] text-slate-300 sm:px-6">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-0.5 w-5 bg-slate-400" aria-hidden="true" />
          Observed
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-0 w-5 border-t border-dotted border-cyan-400" aria-hidden="true" />
          Async
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-0 w-5 border-t border-dashed border-cyan-400" aria-hidden="true" />
          Retry
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-0 w-5 border-t border-dashed border-rose-400" aria-hidden="true" />
          Blocked / failed
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-0 w-5 border-t border-dashed border-slate-500" aria-hidden="true" />
          Proposed
        </span>
      </div>

      {/* Step controls & live trace inspector */}
      <div className="px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Trace playback controls">
            <button
              type="button"
              onClick={() => {
                setPlaying(false)
                setStepIdx((prev) => Math.max(0, prev - 1))
              }}
              disabled={stepIdx <= 0}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/15 px-3.5 text-xs font-medium text-slate-200 transition-colors hover:border-white/30 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Prev
            </button>
            <button
              type="button"
              onClick={handlePlayToggle}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-white px-4 text-xs font-medium text-[#0a0a0b] transition-colors hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              {playing ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  Step trace
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false)
                setStepIdx((prev) => Math.min(events.length - 1, prev + 1))
              }}
              disabled={stepIdx >= events.length - 1}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/15 px-3.5 text-xs font-medium text-slate-200 transition-colors hover:border-white/30 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              Next
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/15 px-3.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Replay
            </button>
          </div>
          <p className="font-mono text-xs tabular-nums text-slate-400">
            Step {events.length ? stepIdx + 1 : 0} of {events.length}
          </p>
        </div>

        {/* Trace Inspector */}
        {activeEvent ? (
          <div
            aria-live="polite"
            className="mt-4 rounded-xl border border-white/10 bg-white/[0.02] p-4"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${activeOutcome.badge}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${activeOutcome.dot}`} aria-hidden="true" />
                {activeOutcome.label}
              </span>
              <span className="font-mono text-xs text-slate-200">
                {activeEvent.seq}. {activeEvent.label}
              </span>
              {typeof activeEvent.timingMs === 'number' ? (
                <span className="font-mono text-xs tabular-nums text-slate-400">
                  {activeEvent.timingMs.toLocaleString('en-US')} ms
                </span>
              ) : null}
              {activeEvent.receiptRef ? (
                <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[11px] text-cyan-300">
                  {activeEvent.receiptRef}
                </span>
              ) : null}
            </div>
            <p className="mt-2.5 text-sm leading-6 text-slate-200">{activeEvent.detail}</p>
          </div>
        ) : null}

        {/* Scenario measurements */}
        {scenarioMeasurements.length > 0 ? (
          <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {scenarioMeasurements.map((m) => (
              <div key={m.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                <dt className="font-mono text-[11px] text-slate-400">{m.label}</dt>
                <dd className="mt-1 text-xl font-semibold tabular-nums text-white">{m.value}</dd>
                <p className="mt-1 text-xs leading-5 text-slate-400">{m.limits}</p>
              </div>
            ))}
          </dl>
        ) : null}
      </div>

      {/* Zero-JS semantic HTML fallback & GEO extraction tables (all scenarios, boundaries, and measurements) */}
      <details className="border-t border-white/10 bg-white/[0.015] px-5 py-4 sm:px-6" open>
        <summary className="cursor-pointer list-none font-mono text-xs text-slate-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 [&::-webkit-details-marker]:hidden">
          Structured architecture reference (all boundaries, scenarios, and measurements — zero-JS fallback)
        </summary>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs">
            <caption className="mb-1 text-left font-mono text-[11px] text-slate-400">Trust and authority boundaries</caption>
            <thead>
              <tr className="border-b border-white/10 font-mono text-[11px] text-slate-400">
                <th scope="col" className="py-2 pr-4 font-medium">Boundary</th>
                <th scope="col" className="py-2 pr-4 font-medium">Kind</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-200">
              {spec.boundaries.map((b) => (
                <tr key={b.id}>
                  <th scope="row" className="py-2 pr-4 font-medium text-white">{b.label}</th>
                  <td className="py-2 pr-4 font-mono text-slate-300">{b.kind}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <caption className="mb-1 text-left font-mono text-[11px] text-slate-400">{spec.title} — components and state ownership</caption>
            <thead>
              <tr className="border-b border-white/10 font-mono text-[11px] text-slate-400">
                <th scope="col" className="py-2 pr-4 font-medium">Component</th>
                <th scope="col" className="py-2 pr-4 font-medium">Kind</th>
                <th scope="col" className="py-2 pr-4 font-medium">Runtime</th>
                <th scope="col" className="py-2 pr-4 font-medium">Role &amp; state ownership</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-200">
              {spec.nodes.map((node) => (
                <tr key={node.id}>
                  <th scope="row" className="py-2.5 pr-4 font-medium text-white">{node.label}</th>
                  <td className="py-2.5 pr-4 font-mono text-slate-300">{node.kind}</td>
                  <td className="py-2.5 pr-4 font-mono text-slate-300">{node.runtime}</td>
                  <td className="py-2.5 pr-4 text-slate-300">
                    {node.role}{node.stateOwner ? `${node.role.endsWith('.') ? '' : '.'} State owner: ${node.stateOwner}.` : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {spec.scenarios.map((sc) => (
          <div key={sc.id} className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <caption className="mb-1 text-left font-mono text-[11px] text-slate-300">
                Scenario: {sc.label} ({sc.kind}) — {sc.summary}
              </caption>
              <thead>
                <tr className="border-b border-white/10 font-mono text-[11px] text-slate-400">
                  <th scope="col" className="py-2 pr-4 font-medium">Step</th>
                  <th scope="col" className="py-2 pr-4 font-medium">Outcome</th>
                  <th scope="col" className="py-2 pr-4 font-medium">Event detail</th>
                  <th scope="col" className="py-2 pr-4 font-medium">Receipt / ref</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {sc.events.map((ev) => (
                  <tr key={`${sc.id}-${ev.seq}`}>
                    <td className="py-2 pr-4 font-mono tabular-nums text-slate-300">{ev.seq}</td>
                    <td className="py-2 pr-4 font-mono text-slate-300">{ev.outcome}</td>
                    <td className="py-2 pr-4 text-slate-300">{ev.label}: {ev.detail}</td>
                    <td className="py-2 pr-4 font-mono text-cyan-300">{ev.receiptRef ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <caption className="mb-1 text-left font-mono text-[11px] text-slate-400">Recorded measurements and scope limits</caption>
            <thead>
              <tr className="border-b border-white/10 font-mono text-[11px] text-slate-400">
                <th scope="col" className="py-2 pr-4 font-medium">Measurement</th>
                <th scope="col" className="py-2 pr-4 font-medium">Value</th>
                <th scope="col" className="py-2 pr-4 font-medium">Source</th>
                <th scope="col" className="py-2 pr-4 font-medium">Limits</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-200">
              {spec.measurements.map((m) => (
                <tr key={m.id}>
                  <th scope="row" className="py-2 pr-4 font-medium text-white">{m.label}</th>
                  <td className="py-2 pr-4 font-mono tabular-nums text-slate-200">{m.value}</td>
                  <td className="py-2 pr-4 font-mono text-slate-400">{m.sourceRef}</td>
                  <td className="py-2 pr-4 text-slate-300">{m.limits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  )
}
