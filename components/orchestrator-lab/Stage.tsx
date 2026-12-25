'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent, ReactElement, ReactNode } from 'react'
import { getImageProps } from 'next/image'

import { VOICES } from '@/data/orchestrator-lab'
import { damp, strike } from './sound'

/** Where each fork stands in the two renders: [centre x, tip y], percent of the frame. */
const WIDE = [[45.2, 50.3], [51.6, 53.8], [58, 57.7], [64.5, 61.8], [71, 66.5], [77.7, 71.4], [90.7, 80.9]]
const TALL = [[12.9, 57.6], [23.2, 60.6], [33.7, 63.8], [44.3, 67.3], [55, 71.2], [65.9, 75.5], [87.4, 83.5]]

const YOU = VOICES.length - 1
const REST = VOICES.map((_, i) => (i === YOU ? 0.55 : 0))
/** The studio floor fades into the page. */
const FADE = '[mask-image:linear-gradient(to_bottom,black_84%,transparent_99%)]'
const WIDE_QUERY = '(min-width: 1024px)'

const { props: wideBase } = getImageProps({ src: '/images/orchestrator-lab/wide-base.webp', alt: '', width: 2400, height: 1350, sizes: '(min-width: 1760px) 1760px, 100vw', quality: 75, loading: 'lazy' })
const { props: tallBase } = getImageProps({ src: '/images/orchestrator-lab/tall-base.webp', alt: '', width: 1080, height: 1188, sizes: '(min-width: 560px) 560px, 100vw', quality: 75, loading: 'lazy' })

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * The forks a reader can sound. Each fork was lit alone in a separate studio render; stacking those
 * renders with `screen` and changing only their opacity relights the scene without WebGL.
 */
export function Stage({ children }: { children: ReactNode }): ReactElement {
  const root = useRef<HTMLElement>(null)
  const lights = useRef<(HTMLElement | null)[]>([])
  const level = useRef<number[]>(VOICES.map(() => 0))
  const target = useRef<number[]>([...REST])
  const frame = useRef(0)
  const last = useRef(0)
  const step = useRef<(now: number) => void>(() => {})
  const [loadLights, setLoadLights] = useState(false)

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
      const still = calm()
      let moving = false
      level.current = level.current.map((v, i) => {
        const goal = target.current[i]
        const next = still || Math.abs(goal - v) < 0.004 ? goal : v + (goal - v) * (goal > v ? rise : fall)
        if (next !== goal) moving = true
        const light = lights.current[i]
        if (light) light.style.opacity = String(next)
        return next
      })
      if (moving) wake()
      else last.current = 0
    }
  }, [wake])

  // The light renders wait until the forks are close.
  useEffect(() => {
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      setLoadLights(true)
      near.disconnect()
    }, { rootMargin: '300px 0px' })
    if (root.current) near.observe(root.current)
    return () => {
      near.disconnect()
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
      if (cancelled) return
      if (calm()) {
        wake()
        return
      }
      VOICES.forEach((_, i) => {
        timers.push(
          window.setTimeout(() => {
            target.current = i === YOU ? [...REST] : VOICES.map((__, j) => (j === i ? 0.9 : 0))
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
    target.current = [...REST]
    wake()
  }

  const follow = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const box = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - box.left) / box.width) * 100
    const spots = window.matchMedia(WIDE_QUERY).matches ? WIDE : TALL
    target.current = spots.map(([fx], i) => Math.max(REST[i], 0.85 * Math.exp(-(((x - fx) / 5) ** 2))))
    wake()
  }

  const touch = (i: number) => {
    strike(VOICES[i].hz)
    level.current[i] = 1
    target.current = [...REST]
    target.current[i] = Math.max(REST[i], 0.35)
    wake()
  }

  return (
    <section ref={root} className="relative overflow-hidden bg-void">
      <div className="relative mx-auto max-w-[1760px]">
        <div className="relative z-10 px-6 pt-20 sm:px-10 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:top-0 lg:px-14 lg:pt-[clamp(5rem,7vw,8rem)] xl:px-20 [&_a]:pointer-events-auto">
          {children}
        </div>

        <div
          className="relative mx-auto mt-2 aspect-[10/11] w-full max-w-[560px] lg:mt-0 lg:aspect-video lg:max-w-none"
          onPointerMove={follow}
          onPointerLeave={rest}
        >
          <picture className={`absolute inset-0 mix-blend-screen ${FADE}`}>
            <source media={WIDE_QUERY} srcSet={wideBase.srcSet} sizes={wideBase.sizes} />
            <img {...tallBase} alt="Six steel tuning forks on a black base, rising towards a taller gold fork that stands alone." width={1080} height={1188} className="h-full w-full" />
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
              onFocus={() => { target.current[i] = 0.85; wake() }}
              onBlur={rest}
              aria-label={v.name === 'Write' ? `Sound the fork for writer ${i}` : `Sound the fork for ${v.name.toLowerCase()}`}
              style={{ '--tx': `${TALL[i][0]}%`, '--th': `${TALL[i][1] - 24}%`, '--wx': `${WIDE[i][0]}%`, '--wh': `${WIDE[i][1] - 9}%` } as CSSProperties}
              className="absolute bottom-[24%] left-[var(--tx)] touch-manipulation flex h-[var(--th)] w-[10.4%] -translate-x-1/2 cursor-pointer items-end justify-center rounded-lg pb-[3%] outline-none focus-visible:ring-2 focus-visible:ring-[#f0c274] lg:bottom-[9%] lg:left-[var(--wx)] lg:h-[var(--wh)] lg:w-[6.4%] lg:pb-[1.7%]"
            >
              <span className={`text-[13px] font-medium sm:text-[15px] ${i === YOU ? 'text-[#f0c274]' : 'text-white/80'}`}>{v.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
