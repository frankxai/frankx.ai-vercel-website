'use client'

import { useRef, useState } from 'react'
import type { KeyboardEvent, ReactElement } from 'react'
import Image from 'next/image'

import { JOBS } from '@/data/orchestrator-lab'
import { trackEvent } from '@/lib/analytics'
import { JOB_EVENT } from './CallForm'

/** The reader picks the job that keeps landing on their desk, and takes it to the call. */
export function Jobs(): ReactElement {
  const [at, setAt] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const job = JOBS[at]

  const choose = (i: number) => {
    setAt(i)
    trackEvent('orchestrator_lab_job_viewed', { job: JOBS[i].id })
  }

  const move = (e: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!by) return
    e.preventDefault()
    const next = (at + by + JOBS.length) % JOBS.length
    choose(next)
    tabs.current[next]?.focus()
  }

  return (
    <div>
      <div role="tablist" aria-label="Jobs you could hand over" onKeyDown={move} className="-mx-6 flex gap-2.5 overflow-x-auto px-6 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
        {JOBS.map((j, i) => (
          <button
            key={j.id}
            ref={(el) => { tabs.current[i] = el }}
            type="button"
            role="tab"
            id={`job-tab-${j.id}`}
            aria-selected={i === at}
            aria-controls="job-panel"
            tabIndex={i === at ? 0 : -1}
            onClick={() => choose(i)}
            className={`min-h-12 shrink-0 rounded-full border px-6 text-base font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#f0c274] ${
              i === at ? 'border-[#e9b65a] bg-[#e9b65a] text-[#171107]' : 'border-white/20 text-white hover:border-white/45'
            }`}
          >
            {j.name}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="job-panel" aria-labelledby={`job-tab-${job.id}`} className="mt-8 grid overflow-hidden rounded-[20px] bg-[#131315] lg:grid-cols-[1.35fr_1fr]">
        <div className="relative aspect-[3/2] lg:aspect-auto lg:min-h-[38rem]">
          {JOBS.map((j, i) => (
            <Image
              key={j.id}
              src={`/images/orchestrator-lab/job-${j.id}.webp`}
              alt={i === at ? j.alt : ''}
              fill
              sizes="(min-width: 1024px) 58vw, 100vw"
              className={`object-cover transition-opacity duration-500 ease-out motion-reduce:transition-none ${i === at ? 'opacity-100' : 'opacity-0'}`}
            />
          ))}
        </div>
        <div className="flex flex-col justify-center p-7 sm:p-10 xl:p-14">
          <dl className="space-y-7">
            <div>
              <dt className="text-sm text-white/60">Today</dt>
              <dd className="mt-1.5 text-pretty text-xl leading-snug text-white sm:text-2xl sm:leading-snug">{job.now}</dd>
            </div>
            <div>
              <dt className="text-sm text-white/60">What you build in the lab</dt>
              <dd className="mt-1.5 text-pretty text-[17px] leading-relaxed text-white/85">{job.build}</dd>
            </div>
            <div>
              <dt className="text-sm text-[#f0c274]">What stays yours</dt>
              <dd className="mt-1.5 text-pretty text-[17px] leading-relaxed text-white">{job.yours}</dd>
            </div>
          </dl>
          <a
            href="#call"
            onClick={() => {
              window.dispatchEvent(new CustomEvent(JOB_EVENT, { detail: job.brief }))
              trackEvent('orchestrator_lab_job_taken', { job: job.id })
            }}
            className="mt-10 inline-flex min-h-12 w-fit items-center rounded-full border border-white/25 px-7 text-base font-medium text-white outline-none transition-[background-color,border-color] duration-150 hover:border-white/50 hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-[#f0c274]"
          >
            Take this one to the call
          </a>
        </div>
      </div>
    </div>
  )
}
