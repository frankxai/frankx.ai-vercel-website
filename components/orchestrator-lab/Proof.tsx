'use client'

import type { ReactElement } from 'react'

import { ScrollScene } from '@/components/motion'
import { CONTEXT } from '@/data/orchestrator-lab'

/** One square for each run. Scrolling fills the accepted ones; without motion they are simply filled. */
export function Proof(): ReactElement {
  return (
    <ScrollScene
      start="top 82%"
      end="top 22%"
      timeline={(tl, root) => {
        root.querySelectorAll('[data-row]').forEach((row) => {
          const fills = row.querySelectorAll('[data-fill]')
          if (fills.length) tl.from(fills, { opacity: 0, scale: 0.2, stagger: 0.1, duration: 0.3, ease: 'none' })
        })
      }}
    >
      <dl>
        {CONTEXT.map((c) => (
          <div key={c.setup} data-row className="grid gap-x-12 gap-y-5 border-t border-white/30 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:py-11">
            <dt>
              <span className="block text-[1.75rem] font-semibold leading-tight tracking-[-0.035em] lg:text-4xl">{c.setup}</span>
              <span className="mt-3 block max-w-[30rem] text-pretty text-lg leading-relaxed text-white/85">{c.told}</span>
            </dt>
            <dd>
              <span aria-hidden className="grid grid-cols-9 gap-1.5 sm:grid-cols-[repeat(18,minmax(0,1fr))] sm:gap-2">
                {Array.from({ length: c.runs }, (_, i) => (
                  <span key={i} className="aspect-square rounded-[3px] border-2 border-white/45">
                    {i < c.accepted && <span data-fill className="-m-0.5 block h-[calc(100%+4px)] w-[calc(100%+4px)] rounded-[3px] bg-[#ff4a1c]" />}
                  </span>
                ))}
              </span>
              <span className="mt-4 block text-pretty text-xl leading-snug">
                <strong className="font-semibold tabular-nums text-[#ff7a55]">{c.accepted} of {c.runs}.</strong> {c.result}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </ScrollScene>
  )
}
