'use client'

import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

import { trackEvent } from '@/lib/analytics'
import { saveBrief } from '@/lib/proposal/handoff'
import { BUILDERS, DETAILS, offerPath, recommend, type Builder, type Detail, type Recommendation } from '@/lib/proposal/recommend'

const CHOICE =
  'flex min-h-14 cursor-pointer items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.03] px-5 py-3.5 transition-colors hover:border-white/40 has-[:checked]:border-emerald-300 has-[:checked]:bg-emerald-300/[0.09] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-300 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-[#0a0a0b] motion-reduce:transition-none'
const RADIO = 'h-5 w-5 shrink-0 accent-emerald-400'

const PARTS = [
  ['What to do', 'One next step for the way you want to work. If a free guide is enough, it says so.'],
  ['Why', 'The reason, taken from your two answers.'],
  ['The price', 'What it costs and what is included, before you write to me.'],
] as const

function Proposal({ result, plan }: { result: Recommendation; plan?: { title: string; text: () => string } }) {
  const { offer, later } = result
  const carries = Boolean(plan && offer.form)
  return (
    <article className="rounded-[1.75rem] bg-[#f3efe6] p-6 text-[#171915] motion-safe:animate-[fadeIn_240ms_ease-out] sm:p-9">
      <p className="text-base text-[#4e5149]">{plan ? `My proposal for “${plan.title}”` : 'My proposal'}</p>
      <h3 className="mt-2 font-display text-[1.75rem] font-semibold leading-[1.12] tracking-[-0.025em] [text-wrap:balance] sm:text-4xl">
        {result.title}
      </h3>
      <p className="mt-4 max-w-[58ch] text-lg leading-8 text-[#3b3f37]">{result.because}</p>

      <div className="mt-7 grid gap-6 border-t border-[#171915]/15 pt-6 sm:grid-cols-[1fr_auto] sm:gap-10">
        <div>
          <p className="text-lg font-semibold">{offer.name}</p>
          <p className="mt-1 max-w-[52ch] text-base leading-7 text-[#3b3f37]">{offer.gets}</p>
          <ul className="mt-4 space-y-2">
            {offer.includes.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-base leading-6">
                <Check className="mt-1 h-4 w-4 shrink-0 text-emerald-800" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="font-display text-2xl font-semibold tracking-[-0.02em] sm:max-w-[11rem] sm:text-right">{offer.price}</p>
      </div>

      <Link
        href={offerPath(offer)}
        onClick={() => {
          if (carries && plan) saveBrief(plan.text())
          trackEvent('proposal_opened', { offer: offer.id, with_plan: Boolean(plan) })
        }}
        className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#171915] px-6 text-base font-semibold text-white transition-colors hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f3efe6] motion-reduce:transition-none"
      >
        {offer.action}
        <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
      {carries ? (
        <p className="mt-3 text-base text-[#4e5149]">Your plan goes into the form. You can change it before you send it.</p>
      ) : null}

      {later ? (
        <div className="mt-8 border-t border-[#171915]/15 pt-5 text-base leading-7 text-[#3b3f37]">
          <p>
            {later.when}:{' '}
            <Link
              href={later.offer.href}
              onClick={() => trackEvent('proposal_later_opened', { offer: later.offer.id })}
              className="rounded font-semibold text-[#171915] underline underline-offset-4 hover:text-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800"
            >
              {later.offer.name}
            </Link>
            , {later.offer.price.charAt(0).toLowerCase() + later.offer.price.slice(1)}.
          </p>
        </div>
      ) : null}
    </article>
  )
}

/** Two answers, one proposal, one price. Rules in lib/proposal/recommend.ts decide, and no AI model runs. */
export function NextMove({ plan, title, intro }: {
  /** The plan the visitor just made, if there is one. */
  plan?: { title: string; text: () => string }
  title: string
  intro: string
}) {
  const name = useId()
  const [builder, setBuilder] = useState<Builder | null>(null)
  const [detail, setDetail] = useState<Detail | null>(null)
  const result = useRef<HTMLDivElement>(null)
  const second = builder ? DETAILS[builder] : null

  // On a narrow screen the proposal opens below the answers, out of sight.
  useEffect(() => {
    if (!detail || !window.matchMedia('(max-width: 1023px)').matches) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    result.current?.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' })
  }, [detail])

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
      <div>
        <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-white [text-wrap:balance] sm:text-[2.75rem] sm:leading-[1.08]">
          {title}
        </h2>
        <p className="mt-4 max-w-xl text-lg leading-8 text-white/75">{intro}</p>

        <fieldset className="mt-8">
          <legend className="text-lg font-semibold text-white">Who builds it?</legend>
          <div className="mt-4 space-y-2.5">
            {BUILDERS.map((option) => (
              <label key={option.id} className={CHOICE}>
                <input
                  type="radio"
                  name={`${name}-builder`}
                  value={option.id}
                  checked={builder === option.id}
                  onChange={() => {
                    setBuilder(option.id)
                    setDetail(null)
                  }}
                  className={RADIO}
                />
                <span>
                  <span className="block font-medium text-white">{option.label}</span>
                  <span className="block text-base text-white/65">{option.detail}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {second ? (
          <fieldset key={builder} className="mt-8 motion-safe:animate-[fadeIn_240ms_ease-out]">
            <legend className="text-lg font-semibold text-white">{second.question}</legend>
            <div className="mt-4 space-y-2.5">
              {second.options.map((option) => (
                <label key={option.id} className={CHOICE}>
                  <input
                    type="radio"
                    name={`${name}-detail`}
                    value={option.id}
                    checked={detail === option.id}
                    onChange={() => {
                      setDetail(option.id)
                      trackEvent('proposal_shown', { answer: option.id, offer: recommend(option.id).offer.id, with_plan: Boolean(plan) })
                    }}
                    className={RADIO}
                  />
                  <span className="font-medium text-white">{option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}
      </div>

      <div ref={result} aria-live="polite" className="scroll-mt-24 lg:sticky lg:top-28 lg:self-start">
        {detail ? (
          <Proposal key={detail} result={recommend(detail)} plan={plan} />
        ) : (
          <div className="hidden rounded-[1.75rem] border border-dashed border-white/25 p-9 lg:block">
            <p className="text-lg font-semibold text-white">Your proposal, in three parts</p>
            <dl className="mt-6 divide-y divide-white/10">
              {PARTS.map(([term, text]) => (
                <div key={term} className="grid grid-cols-[9rem_1fr] gap-6 py-6">
                  <dt className="font-medium text-white">{term}</dt>
                  <dd className="text-base leading-7 text-white/70">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </div>
  )
}
