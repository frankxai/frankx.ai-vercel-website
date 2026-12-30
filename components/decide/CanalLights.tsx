import './canal-lights.css'

/**
 * Twenty windows in a row of canal houses. A lit window is one result the AI has to get right, or did get right.
 * Drawn in code, so it is sharp at any size and says its number to a screen reader.
 */
type House = { x: number; w: number; top: number; gable: 'step' | 'neck' | 'bell' | 'spout' | 'flat' }
const HOUSES: readonly House[] = [
  { x: 6, w: 118, top: 62, gable: 'neck' },
  { x: 128, w: 124, top: 44, gable: 'step' },
  { x: 256, w: 122, top: 70, gable: 'bell' },
  { x: 382, w: 126, top: 38, gable: 'spout' },
  { x: 512, w: 122, top: 58, gable: 'step' },
]
const BASE = 236
const WIN = { w: 26, h: 38 }

function outline({ x, w, top, gable }: House): string {
  const r = x + w
  const m = x + w / 2
  if (gable === 'step') return `M${x} ${BASE}V${top + 26}H${x + 16}V${top + 13}H${x + 32}V${top}H${m - 12}V${top - 12}H${m + 12}V${top}H${r - 32}V${top + 13}H${r - 16}V${top + 26}H${r}V${BASE}Z`
  if (gable === 'neck') return `M${x} ${BASE}V${top + 24}C${x + 20} ${top + 24} ${m - 24} ${top + 18} ${m - 22} ${top - 6}Q${m} ${top - 24} ${m + 22} ${top - 6}C${m + 24} ${top + 18} ${r - 20} ${top + 24} ${r} ${top + 24}V${BASE}Z`
  if (gable === 'bell') return `M${x} ${BASE}V${top + 22}C${x + 14} ${top + 20} ${x + 22} ${top - 2} ${m - 14} ${top - 12}H${m + 14}C${r - 22} ${top - 2} ${r - 14} ${top + 20} ${r} ${top + 22}V${BASE}Z`
  if (gable === 'spout') return `M${x} ${BASE}V${top + 30}L${m - 12} ${top - 6}V${top - 16}H${m + 12}V${top - 6}L${r} ${top + 30}V${BASE}Z`
  return `M${x} ${BASE}V${top}H${r}V${BASE}Z`
}

const WINDOWS = HOUSES.flatMap(({ x, w, top }) => {
  const left = x + w / 2 - WIN.w - 11
  const rows = [top + 44, top + 44 + WIN.h + 18]
  return rows.flatMap((y) => [left, left + WIN.w + 22].map((wx) => ({ x: wx, y })))
})

export type Pane = 'dark' | 'lit' | 'wanted' | 'harm'

export function CanalLights({ panes, label, className = '' }: { panes: readonly Pane[]; label: string; className?: string }) {
  const street = (
    <>
      {HOUSES.map((h) => (
        <g key={h.x}>
          <path className="cl-house" d={outline(h)} />
          <path className="cl-attic" d={`M${h.x + h.w / 2 - 6} ${h.top + 26}v-8a6 6 0 0 1 12 0v8z`} />
          <path className="cl-door" d={`M${h.x + h.w / 2 - 11} ${BASE}v-24a11 11 0 0 1 22 0v24z`} />
        </g>
      ))}
      {WINDOWS.map((w, i) => (
        <g key={i} className="cl-pane" data-pane={panes[i] ?? 'dark'} style={{ transitionDelay: `${i * 18}ms` }}>
          <rect className="cl-glow" x={w.x - 14} y={w.y - 14} width={WIN.w + 28} height={WIN.h + 28} rx={20} fill="url(#cl-glow)" />
          <rect className="cl-glass" x={w.x} y={w.y} width={WIN.w} height={WIN.h} rx={2} />
          <path className="cl-bars" d={`M${w.x + WIN.w / 2} ${w.y}v${WIN.h}M${w.x} ${w.y + 13}h${WIN.w}`} />
        </g>
      ))}
    </>
  )
  return (
    <svg className={`cl ${className}`} viewBox="0 0 640 322" role="img" aria-label={label}>
      <defs>
        <radialGradient id="cl-glow">
          <stop offset="0" stopColor="#ffc861" stopOpacity="0.62" />
          <stop offset="1" stopColor="#ffb84d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cl-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.42" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="cl-water">
          <rect x="0" y={BASE + 6} width="640" height="80" fill="url(#cl-fade)" />
        </mask>
      </defs>
      {street}
      <path className="cl-quay" d={`M0 ${BASE + 3}H640`} />
      <g mask="url(#cl-water)" aria-hidden="true">
        <g transform={`translate(0 ${BASE * 2 + 8}) scale(1 -1)`}>{street}</g>
      </g>
    </svg>
  )
}

/** The first `n` windows lit. */
export const lit = (n: number): Pane[] => Array.from({ length: 20 }, (_, i) => (i < n ? 'lit' : 'dark'))
