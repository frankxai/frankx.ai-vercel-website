'use client'

import { ArrowRight } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'

import { trackEvent } from '@/lib/analytics'
import { saveIntake } from '@/lib/architect/intake'
import { MAX_ENTRY_CHARS } from '@/lib/architect/schema'

import { EXAMPLE_JOBS } from './examples'
import { SystemMap } from './SystemMap'

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]'

/** The opening of /start: the visitor writes one job on the left and sees what a plan looks like on the right. */
export function PlanStart({ children }: { children: ReactNode }) {
  const router = useRouter()
  const box = useRef<HTMLTextAreaElement>(null)
  const [job, setJob] = useState('')
  const [example, setExample] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const shown = EXAMPLE_JOBS[example]

  const start = (event?: FormEvent) => {
    event?.preventDefault()
    if (!job.trim()) {
      box.current?.focus()
      return
    }
    setLeaving(true)
    saveIntake({ job, start: true })
    trackEvent('start_plan_submitted', { from_example: EXAMPLE_JOBS.some((item) => item.words === job) })
    router.push('/architect')
  }
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) start()
  }

  return (
    <div className="grid items-start gap-14 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-16">
      <div>
        {children}
        <form onSubmit={start} className="mt-8">
          <label htmlFor="job" className="block text-base font-medium text-white">What is the job?</label>
          <div className="mt-3 rounded-3xl border border-white/20 bg-[#111413] transition-colors focus-within:border-emerald-300 focus-within:ring-2 focus-within:ring-emerald-300/40 motion-reduce:transition-none">
            <textarea
              ref={box}
              id="job"
              name="job"
              rows={3}
              required
              maxLength={MAX_ENTRY_CHARS}
              autoComplete="off"
              aria-describedby="job-note"
              value={job}
              onChange={(event) => setJob(event.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Every Monday I collect the numbers from four places and write the report…"
              className="block w-full resize-y rounded-t-3xl bg-transparent px-5 pt-4 text-base leading-7 text-white placeholder:text-white/50 focus:outline-none"
            />
            <div className="flex justify-end px-3 pb-3 pt-1">
              <button
                type="submit"
                disabled={leaving}
                className={`inline-flex min-h-12 items-center gap-2 rounded-full bg-emerald-400 px-6 text-base font-semibold text-[#07120d] transition-colors hover:bg-emerald-300 motion-reduce:transition-none ${FOCUS}`}
              >
                {leaving ? 'Opening your plan…' : 'Make my plan'}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </div>
          <p id="job-note" className="mt-4 max-w-xl text-base leading-7 text-white/65">
            Free, with no email. An AI model reads your words and writes the plan, and this site does not save them. Leave out passwords and client names.
          </p>
        </form>
      </div>

      <div className="min-w-0 rounded-[1.75rem] border border-white/15 bg-[radial-gradient(120%_90%_at_70%_0%,rgba(16,185,129,0.13),transparent_60%)] p-4 sm:p-7">
        <div role="group" aria-label="Example plans" className="flex flex-wrap gap-2">
          {EXAMPLE_JOBS.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={i === example}
              onClick={() => {
                setExample(i)
                trackEvent('start_example_viewed', { example: item.id })
              }}
              className={`min-h-11 rounded-full border px-4 text-base transition-colors motion-reduce:transition-none ${FOCUS} ${
                i === example ? 'border-white/60 bg-white/10 text-white' : 'border-white/15 text-white/70 hover:border-white/40 hover:text-white'
              }`}
            >
              {item.tab}
            </button>
          ))}
        </div>
        <p className="mb-6 mt-5 text-base leading-7 text-white/75">
          Example: <q>{shown.words}</q>{' '}
          <button
            type="button"
            onClick={() => {
              setJob(shown.words)
              box.current?.focus()
            }}
            className={`inline-flex min-h-11 items-center rounded font-medium text-emerald-300 underline-offset-4 hover:underline sm:min-h-0 ${FOCUS}`}
          >
            Start from this one
          </button>
        </p>
        <SystemMap key={shown.id} parts={shown.parts} label={`Example plan for ${shown.tab.toLowerCase()}`} />
      </div>
    </div>
  )
}
