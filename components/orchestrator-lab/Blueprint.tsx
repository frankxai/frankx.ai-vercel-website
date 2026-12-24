import type { ReactElement, ReactNode } from 'react'

import { PARTS } from '@/data/orchestrator-lab'
import type { PartId, Trial } from '@/data/orchestrator-lab'

/** Edge of a plate in its own coordinates, its thickness, and the distance between two plates on screen. */
const SIZE = 240
const DEEP = 9
const GAP = 100
const HALF = SIZE * 0.866

const HAIR = { vectorEffect: 'non-scaling-stroke' as const, fill: 'none' }
const GOLD = 'var(--you)'

/** What is drawn on each plate. Only the two front edges stay visible in the stack, so the drawing lives there. */
function Drawing({ part, trial }: { part: PartId; trial?: Trial }): ReactNode {
  if (part === 'you')
    return (
      <g stroke={GOLD} {...HAIR}>
        {[24, 50, 78, 104].map((r) => <circle key={r} cx={120} cy={120} r={r} opacity={r === 24 ? 1 : 0.5} strokeDasharray={r === 78 ? '2 7' : undefined} />)}
        <path d="M120 8V60M120 180V232M8 120H60M180 120H232" opacity={0.5} />
        <circle cx={120} cy={120} r={11} fill={GOLD} stroke="none" />
      </g>
    )
  if (part === 'mission')
    return (
      <g stroke="currentColor" {...HAIR}>
        {[52, 38, 58, 44, 30, 56, 40, 50, 34].map((h, i) => (
          <g key={i}>
            <path d={`M${20 + i * 20} ${228 - h}V228`} opacity={0.85} />
            <circle cx={20 + i * 20} cy={224 - h - 4} r={3} fill="currentColor" stroke="none" />
          </g>
        ))}
        <path d="M176 24H226M176 160H226" opacity={0.35} />
        <path d="M176 92H226" strokeWidth={4} />
      </g>
    )
  if (part === 'memory')
    return (
      <g stroke="currentColor" {...HAIR}>
        <path d="M20 200H190" opacity={0.4} />
        {[28, 66, 104, 142, 180].map((u, i) => <circle key={u} cx={u} cy={200} r={8} fill={i === 3 ? 'var(--plate)' : 'currentColor'} strokeDasharray={i === 3 ? '3 3' : undefined} />)}
        <path d="M142 189C146 168 176 168 180 189" />
        <g className="transition-opacity duration-500 motion-reduce:transition-none" opacity={trial?.out.includes('files') ? 0.16 : 1}>
          {[18, 66, 114].map((v) => (
            <g key={v}>
              <path d={`M176 ${v}H214L226 ${v + 12}V${v + 38}H176Z`} fill="var(--plate)" />
              <path d={`M184 ${v + 14}H206M184 ${v + 22}H216M184 ${v + 30}H210`} opacity={0.5} />
            </g>
          ))}
        </g>
      </g>
    )
  if (part === 'tools')
    return (
      <g stroke="currentColor" {...HAIR}>
        {[26, 64, 102, 140, 178].map((u) => (
          <g key={u}>
            <circle cx={u} cy={198} r={13} />
            <circle cx={u} cy={198} r={4} fill="currentColor" stroke="none" />
            <path d={`M${u} 211V${SIZE}`} opacity={0.6} />
          </g>
        ))}
        <g stroke={GOLD}>
          <circle cx={198} cy={84} r={20} />
          <circle cx={198} cy={84} r={6} fill={GOLD} stroke="none" />
          <path d={`M218 84H${SIZE}`} />
        </g>
      </g>
    )
  if (part === 'agents') {
    const mode = trial?.agents ?? 'four'
    const on = (i: number) => (mode === 'four' ? true : i === 0)
    return (
      <g stroke="currentColor" {...HAIR}>
        {[16, 62, 108, 154].map((u, i) => (
          <rect key={u} x={u} y={180} width={32} height={32} rx={6} className="transition-[fill,opacity] duration-500 motion-reduce:transition-none" fill={on(i) ? 'currentColor' : 'transparent'} opacity={on(i) ? 1 : 0.4} />
        ))}
        <path d="M32 226H198V130" opacity={mode === 'one' ? 0.3 : 0.8} />
        <rect x={178} y={76} width={42} height={42} rx={21} className="transition-[fill,opacity] duration-500 motion-reduce:transition-none" fill={mode === 'one' ? 'transparent' : 'currentColor'} opacity={mode === 'one' ? 0.4 : 1} />
      </g>
    )
  }
  const lit = trial ? trial.accepted : 18
  const runs = trial ? trial.runs : 18
  return (
    <g stroke="currentColor" {...HAIR}>
      {Array.from({ length: 18 }, (_, i) => {
        const at = 8 + (i % 9) * 21
        return (
          <rect
            key={i}
            x={i < 9 ? at : 196}
            y={i < 9 ? 196 : 176 - (i - 9) * 21}
            width={16}
            height={16}
            rx={2}
            className="transition-[fill,opacity] duration-300 motion-reduce:transition-none"
            style={{ transitionDelay: `${i * 28}ms` }}
            fill={i < lit ? 'currentColor' : 'transparent'}
            opacity={i < runs ? 1 : 0.2}
          />
        )
      })}
    </g>
  )
}

function Plate({ part, y, trial }: { part: PartId; y: number; trial?: Trial }): ReactElement {
  const gone = part !== 'you' && trial?.out.includes(part)
  const edge = part === 'you' ? GOLD : 'currentColor'
  const m = `matrix(.866 .5 -.866 .5 0 ${y})`
  return (
    <g>
      <rect width={SIZE} height={SIZE} rx={8} transform={m} stroke="currentColor" strokeDasharray="4 6" {...HAIR} opacity={gone ? 0.6 : 0} className="transition-opacity duration-500 motion-reduce:transition-none" />
      <g className="transition-[transform,opacity] duration-700 ease-[cubic-bezier(.2,.7,.1,1)] motion-reduce:transition-none" style={gone ? { transform: 'translate(-120px,-69px)', opacity: 0 } : undefined}>
        <g data-plate>
          <rect width={SIZE} height={SIZE} rx={8} transform={`matrix(.866 .5 -.866 .5 0 ${y + DEEP})`} fill="var(--plate)" stroke={edge} strokeOpacity={0.5} vectorEffect="non-scaling-stroke" />
          <rect width={SIZE} height={SIZE} rx={8} transform={m} fill="var(--plate)" fillOpacity={0.9} stroke={edge} vectorEffect="non-scaling-stroke" />
          <g transform={m} strokeWidth={1.5}><Drawing part={part} trial={trial} /></g>
        </g>
      </g>
    </g>
  )
}

/** One part on its own, for the list of weeks. */
export function Part({ part }: { part: PartId }): ReactElement {
  return (
    <svg viewBox={`${-HALF - 4} -4 ${HALF * 2 + 8} ${SIZE + DEEP + 8}`} aria-hidden className="block w-full">
      <Plate part={part} y={0} />
    </svg>
  )
}

const TOP = 6
const HIGH = SIZE + GAP * (PARTS.length - 1) + DEEP + TOP * 2

/** The whole system as an exploded drawing. The numbers beside the parts are those of the reference system. */
export function Blueprint({ trial }: { trial: Trial }): ReactElement {
  return (
    <div className="flex h-full min-h-0 justify-center">
      <div className="relative h-full" style={{ aspectRatio: `${HALF * 2 + 8} / ${HIGH}` }}>
        <svg viewBox={`${-HALF - 4} ${-TOP} ${HALF * 2 + 8} ${HIGH}`} aria-hidden className="block h-full w-full overflow-visible">
          {[...PARTS].reverse().map((p) => <Plate key={p.id} part={p.id} y={PARTS.indexOf(p) * GAP} trial={trial} />)}
          <path d={`M0 ${SIZE + DEEP}V${SIZE + GAP * 5}`} stroke="currentColor" strokeOpacity={0.45} vectorEffect="non-scaling-stroke" />
          <circle data-pulse r={5} cx={0} cy={SIZE + DEEP} fill={GOLD} opacity={0} />
        </svg>
        <ul className="absolute inset-0">
          {PARTS.map((p, i) => {
            const gone = p.id !== 'you' && trial.out.includes(p.id)
            return (
              <li key={p.id} data-label className={`absolute left-full flex -translate-y-1/2 items-center gap-2 whitespace-nowrap transition-opacity duration-500 motion-reduce:transition-none sm:gap-3 ${gone ? 'opacity-45' : ''}`} style={{ top: `${((TOP + SIZE / 2 + i * GAP) / HIGH) * 100}%` }}>
                <span aria-hidden className="h-px w-3 bg-current opacity-60 sm:w-7" />
                <span className={p.id === 'you' ? 'text-[color:var(--you)]' : ''}>
                  <span className={`block text-[15px] font-medium leading-tight sm:text-lg ${gone ? 'line-through' : ''}`}>{p.name}</span>
                  <span className="hidden text-[15px] leading-snug text-white/75 xl:block">{gone ? 'taken out' : p.spec}</span>
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
