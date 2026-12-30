'use client'

import { useEffect, useRef, useState } from 'react'

import { trackEvent } from '@/lib/analytics'
import {
  AMBITIONS,
  BACKGROUNDS,
  CAPABILITIES,
  POSTINGS_READ_ON,
  PROOFS,
  PROOF_ORDER,
  buildPlan,
  planSummary,
  planToMarkdown,
  type AmbitionId,
  type BackgroundId,
  type NavigatorPlan,
  type ProofAnswer,
  type ProofAnswers,
} from '@/lib/resources/career-navigator'

import { NextStep } from './NextStep'
import { PAPER, PAPER_LINK, QUIET } from './styles'
import { Choice, KeepIt, today } from './ui'

const RESOURCE = 'career-navigator'
const backgrounds = (Object.keys(BACKGROUNDS) as BackgroundId[]).map((id) => ({ id, label: BACKGROUNDS[id].label }))
const ambitions = (Object.keys(AMBITIONS) as AmbitionId[]).map((id) => ({ id, label: AMBITIONS[id].label }))
const PROOF_OPTIONS: { id: ProofAnswer; label: string }[] = [
  { id: 'yes', label: 'Yes' },
  { id: 'partly', label: 'Partly' },
  { id: 'no', label: 'Not yet' },
]

export function CareerNavigator({ sessionsOpen }: { sessionsOpen: boolean }) {
  const [background, setBackground] = useState<BackgroundId>()
  const [ambition, setAmbition] = useState<AmbitionId>()
  const [answers, setAnswers] = useState<ProofAnswers>({})
  const used = useRef(false)
  const completed = useRef(false)

  const mine = Boolean(background && ambition)
  const plan = buildPlan(background ?? 'cloud-architect', ambition ?? 'applied-ai-architect', answers)
  const markdown = () => planToMarkdown(plan, today())

  useEffect(() => {
    trackEvent('resource_viewed', { resource: RESOURCE })
    const query = new URLSearchParams(window.location.search)
    const from = query.get('from')
    const to = query.get('to')
    if (from && Object.hasOwn(BACKGROUNDS, from)) setBackground(from as BackgroundId)
    if (to && Object.hasOwn(AMBITIONS, to)) setAmbition(to as AmbitionId)
  }, [])

  const change = (next: { background?: BackgroundId; ambition?: AmbitionId; answers?: ProofAnswers }) => {
    if (!used.current) {
      used.current = true
      trackEvent('resource_used', { resource: RESOURCE })
    }
    const state = { background, ambition, answers, ...next }
    setBackground(state.background)
    setAmbition(state.ambition)
    setAnswers(state.answers)

    const url = new URL(window.location.href)
    if (state.background) url.searchParams.set('from', state.background)
    if (state.ambition) url.searchParams.set('to', state.ambition)
    window.history.replaceState(window.history.state, '', url)

    if (!completed.current && state.background && state.ambition && PROOF_ORDER.every((id) => state.answers[id])) {
      completed.current = true
      trackEvent('navigator_completed', { resource: RESOURCE, pathway: `${state.background}_${state.ambition}` })
    }
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] lg:gap-12 print:block">
      <div className="print:hidden">
        <h1 className="text-balance font-display text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-white">
          Plan your move into applied AI
        </h1>
        <p className="mt-5 max-w-[52ch] text-lg leading-8 text-white/80">
          Answer seven short questions. You get three things to work on, one portfolio project and a plan for the next
          30 days. It is free and asks for no email.
        </p>

        <div className="mt-10 space-y-9">
          <Choice
            name="background"
            legend="What do you do today?"
            options={backgrounds}
            value={background}
            onChange={(id) => change({ background: id })}
          />
          <Choice
            name="ambition"
            legend="Where do you want to go?"
            options={ambitions}
            value={ambition}
            onChange={(id) => change({ ambition: id })}
          />
          <div>
            <h2 className="font-medium text-white">What could you show someone today?</h2>
            <p className="mt-1 text-sm leading-6 text-white/70">Skip any of these. The plan updates as you answer.</p>
            <div className="mt-5 space-y-6">
              {PROOF_ORDER.map((id) => (
                <Choice
                  key={id}
                  name={`proof-${id}`}
                  legend={PROOFS[id].question}
                  options={PROOF_OPTIONS}
                  value={answers[id]}
                  onChange={(answer) => change({ answers: { ...answers, [id]: answer } })}
                />
              ))}
            </div>
          </div>
        </div>

        <p role="status" className="sr-only">
          {mine ? `Plan updated. Priorities: ${plan.priorities.map((id) => CAPABILITIES[id].label).join(', ')}.` : ''}
        </p>
        <a href="#plan" className={`${QUIET} mt-8 lg:hidden`}>
          Read the plan
        </a>
        <p className="mt-8 max-w-[52ch] text-sm leading-6 text-white/70">
          Your answers are worked out in your browser and no name is attached. FrankX counts which starting points and
          goals people choose. A fixed rule orders the priorities. It does not assess you or predict who gets hired.
        </p>
      </div>

      <div className="min-w-0">
        <PlanSheet
          plan={plan}
          label={mine ? 'Your plan' : 'Example plan. Choose where you are and where you want to go to make it yours.'}
          open={sessionsOpen}
          mine={mine}
        />
        {mine ? (
          <div className="mt-5">
            <KeepIt resource={RESOURCE} file="applied-ai-plan.md" markdown={markdown} />
          </div>
        ) : null}
      </div>
    </div>
  )
}

function PlanSheet({
  plan,
  label,
  open,
  mine,
}: {
  plan: NavigatorPlan
  label: string
  open: boolean
  mine: boolean
}) {
  const from = BACKGROUNDS[plan.background]
  const to = AMBITIONS[plan.ambition]
  return (
    <article id="plan" aria-label={mine ? 'Your plan' : 'Example plan'} className={`scroll-mt-28 ${PAPER}`}>
      <p className="text-sm text-[#4e5149]">{label}</p>
      <h2 className="mt-3 text-balance font-display text-[clamp(1.75rem,2.6vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em]">
        From {from.short} to {plan.ambition === 'internal-lead' ? 'AI lead' : to.label.replace(/^A/, 'a').replace(/^F/, 'f')}
      </h2>
      <p className="mt-4 max-w-[60ch] text-lg leading-8 text-[#3b3f37]">{from.advantage}</p>

      <div className="mt-9 space-y-9">
        <section>
          <h3 className="text-sm font-semibold">Work on these three first</h3>
          <ol className="mt-4 space-y-6">
            {plan.priorities.map((id, i) => (
              <li key={id} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3">
                <span aria-hidden className="font-display text-2xl font-semibold leading-none text-[#8a6a2f]">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold">{CAPABILITIES[id].label}</p>
                  <p className="mt-1 text-base leading-7 text-[#3b3f37]">{CAPABILITIES[id].why}</p>
                  <p className="mt-1 text-base leading-7">
                    <strong className="font-semibold">Proof:</strong> {CAPABILITIES[id].proof}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-sm leading-6 text-[#4e5149]">
            Leave for later: {plan.later.map((id) => CAPABILITIES[id].label.toLowerCase()).join(', ')}.
          </p>
        </section>

        <section className="border-t border-[#171915]/15 pt-6">
          <h3 className="text-sm font-semibold">Your portfolio project</h3>
          <p className="mt-3 font-display text-xl font-semibold leading-snug tracking-[-0.01em]">{plan.project.title}</p>
          <p className="mt-2 text-base leading-7 text-[#3b3f37]">{plan.project.brief}</p>
          <ul className="mt-4 space-y-2">
            {plan.project.deliver.map((item) => (
              <li key={item} className="grid grid-cols-[1rem_minmax(0,1fr)] gap-3 text-base leading-7 text-[#3b3f37]">
                <span aria-hidden className="mt-[0.45rem] h-3.5 w-3.5 rounded-[3px] border-2 border-[#171915]/60" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="border-t border-[#171915]/15 pt-6">
          <h3 className="text-sm font-semibold">Thirty days</h3>
          <ol className="mt-4 space-y-5">
            {plan.weeks.map((week) => (
              <li key={week.window} className="grid gap-1 sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:gap-4">
                <p className="text-sm font-medium leading-7 text-[#4e5149]">{week.window}</p>
                <div className="text-base leading-7">
                  <p>{week.action}</p>
                  <p className="text-[#4e5149]">{week.proof}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-t border-[#171915]/15 pt-6">
          <h3 className="text-sm font-semibold">In the next 48 hours</h3>
          <p className="mt-2 text-base leading-7 text-[#3b3f37]">{plan.first48h}</p>
        </section>

        <section className="border-t border-[#171915]/15 pt-6">
          <h3 className="text-sm font-semibold">Read these</h3>
          <ul className="mt-2 space-y-1">
            {plan.resources.map((r) => (
              <li key={r.href}>
                <a href={r.href} target="_blank" rel="noopener" className={`inline-block py-1.5 text-base leading-6 ${PAPER_LINK}`}>
                  {r.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-t border-[#171915]/15 pt-6 text-sm leading-6 text-[#4e5149]">
          <h3 className="font-semibold text-[#171915]">Where this comes from</h3>
          {to.sources.length ? (
            <p className="mt-2">
              The order is an editorial reading of{' '}
              {to.sources.map((s, i) => (
                <span key={s.href}>
                  {i ? ' and ' : ''}
                  <a href={s.href} target="_blank" rel="noopener" className={PAPER_LINK}>
                    {s.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </span>
              ))}
              , read on {POSTINGS_READ_ON}. Postings change, and other employers ask for different things.
            </p>
          ) : (
            <p className="mt-2">No posting was used for this role, so the order is editorial judgement.</p>
          )}
        </section>

        {mine ? (
          <NextStep resource={RESOURCE} session="mentorship" open={open} context={() => planSummary(plan)} />
        ) : null}
      </div>
    </article>
  )
}
