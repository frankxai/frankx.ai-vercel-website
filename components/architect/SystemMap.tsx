'use client'

import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'

import { WHO_LABEL } from '@/lib/architect/blueprint-text'

import styles from './SystemMap.module.css'

export type MapPart = { name?: string; who?: 'person' | 'software' | 'agent'; job?: string }

const LANES = ['person', 'agent', 'software'] as const
const MARK = {
  person: 'bg-white',
  agent: 'rounded-full bg-emerald-400',
  software: 'border-[1.5px] border-white/80',
} as const
const STEP_MS = 2600
const CONTROL =
  'inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/85 transition-colors hover:border-white/40 hover:text-white disabled:opacity-40 disabled:hover:border-white/15 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300'

const laneOf = (part: MapPart) => Math.max(0, LANES.indexOf(part.who ?? 'software'))

/** Curves through the centres of the cells. One unit is one cell, so the drawing stretches with the grid. */
function wires(parts: readonly MapPart[], across: boolean) {
  return parts.slice(1).map((part, i) => {
    const from = [i + 0.5, laneOf(parts[i]) + 0.5]
    const to = [i + 1.5, laneOf(part) + 0.5]
    const mid = i + 1
    const at = (along: number, over: number) => (across ? `${along} ${over}` : `${over} ${along}`)
    return `M${at(from[0], from[1])} C${at(mid, from[1])} ${at(mid, to[1])} ${at(to[0], to[1])}`
  })
}

/**
 * The plan as a picture: a lane for each kind of worker, the steps in order, and the work moving through them.
 * It plays once when it comes into view. Every step can also be opened by hand.
 */
export function SystemMap({ parts, label, growing = false }: { parts: readonly MapPart[]; label: string; growing?: boolean }) {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const frame = useRef<HTMLElement>(null)
  const last = parts.length - 1
  const active = growing ? last : Math.min(step, last)

  useEffect(() => {
    const element = frame.current
    if (!element || growing || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setPlaying(true)
        observer.disconnect()
      },
      { threshold: 0.5 },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [growing])

  useEffect(() => {
    if (!playing || growing) return
    const timer = window.setTimeout(() => (active < last ? setStep(active + 1) : setPlaying(false)), STEP_MS)
    return () => window.clearTimeout(timer)
  }, [playing, growing, active, last])

  if (!parts.length) return null

  const go = (to: number) => {
    setPlaying(false)
    setStep(to)
  }
  const toggle = () => {
    if (!playing && active === last) setStep(0)
    setPlaying(!playing)
  }
  const state = (i: number) => (i === active ? 'active' : i < active ? 'done' : 'ahead')
  const current = parts[active]

  return (
    <figure ref={frame} aria-label={label} className="min-w-0">
      <div className={styles.frame}>
        <div
          className={styles.board}
          data-fit={parts.length > 4 ? 'long' : 'short'}
          data-moving={playing || growing}
          style={{ '--steps': parts.length } as CSSProperties}
        >
          {LANES.map((who, lane) => (
            <span key={`band-${who}`} aria-hidden className={styles.band} data-lane={lane} style={{ '--lane': lane } as CSSProperties} />
          ))}
          {LANES.map((who, lane) => (
            <span key={who} aria-hidden className={styles.lane} style={{ '--lane': lane } as CSSProperties}>
              <span className={`h-2.5 w-2.5 shrink-0 ${MARK[who]}`} />
              {WHO_LABEL[who]}
            </span>
          ))}
          {(['down', 'across'] as const).map(direction => (
            <svg
              key={direction}
              aria-hidden
              className={`${styles.wires} ${styles[direction]}`}
              viewBox={direction === 'across' ? `0 0 ${parts.length} 3` : `0 0 3 ${parts.length}`}
              preserveAspectRatio="none"
            >
              {wires(parts, direction === 'across').map((d, i) => (
                <path key={i} d={d} className={styles.wire} data-state={state(i + 1)} />
              ))}
            </svg>
          ))}
          {parts.map((part, i) => (
            <div key={i} className={styles.cell} style={{ '--step': i, '--lane': laneOf(part) } as CSSProperties}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === active ? 'step' : undefined}
                className={styles.node}
                data-state={state(i)}
              >
                <span className="sr-only">Step {i + 1}, {part.who ? WHO_LABEL[part.who] : ''}: </span>
                <span className={styles.name}>{part.name}</span>
              </button>
            </div>
          ))}
        </div>
      </div>
      <figcaption className="mt-5 flex items-start justify-between gap-5 border-t border-white/10 pt-5">
        <div className="min-h-[7rem] min-w-0 sm:min-h-[5.5rem]">
          <p className="text-sm text-white/65">
            Step {active + 1} of {parts.length}
            {current.who ? `, ${WHO_LABEL[current.who].toLowerCase()}` : ''}
          </p>
          <p className="mt-1 max-w-[52ch] text-base leading-7 text-white/85">
            {current.name ? <strong className="font-semibold text-white">{current.name}. </strong> : null}
            {current.job}
          </p>
        </div>
        {growing ? null : (
          <div className="flex shrink-0 gap-2 print:hidden">
            <button type="button" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous step" className={`${CONTROL} hidden sm:inline-flex`}>
              <ChevronLeft className="h-4 w-4" aria-hidden />
            </button>
            <button type="button" onClick={toggle} aria-label={playing ? 'Pause' : 'Play the steps'} className={CONTROL}>
              {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
            </button>
            <button type="button" onClick={() => go(active + 1)} disabled={active === last} aria-label="Next step" className={`${CONTROL} hidden sm:inline-flex`}>
              <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
        )}
      </figcaption>
    </figure>
  )
}
