'use client'

import { ArrowLeft, ArrowRight, Download } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { trackEvent } from '@/lib/analytics'
import {
  ANSWER_LABEL,
  AREAS,
  TOTAL_CHECKS,
  WORKED_EXAMPLE,
  answeredCount,
  areaStatus,
  areaStatusLabel,
  blankTemplate,
  findings,
  reviewSummary,
  reviewToMarkdown,
  weightLabel,
  type Answers,
  type AreaStatus,
  type CheckAnswer,
  type Notes,
} from '@/lib/resources/architecture-review'

import { NextStep } from './NextStep'
import { FOCUS, PAPER, PRIMARY, QUIET } from './styles'
import { Choice, KeepIt, saveFile, today } from './ui'

const RESOURCE = 'architecture-review'
const STORE = 'fx-architecture-review'
const OPTIONS = (Object.keys(ANSWER_LABEL) as CheckAnswer[]).map((id) => ({ id, label: ANSWER_LABEL[id] }))

interface Review {
  system: string
  answers: Answers
  notes: Notes
}
const EMPTY: Review = { system: '', answers: {}, notes: {} }

/** Shape plus words: colour is never the only signal. */
const MARK: Record<AreaStatus, string> = {
  open: 'border-2 border-[#171915]/30',
  gap: 'bg-[#9b2c1f]',
  partly: 'border-2 border-[#8a6a2f] bg-[linear-gradient(90deg,#8a6a2f_50%,transparent_50%)]',
  shown: 'rounded-full bg-[#1f5f4a]',
  na: 'h-0.5 self-center bg-[#171915]/40',
}

function readSaved(): Review | null {
  try {
    const value = JSON.parse(localStorage.getItem(STORE) ?? 'null')
    if (!value || typeof value !== 'object') return null
    const text = (v: unknown) => (typeof v === 'string' ? v : '')
    const answers: Answers = {}
    const notes: Notes = {}
    for (const area of AREAS) {
      const note = text(value.notes?.[area.id])
      if (note) notes[area.id] = note
      for (const check of area.checks) {
        const answer = value.answers?.[check.id]
        if (typeof answer === 'string' && Object.hasOwn(ANSWER_LABEL, answer)) answers[check.id] = answer as CheckAnswer
      }
    }
    return { system: text(value.system), answers, notes }
  } catch {
    return null
  }
}

function save(review: Review | null) {
  try {
    if (review) localStorage.setItem(STORE, JSON.stringify(review))
    else localStorage.removeItem(STORE)
  } catch {
    /* Storage can be blocked. The review still works until the tab closes. */
  }
}

export function ArchitectureReview({ sessionsOpen }: { sessionsOpen: boolean }) {
  const [review, setReview] = useState<Review>(EMPTY)
  const [example, setExample] = useState(false)
  const [step, setStep] = useState(0)
  const [cleared, setCleared] = useState<Review | null>(null)
  const used = useRef(false)
  const areaHeading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    trackEvent('resource_viewed', { resource: RESOURCE })
    const saved = readSaved()
    if (saved) setReview(saved)
  }, [])

  const shown: Review = example ? WORKED_EXAMPLE : review
  const area = AREAS[step]
  const count = answeredCount(shown.answers)
  const started = count > 0 || Boolean(review.system.trim()) || Object.keys(review.notes).length > 0

  const change = (next: Partial<Review>) => {
    if (!used.current) {
      used.current = true
      trackEvent('resource_used', { resource: RESOURCE })
    }
    const updated = { ...review, ...next }
    setReview(updated)
    setCleared(null)
    save(updated)
  }

  const go = (index: number) => {
    setStep(index)
    requestAnimationFrame(() => areaHeading.current?.focus())
  }

  const clear = () => {
    setCleared(review)
    setReview(EMPTY)
    setStep(0)
    save(null)
  }

  const undo = () => {
    if (!cleared) return
    setReview(cleared)
    save(cleared)
    setCleared(null)
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] print:block">
      <div className="print:hidden">
        <h1 className="text-balance font-display text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-white">
          Find the gaps in your agent design
        </h1>
        <p className="mt-5 max-w-[52ch] text-lg leading-8 text-white/80">
          Check nine areas against what you can show today. The report puts the gaps in the order to close them. It is
          free and asks for no email.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            aria-pressed={example}
            onClick={() => {
              setExample(!example)
              if (!example) trackEvent('resource_example_viewed', { resource: RESOURCE })
            }}
            className={QUIET}
          >
            {example ? 'Back to my review' : 'Show a finished example'}
          </button>
          <button
            type="button"
            onClick={() => {
              saveFile('architecture-review-template.md', blankTemplate())
              trackEvent('resource_kept', { resource: RESOURCE, method: 'template' })
            }}
            className={QUIET}
          >
            <Download className="h-4 w-4" aria-hidden />
            Blank template
          </button>
        </div>

        {example ? (
          <p className="mt-10 max-w-[52ch] rounded-3xl border border-white/15 p-5 leading-7 text-white/80">
            You are reading a finished review of a refund assistant. The shop, the system and the figures are invented.
            Your own answers are untouched.
          </p>
        ) : (
          <div className="mt-10">
            <label htmlFor="system" className="font-medium text-white">
              What are you reviewing?
            </label>
            <input
              id="system"
              name="system"
              autoComplete="off"
              maxLength={120}
              value={review.system}
              onChange={(e) => change({ system: e.target.value })}
              placeholder="Support assistant, version 2…"
              className={`mt-3 block min-h-12 w-full rounded-2xl border border-white/15 bg-white/[0.05] px-4 text-base text-white placeholder:text-white/50 ${FOCUS}`}
            />

            <nav aria-label="Review areas" className="mt-9">
              <ol className="flex flex-wrap gap-2">
                {AREAS.map((item, i) => {
                  const status = areaStatus(item, review.answers)
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => go(i)}
                        aria-current={i === step ? 'step' : undefined}
                        aria-label={`${i + 1}. ${item.label}, ${areaStatusLabel(status).toLowerCase()}`}
                        className={`h-11 w-11 rounded-full border text-sm font-medium transition-colors motion-reduce:transition-none ${FOCUS} ${
                          i === step
                            ? 'border-white bg-white text-[#171915]'
                            : status === 'open'
                              ? 'border-white/20 text-white/75 hover:border-white/45'
                              : 'border-[#e9d8b4]/70 text-[#e9d8b4] hover:border-[#e9d8b4]'
                        }`}
                      >
                        {i + 1}
                      </button>
                    </li>
                  )
                })}
              </ol>
            </nav>

            <section aria-labelledby="area" className="mt-7">
              <h2
                id="area"
                ref={areaHeading}
                tabIndex={-1}
                className="scroll-mt-32 font-display text-2xl font-semibold tracking-[-0.02em] text-white rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e9d8b4]"
              >
                {area.label}
              </h2>
              <p className="mt-2 leading-7 text-white/75">{area.intro}</p>
              <div className="mt-6 space-y-8">
                {area.checks.map((check) => (
                  <Choice
                    key={check.id}
                    name={check.id}
                    legend={check.question}
                    hint={`Look for: ${check.evidence.charAt(0).toLowerCase()}${check.evidence.slice(1)}.`}
                    options={OPTIONS}
                    value={review.answers[check.id]}
                    onChange={(answer) => change({ answers: { ...review.answers, [check.id]: answer } })}
                  />
                ))}
                <div>
                  <label htmlFor="note" className="font-medium text-white">
                    Note for the report <span className="font-normal text-white/70">(optional)</span>
                  </label>
                  <textarea
                    id="note"
                    name="note"
                    rows={2}
                    maxLength={400}
                    autoComplete="off"
                    value={review.notes[area.id] ?? ''}
                    onChange={(e) => change({ notes: { ...review.notes, [area.id]: e.target.value } })}
                    className={`mt-3 block w-full resize-y rounded-2xl border border-white/15 bg-white/[0.05] px-4 py-3 text-base leading-7 text-white ${FOCUS}`}
                  />
                </div>
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                {step > 0 ? (
                  <button type="button" onClick={() => go(step - 1)} className={`${QUIET} min-h-12`}>
                    <ArrowLeft className="h-4 w-4" aria-hidden />
                    Back
                  </button>
                ) : null}
                {step < AREAS.length - 1 ? (
                  <button type="button" onClick={() => go(step + 1)} className={PRIMARY}>
                    {AREAS[step + 1].label}
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </button>
                ) : (
                  <a href="#report" className={`${PRIMARY} lg:hidden`}>
                    Read the report
                  </a>
                )}
              </div>
            </section>
          </div>
        )}

        <div className="mt-10 max-w-[52ch] text-sm leading-6 text-white/70">
          <p>
            Your answers are saved in this browser only and are not sent to FrankX. Leave out passwords and client names.
          </p>
          <div role="status" className="mt-1">
            {cleared ? (
              <>
                Cleared.{' '}
                <button type="button" onClick={undo} className={`min-h-11 rounded underline underline-offset-4 ${FOCUS}`}>
                  Undo
                </button>
              </>
            ) : null}
          </div>
          {!cleared && started && !example ? (
            <button type="button" onClick={clear} className={`min-h-11 rounded underline underline-offset-4 ${FOCUS}`}>
              Clear my answers
            </button>
          ) : null}
        </div>
      </div>

      <div className="min-w-0">
        <ReportSheet review={shown} example={example} count={count} open={sessionsOpen} />
        {count > 0 ? (
          <div className="mt-5">
            <KeepIt
              resource={RESOURCE}
              file={example ? 'architecture-review-example.md' : 'architecture-review.md'}
              markdown={() => reviewToMarkdown({ ...shown, example }, today())}
            />
          </div>
        ) : null}
      </div>
    </div>
  )
}

function ReportSheet({
  review,
  example,
  count,
  open,
}: {
  review: Review
  example: boolean
  count: number
  open: boolean
}) {
  const gaps = findings(review.answers)
  return (
    <article id="report" aria-label={example ? 'Example report' : 'Your report'} className={`scroll-mt-28 ${PAPER}`}>
      <p className="text-sm text-[#4e5149]">{example ? 'Finished example. Everything in it is invented.' : 'Your report'}</p>
      <h2 className="mt-3 text-balance break-words font-display text-[clamp(1.75rem,2.6vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em]">
        {review.system.trim() || 'Your system'}
      </h2>
      <p className="mt-3 text-lg leading-8 text-[#3b3f37]">
        {count === 0
          ? 'Answer the first check and the report starts here.'
          : `${count} of ${TOTAL_CHECKS} checks answered. ${gaps.length} ${gaps.length === 1 ? 'gap' : 'gaps'} open.`}
      </p>

      <div className="mt-9 space-y-9">
        {gaps.length ? (
          <section>
            <h3 className="text-sm font-semibold">Close these first</h3>
            <ol className="mt-4 space-y-5">
              {gaps.slice(0, 3).map((gap, i) => (
                <li key={gap.id} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3">
                  <span aria-hidden className="font-display text-2xl font-semibold leading-none text-[#8a6a2f]">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-semibold leading-7">{gap.fix}</p>
                    <p className="text-base leading-7 text-[#4e5149]">
                      {gap.area}, {weightLabel(gap.weight)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ) : count === TOTAL_CHECKS ? (
          <p className="leading-7">No gaps reported. Ask someone who did not build it to open the evidence.</p>
        ) : null}

        <section>
          <h3 className="text-sm font-semibold">All nine areas</h3>
          <ul className="mt-3 divide-y divide-[#171915]/10">
            {AREAS.map((area) => {
              const status = areaStatus(area, review.answers)
              const note = review.notes[area.id]?.trim()
              return (
                <li key={area.id} className="py-3">
                  <div className="grid grid-cols-[1rem_minmax(0,1fr)_auto] items-center gap-3">
                    <span aria-hidden className={`h-3.5 w-3.5 ${MARK[status]}`} />
                    <span className="font-medium">{area.label}</span>
                    <span className="text-sm text-[#4e5149]">{areaStatusLabel(status)}</span>
                  </div>
                  {note ? <p className="mt-1 break-words pl-7 text-base leading-7 text-[#3b3f37]">{note}</p> : null}
                </li>
              )
            })}
          </ul>
        </section>

        {gaps.length > 3 ? (
          <section className="border-t border-[#171915]/15 pt-6">
            <h3 className="text-sm font-semibold">Then these</h3>
            <ol start={4} className="mt-3 list-decimal space-y-2 pl-6 text-base leading-7 text-[#3b3f37]">
              {gaps.slice(3).map((gap) => (
                <li key={gap.id}>{gap.fix}</li>
              ))}
            </ol>
          </section>
        ) : null}

        <section className="border-t border-[#171915]/15 pt-6 text-sm leading-6 text-[#4e5149]">
          <h3 className="font-semibold text-[#171915]">What this cannot tell you</h3>
          <p className="mt-2">
            It records what you said you can show. Nobody has looked at the system. It is not a security test, legal
            advice or a compliance certificate. Systems that touch health data, payments, hiring or safety need a
            specialist as well.
          </p>
        </section>

        {count > 0 && !example ? (
          <NextStep
            resource={RESOURCE}
            session="strategy"
            open={open}
            context={() => reviewSummary(review.system, review.answers)}
          />
        ) : null}
      </div>
    </article>
  )
}
