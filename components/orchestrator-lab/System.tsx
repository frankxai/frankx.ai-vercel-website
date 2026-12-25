'use client'

import { useRef, useState } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'

import { TRIALS } from '@/data/orchestrator-lab'
import { Blueprint } from './Blueprint'

/**
 * The first two screens share one drawing. It stays in place while the text moves from what the Lab is
 * to what the ablation study measured when a layer is removed.
 */
export function System({ intro, title, note }: { intro: ReactNode; title: ReactNode; note: ReactNode }): ReactElement {
  const [picked, setPicked] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const trial = TRIALS[picked]

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      // The parts settle into the stack once, then a signal from you runs down it.
      gsap.from('[data-plate]', { y: (i: number) => (i - 5) * 26 - 30, duration: 1.3, ease: 'power3.out', stagger: 0.05 })
      gsap.timeline({ repeat: -1, repeatDelay: 1.6, delay: 1.4 })
        .set('[data-pulse]', { opacity: 1, attr: { cy: 249 } })
        .to('[data-pulse]', { attr: { cy: 740 }, duration: 2.6, ease: 'power1.inOut' })
        .to('[data-pulse]', { opacity: 0, duration: 0.3 })
    },
    { scope: root },
  )

  return (
    <div ref={root} className="mx-auto grid max-w-[1440px] px-5 [--plate:#0f1012] [--you:#f0c274] sm:px-10 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] lg:gap-x-10 xl:px-16">
      <div className="pb-10 pt-28 lg:flex lg:min-h-[min(100svh,60rem)] lg:flex-col lg:justify-center lg:pb-16 lg:pt-24">{intro}</div>

      <div className="sticky top-16 z-10 h-[46svh] min-h-[19rem] bg-void py-5 pr-[5.5rem] max-lg:-mx-5 max-lg:border-b max-lg:border-white/15 max-lg:px-5 max-lg:pr-[6.5rem] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-[calc(100svh-4rem)] lg:max-h-[56rem] lg:bg-transparent lg:py-10 xl:pr-[13rem]">
        <Blueprint trial={trial} />
      </div>

      <div id="blueprint" className="scroll-mt-16 pb-20 pt-12 max-lg:scroll-mt-[calc(46svh+4rem)] lg:flex lg:min-h-[min(100svh,60rem)] lg:flex-col lg:justify-center lg:py-24">
        {title}
        <p className="mt-6 max-w-[35rem] text-pretty text-lg leading-relaxed text-white/85">We ran an ablation study on the reference system you start from: remove one layer, repeat the same work, compare the results. The task is weekly accounts receivable, with six test cases and three runs each, graded by code.</p>
        <div aria-live="polite" className="mt-9 min-h-[11rem] lg:min-h-[9rem]">
          <p className="text-balance text-[2.1rem] font-medium leading-[1.05] tracking-[-0.04em] lg:text-[3rem]">{trial.says}</p>
          <p className="mt-4 max-w-[33rem] text-pretty text-lg leading-relaxed text-white/85">{trial.text}</p>
        </div>
        <fieldset className="mt-7 max-w-[35rem] border-b border-white/20">
          <legend className="sr-only">Choose a configuration</legend>
          {TRIALS.map((t, i) => (
            <label key={t.id} className="flex min-h-[52px] cursor-pointer items-center gap-4 border-t border-white/20 text-lg transition-colors duration-150 hover:text-white has-[:checked]:font-medium has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-white">
              <input type="radio" name="trial" checked={i === picked} onChange={() => setPicked(i)} className="peer sr-only" />
              <span aria-hidden className="h-3 w-3 shrink-0 rounded-full border border-white/70 peer-checked:border-white peer-checked:bg-white" />
              <span className="flex-1">{t.name}</span>
              <span className="tabular-nums text-white/75">{t.accepted} of {t.runs}</span>
            </label>
          ))}
        </fieldset>
        {note}
      </div>
    </div>
  )
}
