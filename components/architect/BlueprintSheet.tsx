import { WHO_LABEL } from '@/lib/architect/blueprint-text'
import type { ResolvedOffer } from '@/lib/architect/offers'
import type { Blueprint } from '@/lib/architect/schema'

import { APPEAR, NextStep, Section } from './parts'

/** A page that is still being written can be missing anything, including half of a step. */
type Draft = {
  [K in keyof Blueprint]?: Blueprint[K] extends (infer Item)[]
    ? (Item extends object ? Partial<Item> : Item)[]
    : Blueprint[K] extends object ? Partial<Blueprint[K]> : Blueprint[K]
}

const MARK = {
  person: 'bg-[#171915]',
  software: 'border-2 border-[#171915] bg-[#f3efe6]',
  agent: 'rounded-full bg-emerald-700',
} as const

export function BlueprintSheet({ blueprint, offer, label, writing = false }: {
  blueprint: Draft
  offer?: ResolvedOffer | null
  label: string
  writing?: boolean
}) {
  const { title, outcome, parts, first_build, steps, risk, leave_out, assumptions, next_step } = blueprint
  return (
    <article
      id="blueprint"
      aria-label={label}
      aria-busy={writing}
      className="scroll-mt-28 rounded-[2rem] bg-[#f3efe6] p-6 text-[#171915] sm:p-9 print:rounded-none print:p-0"
    >
      <p className="text-sm text-[#4e5149]">{label}</p>
      <h2 className="mt-3 min-h-[1.1em] text-balance break-words font-display text-[clamp(1.75rem,2.6vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em]">
        {title}
      </h2>
      {outcome ? <p className="mt-4 max-w-[60ch] text-lg leading-8 text-[#3b3f37]">{outcome}</p> : null}

      <div className="mt-8 space-y-7 break-words">
        {parts?.length ? (
          <section className={APPEAR}>
            <h3 className="text-sm font-semibold">How the work moves</h3>
            <ol className="mt-4">
              {parts.map((part, i) => (
                <li key={i} className="relative grid grid-cols-[1rem_minmax(0,1fr)] gap-4 pb-6 last:pb-0">
                  {i < parts.length - 1 ? (
                    <span aria-hidden className="absolute bottom-0 left-[0.4375rem] top-2 w-0.5 bg-[#171915]/20" />
                  ) : null}
                  <span aria-hidden className={`relative mt-1.5 h-4 w-4 ${part.who && MARK[part.who] ? MARK[part.who] : 'bg-[#171915]/20'}`} />
                  <div>
                    <p className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <span className="font-semibold">{part.name}</span>
                      <span className={`text-sm font-medium ${part.who === 'agent' ? 'text-emerald-800' : 'text-[#4e5149]'}`}>
                        {part.who ? WHO_LABEL[part.who] : null}
                      </span>
                    </p>
                    <p className="mt-1 text-[0.95rem] leading-7 text-[#3b3f37]">{part.job}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ) : null}
        {first_build?.scope ? (
          <Section title="Build this first">
            <p>{first_build.scope}</p>
            {first_build.done_when ? <p><strong className="font-semibold text-[#171915]">Done when:</strong> {first_build.done_when}</p> : null}
          </Section>
        ) : null}
        {steps?.length ? (
          <Section title="This week">
            <ol className="list-decimal space-y-1.5 pl-5">{steps.map((step, i) => <li key={i}>{step}</li>)}</ol>
          </Section>
        ) : null}
        {risk?.what ? <Section title="What could go wrong"><p>{risk.what} {risk.guard}</p></Section> : null}
        {leave_out ? <Section title="Leave out for now"><p>{leave_out}</p></Section> : null}
        {assumptions?.length ? (
          <Section title="What this assumes">
            <ul className="list-disc space-y-1.5 pl-5">{assumptions.map((item, i) => <li key={i}>{item}</li>)}</ul>
          </Section>
        ) : null}
        {offer ? <NextStep offer={offer} why={next_step?.why || offer.detail} /> : null}
      </div>
      {writing ? <p className="mt-6 text-sm text-[#4e5149] motion-safe:animate-pulse">Writing…</p> : null}
    </article>
  )
}
