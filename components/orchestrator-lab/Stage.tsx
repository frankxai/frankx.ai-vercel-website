'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent, ReactElement, ReactNode } from 'react'
import { getImageProps } from 'next/image'
import { Pause, Play, Volume2, VolumeX } from 'lucide-react'

import { PHASES, RUN_SECONDS, VOICES } from '@/data/orchestrator-lab'
import { trackEvent } from '@/lib/analytics'
import { damp, strike } from './sound'

/** Where each fork stands in the two renders: [centre x, tip y], percent of the frame. */
const WIDE = [[45.2, 50.3], [51.6, 53.8], [58, 57.7], [64.5, 61.8], [71, 66.5], [77.7, 71.4], [90.7, 80.9]]
const TALL = [[12.9, 57.6], [23.2, 60.6], [33.7, 63.8], [44.3, 67.3], [55, 71.2], [65.9, 75.5], [87.4, 83.5]]

const YOU = VOICES.length - 1
const REST = VOICES.map((_, i) => (i === YOU ? 0.55 : 0))
const SPEED = 2.6
/** The studio floor fades into the page. */
const FADE = '[mask-image:linear-gradient(to_bottom,black_84%,transparent_99%)]'
const WIDE_QUERY = '(min-width: 1024px)'

const { props: wideBase } = getImageProps({ src: '/images/orchestrator-lab/wide-base.webp', alt: '', width: 2400, height: 1350, sizes: '(min-width: 1760px) 1760px, 100vw', quality: 75, loading: 'eager' })
const { props: tallBase } = getImageProps({ src: '/images/orchestrator-lab/tall-base.webp', alt: '', width: 1080, height: 1188, sizes: '(min-width: 560px) 560px, 100vw', quality: 75, loading: 'eager' })

/**
 * The page's one set piece. Each fork was lit alone in a separate studio render; stacking those
 * renders with `screen` and changing only their opacity relights the scene without WebGL.
 */
export function Stage({ children }: { children: ReactNode }): ReactElement {
  const lights = useRef<(HTMLElement | null)[]>([])
  const bars = useRef<(HTMLElement | null)[]>([])
  const playhead = useRef<HTMLDivElement>(null)
  const level = useRef<number[]>(VOICES.map(() => 0))
  const target = useRef<number[]>([...REST])
  const frame = useRef(0)
  const last = useRef(0)
  const run = useRef<{ from: number; sounded: Set<number> } | null>(null)
  const step = useRef<(now: number) => void>(() => {})
  const soundOn = useRef(true)

  const [phase, setPhase] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [sound, setSound] = useState(true)
  const [loadLights, setLoadLights] = useState(false)

  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const wake = useCallback(() => {
    if (!frame.current) frame.current = requestAnimationFrame((n) => step.current(n))
  }, [])

  useEffect(() => {
    step.current = (now) => {
      frame.current = 0
      // Fades follow the clock, so they last as long on a slow phone as on a 120 Hz screen.
      const dt = Math.min(200, last.current ? now - last.current : 16)
      last.current = now
      const rise = 1 - Math.exp(-dt / 65)
      const fall = 1 - Math.exp(-dt / 270)
      const r = run.current
      if (r) {
        const t = ((now - r.from) / 1000) * SPEED
        VOICES.forEach((v, i) => {
          const on = t >= v.start && t < v.end
          target.current[i] = on ? 1 : 0
          if (on && !r.sounded.has(i)) {
            r.sounded.add(i)
            if (soundOn.current) strike(v.hz, i === YOU ? 3.4 : Math.max(0.7, (v.end - v.start) / SPEED))
          }
        })
        setPhase(PHASES.reduce((last, p, i) => (t >= p.from ? i : last), 0))
        if (playhead.current) playhead.current.style.transform = `translateX(${Math.min(100, (t / RUN_SECONDS) * 100)}%)`
        if (t >= RUN_SECONDS) {
          run.current = null
          target.current = VOICES.map((_, i) => (i === YOU ? 1 : 0))
          setPlaying(false)
        }
      }
      const still = calm()
      let moving = Boolean(run.current)
      level.current = level.current.map((v, i) => {
        const goal = target.current[i]
        const next = still || Math.abs(goal - v) < 0.004 ? goal : v + (goal - v) * (goal > v ? rise : fall)
        if (next !== goal) moving = true
        const light = lights.current[i]
        const bar = bars.current[i]
        if (light) light.style.opacity = String(next)
        if (bar) bar.style.opacity = String(0.34 + 0.66 * next)
        return next
      })
      if (moving) wake()
      else last.current = 0
    }
  }, [wake])

  // The light renders wait until the page itself has loaded.
  useEffect(() => {
    const start = () => setLoadLights(true)
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => {
      window.removeEventListener('load', start)
      cancelAnimationFrame(frame.current)
      frame.current = 0
      damp()
    }
  }, [])

  // One sweep across the forks on arrival, ending on yours.
  useEffect(() => {
    if (!loadLights) return
    let cancelled = false
    const timers: number[] = []
    const images = lights.current.map((el) => el?.querySelector('img')).filter((i): i is HTMLImageElement => Boolean(i))
    void Promise.allSettled(images.map((i) => i.decode())).then(() => {
      if (cancelled || run.current) return
      if (calm()) {
        wake()
        return
      }
      VOICES.forEach((_, i) => {
        timers.push(
          window.setTimeout(() => {
            if (run.current) return
            target.current = VOICES.map((__, j) => (j === i ? 0.9 : 0))
            if (i === YOU) target.current = [...REST]
            wake()
          }, 130 * i),
        )
      })
    })
    return () => {
      cancelled = true
      timers.forEach(clearTimeout)
    }
  }, [loadLights, wake])

  const rest = () => {
    if (run.current) return
    target.current = [...REST]
    wake()
  }

  const follow = (e: PointerEvent<HTMLDivElement>) => {
    if (run.current || e.pointerType !== 'mouse') return
    const box = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - box.left) / box.width) * 100
    const spots = window.matchMedia(WIDE_QUERY).matches ? WIDE : TALL
    target.current = spots.map(([fx], i) => Math.max(REST[i], 0.85 * Math.exp(-(((x - fx) / 5) ** 2))))
    wake()
  }

  const touch = (i: number) => {
    if (run.current) return
    if (sound) strike(VOICES[i].hz)
    level.current[i] = 1
    target.current = [...REST]
    target.current[i] = Math.max(REST[i], 0.35)
    wake()
  }

  const toggle = () => {
    if (run.current) {
      run.current = null
      damp()
      setPlaying(false)
      setPhase(-1)
      if (playhead.current) playhead.current.style.transform = 'translateX(0)'
      rest()
      return
    }
    run.current = { from: performance.now(), sounded: new Set() }
    setPlaying(true)
    trackEvent('orchestrator_lab_run_played', { sound })
    wake()
  }

  const toggleSound = () => {
    if (sound) damp()
    soundOn.current = !sound
    setSound(!sound)
  }

  return (
    <section className="relative overflow-hidden border-b border-white/[0.07]">
      <div className="relative mx-auto max-w-[1760px]">
        <div className="relative z-10 px-6 pt-28 sm:px-10 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:top-0 lg:px-14 lg:pt-[clamp(6rem,8.6vw,10rem)] xl:px-20 [&_a]:pointer-events-auto">
          {children}
        </div>

        <div
          className="relative mx-auto mt-2 aspect-[10/11] w-full max-w-[560px] lg:mt-0 lg:aspect-video lg:max-w-none"
          onPointerMove={follow}
          onPointerLeave={rest}
        >
          <picture className={`absolute inset-0 mix-blend-screen ${FADE}`}>
            <source media={WIDE_QUERY} srcSet={wideBase.srcSet} sizes={wideBase.sizes} />
            <img {...tallBase} alt="Six steel tuning forks on a black base, rising towards a taller gold fork that stands alone." width={1080} height={1188} fetchPriority="high" className="h-full w-full" />
          </picture>
          {loadLights &&
            VOICES.map((v, i) => (
              <picture key={v.id} ref={(el) => { lights.current[i] = el }} className={`pointer-events-none absolute inset-0 mix-blend-screen ${FADE}`} style={{ opacity: 0 }}>
                <source media={WIDE_QUERY} srcSet={`/images/orchestrator-lab/wide-${i}.webp`} />
                <img src={`/images/orchestrator-lab/tall-${i}.webp`} alt="" width={1080} height={1188} decoding="async" className="h-full w-full" />
              </picture>
            ))}
          <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden w-[12%] bg-gradient-to-l from-void to-transparent sm:max-lg:block min-[1760px]:block min-[1760px]:w-[5%]" />
          <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 hidden w-[12%] bg-gradient-to-r from-void to-transparent sm:max-lg:block min-[1760px]:block min-[1760px]:w-[5%]" />
          {VOICES.map((v, i) => (
            <button
              key={v.id}
              type="button"
              onClick={() => touch(i)}
              onFocus={() => { if (!run.current) { target.current[i] = 0.85; wake() } }}
              onBlur={rest}
              aria-label={v.name === 'Write' ? `Sound the fork for writer ${i}` : `Sound the fork for ${v.name.toLowerCase()}`}
              style={{ '--tx': `${TALL[i][0]}%`, '--th': `${TALL[i][1] - 24}%`, '--wx': `${WIDE[i][0]}%`, '--wh': `${WIDE[i][1] - 9}%` } as CSSProperties}
              className="absolute bottom-[24%] left-[var(--tx)] touch-manipulation flex h-[var(--th)] w-[10.4%] -translate-x-1/2 cursor-pointer items-end justify-center rounded-lg pb-[3%] outline-none focus-visible:ring-2 focus-visible:ring-[#f0c274] lg:bottom-[9%] lg:left-[var(--wx)] lg:h-[var(--wh)] lg:w-[6.4%] lg:pb-[1.7%]"
            >
              <span className={`text-[11px] font-medium sm:text-[13px] ${i === YOU ? 'text-[#f0c274]' : 'text-white/60'}`}>{v.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="relative z-10 mx-auto -mt-16 max-w-[1760px] px-6 pb-14 sm:px-10 lg:mt-0 xl:mt-[-6.6%] lg:px-14 lg:pb-16 xl:px-20">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <button
            type="button"
            onClick={toggle}
            className="inline-flex min-h-12 items-center gap-3 rounded-full border border-white/20 bg-white/[0.04] pl-5 pr-6 text-[15px] font-medium text-white outline-none transition-[background-color,transform] duration-150 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#f0c274] active:scale-[0.98]"
          >
            {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
            {playing ? 'Stop' : phase === PHASES.length - 1 ? 'Play it again' : 'Play a real run'}
          </button>
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={sound}
            className="inline-flex min-h-12 items-center gap-2 rounded-full px-2 text-sm text-white/65 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-[#f0c274]"
          >
            {sound ? <Volume2 className="h-4 w-4" aria-hidden /> : <VolumeX className="h-4 w-4" aria-hidden />}
            {sound ? 'Sound on' : 'Sound off'}
          </button>
          <p aria-live="polite" className="min-h-[3.25rem] w-full text-[17px] leading-relaxed text-white/85 lg:mt-[clamp(0.5rem,1.6vw,2rem)] lg:min-h-0">
            {phase < 0 ? 'Six agents write a client letter. Recorded on 22 December 2026, played 2.6 times faster.' : PHASES[phase].text}
            {phase === PHASES.length - 1 && (
              <a href="#letter" className="ml-2 inline-block text-[#f0c274] underline decoration-[#f0c274]/40 underline-offset-4 outline-none hover:decoration-[#f0c274] focus-visible:ring-2 focus-visible:ring-[#f0c274]">
                Find it
              </a>
            )}
          </p>
        </div>

        <div
          role="img"
          aria-label="Timeline of the run. Plan takes 16 seconds. Three writers work together for 3 seconds. Join takes 8 seconds and check takes 7. Then it is your turn."
          className="relative mt-6 grid grid-cols-[3.25rem_1fr] gap-x-4 lg:grid-cols-[4.5rem_1fr]"
        >
          <div className="space-y-[7px]">
            {VOICES.map((v, i) => (
              <div key={v.id} className={`flex h-4 items-center text-xs ${i === YOU ? 'text-[#f0c274]' : 'text-white/60'}`}>{v.name}</div>
            ))}
          </div>
          <div className="relative space-y-[7px] overflow-hidden">
            {VOICES.map((v, i) => (
              <div key={v.id} className="relative h-4">
                <div className="absolute inset-x-0 top-1/2 h-px bg-white/[0.09]" />
                <div
                  ref={(el) => { bars.current[i] = el }}
                  className={`absolute inset-y-0 rounded-[3px] ${i === YOU ? 'bg-[#f0c274]' : 'bg-[#dcdde2]'}`}
                  style={{ left: `${(v.start / RUN_SECONDS) * 100}%`, width: `calc(${((v.end - v.start) / RUN_SECONDS) * 100}% - 3px)`, opacity: 0.34 }}
                />
              </div>
            ))}
            <div ref={playhead} className={`absolute inset-0 border-l border-[#f0c274] ${playing ? 'motion-reduce:hidden' : 'invisible'}`} aria-hidden />
          </div>
        </div>
      </div>
    </section>
  )
}
