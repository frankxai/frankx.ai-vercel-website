import type { ReactElement, ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'

import { ApplyForm } from '@/components/gold-platinum/ApplyForm'
import { GOLD, PLATINUM, canSplitGold, euro, goldPrice, yearPriceIsOpen } from '@/data/annual-tiers'
import { createMetadata, siteConfig } from '@/lib/seo'

const PATH = '/gold-and-platinum'
const DESCRIPTION =
  'Work with Frank Riemer for a year. Gold: four quarters of calls and written briefs, plus agents set up for one job in your own account. Platinum: the whole AI system, designed and built with your team.'

// The Gold price changes at the deadline. A cached copy could show the old price to the first visitor after it.
export const dynamic = 'force-dynamic'

export const metadata = createMetadata({ title: 'Gold and Platinum: a year with an AI architect', description: DESCRIPTION, path: PATH })

const WRAP = 'mx-auto max-w-[1200px] px-5 sm:px-8'
const SECTION = 'py-20 lg:py-28'
const H2 = 'font-display text-[2rem] font-semibold leading-[1.12] tracking-[-0.03em] text-balance text-white sm:text-[2.75rem]'
const BODY = 'text-pretty text-lg leading-relaxed text-white/75'
const LINK = 'text-white underline decoration-white/40 underline-offset-4 outline-none hover:decoration-white focus-visible:ring-2 focus-visible:ring-amber-300'
const BUTTON =
  'inline-flex min-h-[52px] items-center rounded-full px-8 text-base font-semibold outline-none transition-[background-color,transform] duration-150 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-4 focus-visible:ring-offset-void active:scale-[0.98]'

const YEAR: [when: string, title: string, what: string][] = [
  ['First two weeks', 'We choose what matters this year', 'A 90-minute opening session on what you run today, what you have to decide and which job agents should take over first. You get the plan for the year in writing.'],
  ['First 90 days', 'One job runs in your own account', 'I set up agents for that job, as a plugin for ChatGPT and Codex or as skills for Claude. We test it on real cases from your work before you rely on it. The files belong to you.'],
  ['Every quarter', 'Four hours of calls and a written brief', 'Bring the decisions that are expensive to get wrong: what to build, what to buy, whom to hire. The brief is four to eight pages on what to do next and what to leave alone.'],
  ['Between calls', 'You write, I answer', 'I reply to your emails myself, within 48 hours on weekdays.'],
  ['Last month', 'You can run it without me', 'We go back over the year’s decisions, and you get a handover document for everything we set up.'],
]

const PLATINUM_YEAR: [title: string, what: string][] = [
  ['A system built with your team', 'I design it and lead the work from the first interviews to the handover. Everyone who builds on it is named in the contract before you sign.'],
  ['Everything in Gold, for you', 'The calls, the briefs and the direct line stay yours for the whole year.'],
  ['Two Gold years to give away', 'You choose two founders you want to back. I talk to each of them first, as I do with everyone.'],
  ['Four days in person', 'One each quarter, at your office or wherever you and your team can think.'],
]

const START_SMALLER: [title: string, what: string, href: string][] = [
  ['Write a plan for free', 'Describe your work and get a first plan for the agents you could use.', '/architect'],
  ['Talk through one decision', 'A private session about the question in front of you.', '/coaching'],
  ['Build it yourself in six weeks', 'Orchestrator Lab, live with a small group, from 1 February.', '/orchestrator-lab'],
  ['Take one quarter', 'Founder’s Circle: the calls and the brief, for €2,997.', '/founders-circle'],
]

export default function GoldAndPlatinumPage(): ReactElement {
  const now = new Date()
  const open = yearPriceIsOpen(now)
  const price = goldPrice(now)
  const quarter = euro(price / 4)

  const questions: [string, ReactNode][] = [
    ['What happens after I apply?', `I read it myself and write back within two working days. If it looks right we talk for 30 minutes, and then you decide. You pay by invoice after that call. Gold is paid all at once${canSplitGold(now) ? ', or half then and half on 1 April' : ''}. Platinum is paid in three parts: 40, 30 and 30 percent, as each stage is accepted. Applying costs nothing and commits you to nothing.`],
    ['Who has done this before me?', <>You would be among the first, so I have no Gold or Platinum client to quote. Judge the work itself: the <Link href="/orchestrator-lab" className={LINK}>agent system I teach</Link>, with its test results to download, and my <a href="https://github.com/frankxai" className={LINK}>code on GitHub</a>.</>],
    ['What if it is the wrong fit?', `Tell me after our first call and you get all your money back. After that you can stop at the end of any quarter, and I refund the quarters that have not started, ${quarter} each for Gold. For Platinum, the parts for stages that have not started are not invoiced.`],
    ['Do I need developers?', 'For Gold, no. You need someone who knows the job well, and a paid ChatGPT or Claude plan. For Platinum we agree in the first weeks who on your side will run the system.'],
    ['Can I give a Gold year to someone else?', 'Yes. Apply with your own details and say who it is for. I speak with them before anything is paid.'],
    ['What about confidential work?', 'We agree confidentiality terms, with an NDA if you need one, before you share anything sensitive. I check for conflicts of interest first and say no where there is one.'],
  ]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Gold and Platinum',
    serviceType: 'AI architecture advisory',
    description: DESCRIPTION,
    url: `${siteConfig.url}${PATH}`,
    provider: { '@type': 'Person', name: 'Frank Riemer', url: `${siteConfig.url}/frank-riemer` },
    offers: [
      { name: 'Gold', price },
      { name: 'Platinum', price: PLATINUM.price },
    ].map((o) => ({
      '@type': 'Offer',
      name: o.name,
      url: `${siteConfig.url}${PATH}#${o.name.toLowerCase()}`,
      priceSpecification: { '@type': 'PriceSpecification', price: String(o.price), priceCurrency: 'EUR', valueAddedTaxIncluded: false },
    })),
  }

  return (
    <main className="bg-void text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className={`${WRAP} grid items-center gap-x-16 gap-y-12 pb-20 pt-32 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:pb-28 lg:pt-40`}>
        <div>
          <h1 className="font-display text-[2.6rem] font-semibold leading-[1.05] tracking-[-0.035em] text-balance sm:text-6xl">
            A year with an AI architect beside you.
          </h1>
          <p className="mt-7 max-w-[34rem] text-pretty text-xl leading-relaxed text-white/80">
            I’m Frank Riemer. We work through your AI decisions together for twelve months, and in the first 90 days I set up agents for one real job in your own ChatGPT, Codex or Claude account.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <a href="#apply" data-tier="gold" className={`${BUTTON} bg-amber-300 text-void hover:bg-amber-200`}>Apply for Gold</a>
            <a href="#platinum" className={`inline-flex min-h-11 items-center text-lg ${LINK}`}>See Platinum</a>
          </div>
          <p className="mt-8 max-w-[34rem] text-lg text-white/75">
            Gold is {euro(price)} plus VAT for the year{open ? ` if you apply by ${GOLD.applyByText}` : ''}. I take six Gold clients in 2027.
          </p>
        </div>
        <figure>
          <Image
            src="/images/orchestrator-lab/frank-teaching.webp"
            alt="Frank Riemer speaking into a microphone to a room, one hand open."
            width={1000}
            height={1000}
            priority
            sizes="(min-width: 1024px) 520px, 100vw"
            className="aspect-[4/5] w-full rounded-2xl object-cover object-top max-lg:aspect-[4/3]"
          />
          <figcaption className="mt-3 text-sm leading-relaxed text-white/60">Speaking in 2025. Former Oracle role, no current endorsement implied.</figcaption>
        </figure>
      </section>

      <section id="gold" className="scroll-mt-20 border-t border-white/10">
        <div className={`${WRAP} ${SECTION}`}>
          <h2 className={`${H2} max-w-[20em]`}>Gold: what happens in your year</h2>
          <ol className="mt-12 lg:mt-16">
            {YEAR.map(([when, title, what]) => (
              <li key={when} className="grid gap-x-12 border-l border-amber-300/50 pb-12 pl-7 last:pb-0 lg:grid-cols-[11rem_minmax(0,1fr)] lg:pl-10">
                <p className="relative text-base font-medium leading-8 text-amber-300">
                  <span aria-hidden className="absolute -left-7 top-[11px] h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-amber-300 lg:-left-10" />
                  {when}
                </p>
                <div>
                  <h3 className="font-display text-2xl font-semibold leading-8 tracking-[-0.02em]">{title}</h3>
                  <p className={`mt-3 max-w-[40rem] ${BODY}`}>{what}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-16 grid gap-x-16 gap-y-10 rounded-2xl border border-amber-300/30 bg-[#111113] p-7 sm:p-10 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            <div>
              <p className="font-display text-6xl font-semibold tracking-[-0.04em] sm:text-7xl">{euro(price)}</p>
              <p className="mt-3 text-lg text-white/75">for the year, plus VAT</p>
              <a href="#apply" data-tier="gold" className={`mt-8 ${BUTTON} bg-amber-300 text-void hover:bg-amber-200`}>Apply for Gold</a>
            </div>
            <ul className="space-y-5 self-center text-lg leading-relaxed text-white/80">
              <li>
                {open
                  ? `This price holds if you apply by ${GOLD.applyByText}, even if we talk in January. After that Gold costs ${euro(GOLD.fullPrice)}, the same as four single quarters of Founder’s Circle.`
                  : 'That is the price of four single quarters of Founder’s Circle, with the opening session and the agent setup included.'}
              </li>
              <li>If the first call shows it’s the wrong fit, you get all your money back. Later you can stop after any quarter and I refund the ones that have not started.</li>
              <li>I take six Gold clients in 2027, because I do the calls, the briefs and the setup myself.</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="platinum" className="scroll-mt-20 border-t border-white/10 bg-[#111113]">
        <div className={`${WRAP} ${SECTION} grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]`}>
          <div>
            <h2 className={H2}>Platinum: your whole AI system, built with you</h2>
            <p className={`mt-6 ${BODY}`}>For a company or family office that wants more than one job done, and wants to bring other founders along.</p>
            <p className="mt-10 font-display text-5xl font-semibold tracking-[-0.04em] sm:text-6xl">{euro(PLATINUM.price)}</p>
            <p className="mt-3 text-lg text-white/75">for the year, plus VAT. One place in 2027.</p>
            <a href="#apply" data-tier="platinum" className={`mt-8 ${BUTTON} border border-white/40 text-white hover:bg-white/10`}>Apply for Platinum</a>
          </div>
          <dl className="border-b border-white/15 lg:self-center">
            {PLATINUM_YEAR.map(([title, what]) => (
              <div key={title} className="border-t border-white/15 py-6">
                <dt className="font-display text-xl font-semibold tracking-[-0.02em]">{title}</dt>
                <dd className={`mt-2 ${BODY}`}>{what}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t border-white/10">
        <div className={`${WRAP} ${SECTION} grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]`}>
          <h2 className={H2}>Questions</h2>
          <div className="border-b border-white/15">
            {questions.map(([q, a]) => (
              <details key={q} className="group border-t border-white/15">
                <summary className="flex min-h-[68px] cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-medium outline-none focus-visible:ring-2 focus-visible:ring-amber-300 [&::-webkit-details-marker]:hidden">
                  {q}
                  <span aria-hidden className="text-3xl font-light text-white/60 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none">+</span>
                </summary>
                <p className={`max-w-2xl pb-7 ${BODY}`}>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="apply" className="scroll-mt-20 border-t border-white/10 bg-[#111113]">
        <div className={`${WRAP} ${SECTION} grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]`}>
          <div>
            <h2 className={H2}>Apply in three minutes</h2>
            <p className={`mt-6 ${BODY}`}>I read every application myself and write back within two working days. You pay nothing until we have talked.</p>
            {open && <p className={`mt-4 ${BODY}`}>For Gold at {euro(GOLD.yearPrice)}, send it by {GOLD.applyByText}.</p>}
          </div>
          <ApplyForm />
        </div>
      </section>

      <section className="border-t border-white/10">
        <div className={`${WRAP} ${SECTION}`}>
          <h2 className={H2}>Start smaller</h2>
          <ul className="mt-10 border-b border-white/15">
            {START_SMALLER.map(([title, what, href]) => (
              <li key={href} className="border-t border-white/15">
                <Link href={href} className="group grid gap-x-12 gap-y-1 py-6 outline-none focus-visible:ring-2 focus-visible:ring-amber-300 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_1.5rem] lg:items-baseline">
                  <span className="font-display text-xl font-semibold tracking-[-0.02em] group-hover:underline group-hover:underline-offset-4">{title}</span>
                  <span className={BODY}>{what}</span>
                  <span aria-hidden className="hidden text-xl text-white/60 lg:block">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  )
}
