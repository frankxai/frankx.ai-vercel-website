'use client'

import Link from 'next/link'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { useEffect, useId, useRef, type FormEvent, type ReactNode } from 'react'

import { reportText } from '@/lib/architect/website/report-text'
import { MAX_ADDRESS_CHARS, MAX_TASK_CHARS } from '@/lib/architect/website/request'

import { FOCUS, HEADING, KeepIt, PRIMARY } from './parts'
import { useWebsiteCheck, type WebsiteProblem } from './useWebsiteCheck'
import { WEBSITE_EXAMPLE } from './websiteExample'
import { WebsiteSheet } from './WebsiteSheet'

const TASKS = ['Ask for a quote', 'Book an appointment', 'Find the price']
const BOX = `block w-full rounded-2xl border border-white/15 bg-white/[0.05] px-5 py-3.5 text-base text-white placeholder:text-white/50 ${FOCUS}`

const guide = (
  <Link href="/guides/ai-agent-ready-website-checklist" className={`rounded underline underline-offset-4 ${FOCUS}`}>
    run the checks yourself with the free guide
  </Link>
)
const PROBLEMS: Record<WebsiteProblem, ReactNode> = {
  invalid: 'That does not look like a public website address. Try it the way you would tell someone, such as example.com.',
  'not-public': 'That address does not lead to a public website, so it was not opened.',
  unreachable: 'The website did not answer with a page. Check the address and try again.',
  refused: <>The website turned this check away. Its firewall may do the same to other automated visitors, which is worth asking your developer about. You can still {guide}.</>,
  'not-a-page': 'That address opens a file. Enter the address of a web page.',
  'slow-down': 'This hour’s checks for you or for this website are used up. Try again in an hour.',
  closed: <>The website check is closed right now. You can {guide}.</>,
  lost: 'The check broke off. Your entries are still here, so you can start it again.',
}

export function WebsiteDesk() {
  const { form, setForm, checked, busy, problem, check, again } = useWebsiteCheck()
  const heading = useRef<HTMLHeadingElement>(null)
  const taskBox = useRef<HTMLInputElement>(null)
  const id = useId()
  const stage = busy ? 'working' : checked ? 'done' : 'start'

  // The control that was pressed is gone after each stage, so focus moves to what replaced it.
  const previous = useRef(stage)
  useEffect(() => {
    if (previous.current === stage) return
    previous.current = stage
    heading.current?.focus({ preventScroll: true })
    heading.current?.scrollIntoView({ block: 'nearest' })
  }, [stage])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    check(form)
  }

  return (
    <div className="mx-auto grid max-w-[1380px] gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16 xl:gap-20">
      <div className="lg:sticky lg:top-32 lg:self-start print:hidden">
        {stage === 'start' ? (
          <>
            <h1 ref={heading} tabIndex={-1} className={`${HEADING} text-[clamp(2.5rem,4.8vw,4.5rem)] leading-[1]`}>
              See your website the way an assistant does
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-white/75">
              Customers ask AI assistants to compare, book and buy. Enter your website and one task. You get
              what your pages say, with quotes, what is missing, and what to fix first. It is free and asks for no email.
            </p>
            <form onSubmit={submit} className="mt-8 max-w-xl space-y-6">
              <div>
                <label htmlFor={`${id}-address`} className="mb-3 block font-medium text-white">Your website</label>
                <input
                  id={`${id}-address`}
                  name="address"
                  type="text"
                  inputMode="url"
                  autoComplete="url"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  minLength={3}
                  maxLength={MAX_ADDRESS_CHARS}
                  placeholder="example.com"
                  value={form.address}
                  onChange={event => setForm({ ...form, address: event.target.value })}
                  className={BOX}
                />
              </div>
              <div>
                <label htmlFor={`${id}-task`} className="mb-3 block font-medium text-white">What would a customer ask an assistant to do there?</label>
                <input
                  ref={taskBox}
                  id={`${id}-task`}
                  name="task"
                  type="text"
                  autoComplete="off"
                  required
                  minLength={3}
                  maxLength={MAX_TASK_CHARS}
                  placeholder="Book a repair for Friday"
                  value={form.task}
                  onChange={event => setForm({ ...form, task: event.target.value })}
                  className={BOX}
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  {TASKS.map(task => (
                    <button
                      key={task}
                      type="button"
                      onClick={() => {
                        setForm({ ...form, task })
                        taskBox.current?.focus()
                      }}
                      className={`inline-flex min-h-11 items-center rounded-full border border-white/15 px-4 text-sm text-white/85 transition-colors hover:border-white/35 hover:text-white motion-reduce:transition-none ${FOCUS}`}
                    >
                      {task}
                    </button>
                  ))}
                </div>
              </div>
              <button type="submit" className={PRIMARY}>
                Check my website
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            </form>
          </>
        ) : null}

        {stage === 'working' ? (
          <>
            <h1 ref={heading} tabIndex={-1} className={`${HEADING} text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.08]`}>
              {checked?.site ? 'Comparing what the pages say…' : 'Opening the pages…'}
            </h1>
            <p className="mt-4 max-w-xl leading-7 text-white/75">
              {checked?.site ? 'The technical facts are already on the sheet.' : 'It reads the front page and up to five more.'}
            </p>
            <span aria-hidden className="mt-8 block h-3 w-3 rounded-full bg-emerald-400 motion-safe:animate-pulse" />
          </>
        ) : null}

        {stage === 'done' && checked ? (
          <>
            <h1 ref={heading} tabIndex={-1} className={`${HEADING} text-[clamp(2.25rem,4vw,3.75rem)] leading-[1.03]`}>
              {checked.report ? 'Your website check is ready' : 'Your technical facts are ready'}
            </h1>
            <p className="mt-4 max-w-xl leading-7 text-white/75">
              {checked.report
                ? 'A program checked that every quote is on your pages. An AI wrote the answers and fixes, so read them before you act on them. After a change, run the check again.'
                : 'The written part did not come through this time. What the program found is on the sheet, and you can run the check again.'}
            </p>
            <div className="mt-6">
              <KeepIt name={`website-check-${checked.site}`} markdown={() => reportText(checked, window.location.origin)} />
            </div>
            <button type="button" onClick={again} className={`mt-6 inline-flex min-h-11 items-center gap-2 rounded text-sm text-white/75 underline-offset-4 hover:text-white hover:underline ${FOCUS}`}>
              <RotateCcw className="h-4 w-4" aria-hidden />
              Check again or check another website
            </button>
          </>
        ) : null}

        <div role="alert">
          {problem && !busy ? <p className="mt-6 max-w-xl rounded-2xl border border-amber-300/40 px-5 py-4 leading-7 text-amber-100">{PROBLEMS[problem]}</p> : null}
        </div>

        <p className="mt-8 max-w-xl text-sm leading-6 text-white/70">
          It opens public pages only, follows your robots.txt after the front page, and never submits a form.
          The page text goes to an AI model that writes the answer, and this site does not save it. The report stays in this browser tab.
        </p>
      </div>

      <div className="min-w-0">
        {checked ? (
          <WebsiteSheet checked={checked} label={busy ? 'Your website check' : `Your website check, ${checked.date}`} writing={busy} />
        ) : (
          <WebsiteSheet checked={WEBSITE_EXAMPLE} label="Example with an invented shop. Yours will be about your website." />
        )}
      </div>
    </div>
  )
}
