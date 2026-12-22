'use client'

import { useEffect, useRef } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { getImageProps } from 'next/image'

import { ScrollScene } from '@/components/motion'
import { WEEKS } from '@/data/orchestrator-lab'

const LAYERS = [1, 2, 3, 4].map((n) => {
  const { props: wide } = getImageProps({ src: `/images/orchestrator-lab/desk-${n}-wide.webp`, alt: '', width: 2400, height: 1350, sizes: '(max-aspect-ratio: 16/9) 178vh, 100vw', quality: 75 })
  const { props: tall } = getImageProps({ src: `/images/orchestrator-lab/desk-${n}-tall.webp`, alt: '', width: 1094, height: 1350, sizes: '100vw', quality: 75 })
  return { n, wide, tall }
})

/** Which photograph belongs to the opening words, to each of the six weeks, and to the empty room at the end. */
const LAYER_OF_STEP = [0, 0, 1, 1, 2, 2, 3, 3]

/**
 * The page's set piece: one desk, photographed four times from the same tripod, from a crowded night
 * to an empty morning. Scrolling is the clock. The words scroll normally over a sticky picture, so
 * nothing is pinned and no text is animated.
 */
export function Desk({ children }: { children: ReactNode }): ReactElement {
  const root = useRef<HTMLDivElement>(null)

  // Without motion the four photographs still change with the weeks, but at once.
  useEffect(() => {
    const el = root.current
    if (!el || !window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const layers = [...el.querySelectorAll<HTMLElement>('[data-layer]')]
    const steps = [...el.querySelectorAll<HTMLElement>('[data-step]')]
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const on = LAYER_OF_STEP[steps.indexOf(entry.target as HTMLElement)]
          layers.forEach((l, i) => { l.style.opacity = i <= on ? '1' : '0' })
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    steps.forEach((s) => seen.observe(s))
    return () => seen.disconnect()
  }, [])

  return (
    <div ref={root} data-desk>
      {/* The site shell hides sideways overflow, which also switches off `position: sticky`. Clipping does the same job without that. */}
      <style>{'body:has([data-desk]),#main:has([data-desk]){overflow:visible;overflow-x:clip}'}</style>
      <ScrollScene
        start="top top"
        end="bottom bottom"
        scrub={0.6}
        className="relative"
        timeline={(tl, scene) => {
          const [, dawn, sunrise, morning] = scene.querySelectorAll('[data-layer]')
          // Six stretches of scroll, one from each step to the next, and a short one to look at the empty room.
          tl.to(dawn, { opacity: 1, duration: 1.2, ease: 'none' }, 0.9)
            .to(sunrise, { opacity: 1, duration: 1.3, ease: 'none' }, 2.8)
            .to(morning, { opacity: 1, duration: 1.1, ease: 'none' }, 4.5)
            .to(scene.querySelectorAll('[data-shade]'), { opacity: 0.15, duration: 0.6, ease: 'none' }, 6.1)
            .fromTo(scene.querySelector('[data-room]'), { scale: 1.09 }, { scale: 1, duration: 6.9, ease: 'none' }, 0)
            .fromTo(scene.querySelector('[data-rail]'), { scaleY: 0 }, { scaleY: 1, duration: 6, ease: 'none' }, 0)
        }}
      >
        <div className="sticky top-0 h-[100svh] overflow-hidden" aria-hidden>
          <div data-room className="absolute inset-x-0 top-0 h-[66svh] origin-[70%_60%] lg:h-full">
            {LAYERS.map(({ n, wide, tall }) => (
              <picture key={n} data-layer className="absolute inset-0" style={{ opacity: n === 1 ? 1 : 0 }}>
                <source media="(min-width: 1024px)" srcSet={wide.srcSet} sizes={wide.sizes} />
                <img {...tall} alt="" width={1094} height={1350} loading="lazy" decoding="async" className="h-full w-full object-cover object-[50%_40%] lg:object-[62%_50%]" />
              </picture>
            ))}
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-void from-[36%] via-void/60 via-[50%] to-transparent to-[72%] lg:hidden" />
          <div data-shade className="absolute inset-0 hidden bg-gradient-to-r from-void/90 via-void/55 via-35% to-transparent to-65% lg:block" />
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-void to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-void to-transparent" />
          <div className="absolute inset-y-[22%] left-6 hidden w-px bg-white/20 sm:left-10 lg:left-14 lg:block xl:left-20">
            <div data-rail className="h-full w-px origin-top bg-[#e9b65a]" />
          </div>
        </div>

        <div className="relative -mt-[100svh] px-6 sm:px-10 lg:px-14 xl:px-20">
          <div data-step className="flex min-h-[100svh] flex-col justify-end pb-[12svh] lg:justify-center lg:pb-0 lg:pl-12">{children}</div>
          <ol>
            {WEEKS.map((w, i) => (
              <li key={w.name} data-step className="flex min-h-[100svh] flex-col justify-end pb-[12svh] lg:justify-center lg:pb-0 lg:pl-12">
                <p className="text-[15px] font-medium text-[#f0c274]">Week {i + 1}, {w.date}</p>
                <h3 className="mt-3 max-w-xl font-display text-[2.1rem] font-semibold leading-[1.05] tracking-[-0.03em] text-white text-balance sm:text-5xl">{w.title}</h3>
                <p className="mt-4 max-w-[29rem] text-pretty text-[17px] leading-relaxed text-white/90 lg:mt-6 lg:text-lg lg:leading-relaxed">{w.learn}</p>
                <p className="mt-4 max-w-[29rem] text-pretty text-[15px] leading-relaxed text-white/75 lg:mt-6">
                  You leave with <span className="text-white">{w.leave.charAt(0).toLowerCase() + w.leave.slice(1)}</span>.
                </p>
              </li>
            ))}
          </ol>
          <div data-step aria-hidden className="h-[45svh] lg:h-[90svh]" />
        </div>
      </ScrollScene>
    </div>
  )
}
