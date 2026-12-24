import type { ReactElement, ReactNode } from 'react'
import { Geist } from 'next/font/google'
import Image from 'next/image'
import Link from 'next/link'

import { CallBar } from '@/components/orchestrator-lab/CallBar'
import { CallForm } from '@/components/orchestrator-lab/CallForm'
import { Proof } from '@/components/orchestrator-lab/Proof'
import { QuoteDesk } from '@/components/orchestrator-lab/QuoteDesk'
import { Stage } from '@/components/orchestrator-lab/Stage'
import { JOBS, LAB, SETUPS, WEEKS } from '@/data/orchestrator-lab'
import { createMetadata, siteConfig } from '@/lib/seo'

const geist = Geist({ subsets: ['latin'], display: 'swap' })

const PATH = '/orchestrator-lab'
const DESCRIPTION =
  'Six live weeks for founders with Frank Riemer. Build one job in your company that AI agents do on their own, so only the exceptions reach you. Ten seats, from 1 February 2027, €1,490 plus VAT.'

export const metadata = createMetadata({
  title: 'The Orchestrator Lab: AI agents that stop waiting on you',
  description: DESCRIPTION,
  path: PATH,
  image: '/images/orchestrator-lab/og-agents.jpg',
})

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Course',
  name: 'The Orchestrator Lab',
  description: DESCRIPTION,
  url: `${siteConfig.url}${PATH}`,
  provider: { '@type': 'Organization', name: siteConfig.shortName, url: siteConfig.url },
  offers: { '@type': 'Offer', price: '1490', priceCurrency: 'EUR', category: 'Paid', priceSpecification: { '@type': 'PriceSpecification', price: '1490', priceCurrency: 'EUR', valueAddedTaxIncluded: false }, url: `${siteConfig.url}${PATH}#call` },
  hasCourseInstance: {
    '@type': 'CourseInstance',
    courseMode: 'Online',
    startDate: '2027-02-01',
    endDate: '2027-03-12',
    courseWorkload: 'PT5H',
    instructor: { '@type': 'Person', name: 'Frank Riemer' },
  },
}

const WRAP = 'mx-auto max-w-[1440px] px-5 sm:px-10 xl:px-16'
const H2 = 'text-[2.5rem] font-bold leading-[0.98] tracking-[-0.05em] text-balance sm:text-6xl lg:text-[4.75rem]'
const SECTION = 'py-16 sm:py-20 lg:py-32'
const LINK = 'underline decoration-current/40 underline-offset-4 outline-none hover:decoration-current focus-visible:ring-2 focus-visible:ring-current'
const BUTTON =
  'inline-flex min-h-[56px] items-center rounded-[10px] px-7 text-lg font-semibold outline-none transition-[background-color,transform] duration-150 focus-visible:ring-2 focus-visible:ring-[#0b0d10] focus-visible:ring-offset-2 active:scale-[0.98]'

const WEEKLY = [
  ['Tuesday, 18:00', 'Ninety minutes live, mostly building.'],
  ['Thursday', 'Open hour. Bring what’s stuck.'],
  ['Friday, 12:00', 'You hand in what you built.'],
  ['Monday, 12:00', 'You have Frank’s written review.'],
]

const INCLUDED = [
  'Six live sessions of 90 minutes, Tuesdays, 18:00 to 19:30 Amsterdam time, with recordings of the teaching',
  'A written review by Frank of everything you hand in',
  'A 30-minute session alone with Frank in week three',
  'The weekly open hour, until the end of June',
  'Our working system with its code, tests and results, for you to build on',
  'Six skills your agents can load, one for each week’s work',
  'The Starlight founding year: eleven live evenings and a community of builders, 27 January 2027 to 26 January 2028',
]

const QUESTIONS: [string, ReactNode][] = [
  ['Do I have to write code?', 'No. Claude Code writes the code, and you specify it and test it. If you do write code, you go further into the server and the evaluation. You need a computer you can install software on, and a paid Claude plan that includes Claude Code. Your system is plain files, so it can move to another tool later.'],
  ['How much time does it take?', 'Four to five hours a week, including the live session.'],
  ['Which job should I bring?', 'One that matters, comes back at least every month and leaves something you can check. For these six weeks, leave out anything that moves money by itself or decides about somebody’s job.'],
  ['What do I pay?', LAB.price],
  ['Who can buy?', 'Companies and self-employed people. You buy as a business and get a business invoice.'],
  ['What if I change my mind?', <>Until 3 March you can leave for any reason and get all your money back, as our <a className={LINK} href="/legal/refund">refund policy</a> says.</>],
  ['What if my system does not pass by week six?', 'Passing means your system gets through the evaluation you wrote for your own job in week five, on cases you and Frank agreed. If you came every week, handed in your work, and it still does not pass, we keep working on it with you until 26 March. If it does not pass then, you get all your money back.'],
  ['What do I keep?', 'All of it: your brief, memory, tools, tests and handover, and the reference system it started from. It runs on your own accounts and stays yours.'],
  ['What is the founding year?', 'Starlight Intelligence opens a year of live evenings on 27 January 2027, and your place is included. If you get your lab fee back, the year ends with it, or you keep it for €1,000. It opens with at least eight people, and lab members count. If it does not open, the lab runs as planned.'],
  ['Can I study something before I decide?', <>Yes. We sorted <Link className={LINK} href="/orchestrator-lab/talks">sixteen talks</Link> and marked the clips to open first. They are free, and we don’t ask for your email.</>],
]

export default function OrchestratorLabPage(): ReactElement {
  return (
    <main data-lab className={`${geist.className} bg-[#eef1f4] text-[#0b0d10]`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* The site’s cursor glow is made for dark pages. */}
      <style>{'body:has([data-lab]) [data-cursor-spotlight]{display:none}'}</style>

      <section className={`${WRAP} grid items-center gap-x-16 gap-y-12 pb-16 pt-28 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:pb-24 lg:pt-32`}>
        <div>
          <h1 className="max-w-[6.4em] text-[clamp(3.5rem,8vw,7.4rem)] font-bold leading-[0.92] tracking-[-0.058em] text-balance">Your agents are waiting on you.</h1>
          <p className="mt-7 max-w-[35rem] text-pretty text-xl leading-[1.45] lg:text-[1.4rem]">
            The Orchestrator Lab is six live weeks for founders, with Frank Riemer. You leave with one job in your company that AI agents do on their own. Only the exceptions reach you.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
            <a href="#call" className={`${BUTTON} bg-[#ff4a1c] hover:bg-[#ff6b44]`}>Ask for a 20-minute call</a>
            <p className="max-w-[19rem] text-pretty text-lg leading-snug">Starts 1 February. Four to five hours a week. Ten seats, €1,490 plus VAT.</p>
          </div>
        </div>
        <QuoteDesk />
      </section>

      <section id="now" className="scroll-mt-16 bg-[#0b0d10] text-white">
        <div className={`${WRAP} ${SECTION}`}>
          <h2 className="text-[clamp(3rem,8.2vw,7.5rem)] font-bold leading-[0.93] tracking-[-0.058em]">
            <span className="inline-block">Same AI.</span> <span className="inline-block">0 out of 18.</span>
            <br />
            Then 18 out of&nbsp;18.
          </h2>
          <p className="mb-12 mt-8 max-w-[40rem] text-pretty text-xl leading-[1.45] text-white/90 lg:mb-16 lg:text-2xl lg:leading-[1.4]">
            Another agent won’t get you out of the middle. A better setup will. We gave the same model the same job three times, and changed only what it was told and what it remembered.
          </p>
          <Proof />
          <p className="mt-6 max-w-[52rem] text-pretty text-[17px] leading-relaxed text-white/80">
            Our own test on 22 December 2026: six cases, three runs each, one Claude model, every result checked by a program. The company is made up and we wrote its rules, so it proves nothing about your numbers. You measure those yourself in week five.{' '}
            <a className={LINK} href="/data/orchestrator-lab/benchmark-2026-12-22.json" download>Download the data</a>
          </p>
        </div>
      </section>

      <section className="bg-white">
        <div className={`${WRAP} ${SECTION}`}>
          <h2 className={`${H2} max-w-[12em]`}>Which job would you hand over first?</h2>
          <ul className="mt-12 border-b border-[#0b0d10] lg:mt-16">
            {JOBS.map((job) => (
              <li key={job.name} className="border-t border-[#0b0d10]">
                <a
                  href="#call"
                  data-job={job.name}
                  className="group grid gap-x-10 gap-y-1 py-6 outline-none transition-colors duration-150 hover:bg-[#ff4a1c] focus-visible:bg-[#ff4a1c] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.6fr)_minmax(0,1.3fr)_2rem] lg:items-baseline lg:px-4"
                >
                  <span className="text-[1.75rem] font-semibold leading-tight tracking-[-0.035em] lg:text-4xl">{job.name}</span>
                  <span className="text-lg lg:text-xl">{job.does}</span>
                  <span className="text-lg font-semibold lg:text-xl">Stays yours: {job.keep}</span>
                  <span aria-hidden className="hidden text-2xl transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transition-none lg:block">→</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-8 max-w-[40rem] text-pretty text-xl leading-[1.45]">You build one of these in six weeks. You keep everything you need to build the next one.</p>
        </div>
      </section>

      <section className={`${WRAP} ${SECTION}`}>
        <h2 className={H2}>You ship something every week.</h2>
        <ol className="mt-12 lg:mt-16">
          {WEEKS.map((w, i) => (
            <li key={w.name} className="grid gap-x-12 gap-y-5 border-t-2 border-[#0b0d10] py-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:py-10">
              <div>
                <p className="text-lg text-[#3d444b]">Week {i + 1}, {w.date}</p>
                <h3 className="mt-1 text-[2rem] font-semibold leading-tight tracking-[-0.04em] lg:text-[2.75rem]">{w.name}</h3>
                <p className="mt-3 max-w-[36rem] text-pretty text-lg leading-relaxed lg:text-xl lg:leading-relaxed">{w.build}</p>
              </div>
              <div className="lg:pt-9">
                <p className="text-lg text-[#3d444b]">You keep</p>
                <p className="mt-1 max-w-[24rem] text-pretty text-2xl font-semibold leading-tight tracking-[-0.03em]">{w.yours}</p>
              </div>
            </li>
          ))}
        </ol>
        <details className="group border-y-2 border-[#0b0d10]">
          <summary className="flex min-h-[72px] cursor-pointer list-none items-center justify-between gap-6 py-4 text-xl font-semibold outline-none focus-visible:ring-2 focus-visible:ring-[#0b0d10] [&::-webkit-details-marker]:hidden">
            The research behind the six weeks
            <span aria-hidden className="text-3xl font-light transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none">+</span>
          </summary>
          <dl className="grid gap-x-16 gap-y-10 pb-12 pt-4 lg:grid-cols-2">
            {WEEKS.map((w) => (
              <div key={w.name}>
                <dt className="text-xl font-semibold">{w.name}: {w.finding.figure}</dt>
                <dd className="mt-2 max-w-[36rem] text-pretty text-lg leading-relaxed">
                  {w.finding.text}{' '}
                  <a className={LINK} href={w.finding.href} target="_blank" rel="noopener noreferrer">{w.finding.cite}</a>
                </dd>
              </div>
            ))}
          </dl>
        </details>
      </section>

      <section className="bg-[#ff4a1c]">
        <div className={`${WRAP} ${SECTION}`}>
          <h2 className={H2}>
            60 invoices.
            <br />
            <span className="inline-block">10 seconds.</span> <span className="inline-block">10 cents.</span>
          </h2>
          <dl className="mt-12 grid gap-x-12 gap-y-8 sm:grid-cols-3 lg:mt-16">
            {SETUPS.map((c) => (
              <div key={c.setup} className="border-t-[3px] border-[#0b0d10] pt-4">
                <dt className="text-xl font-semibold lg:text-2xl">{c.setup}</dt>
                <dd className="mt-1 text-xl tabular-nums lg:text-2xl">{Math.round(c.seconds)} seconds, {Math.round(c.usd * 100)} cents</dd>
              </div>
            ))}
          </dl>
          <p className="mt-10 max-w-[44rem] text-pretty text-xl leading-[1.45]">
            Every setup got everything right. Splitting the work over four agents saved 16 seconds for 2 cents more. The checker doubled the cost and had nothing to correct, so we took it out. In week four you run the same comparison on your own job.
          </p>
        </div>
      </section>

      <div className={`${geist.className} text-white`}>
        <Stage>
          <h2 className={`${H2} max-w-[7.5em]`}>You decide when it sounds right.</h2>
          <p className="mt-6 max-w-[27rem] text-pretty text-xl leading-[1.45] text-white/90">
            Six parts do the work: they plan, write, join and check. The gold one is you. Touch a fork to hear it.
          </p>
        </Stage>
      </div>

      <section className="bg-white">
        <div className="mx-auto grid max-w-[1760px] lg:grid-cols-2 lg:items-stretch">
          <Image
            src="/images/orchestrator-lab/frank-teaching.webp"
            alt="Frank Riemer speaking into a microphone to a room, one hand open."
            width={1000}
            height={1000}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="aspect-square w-full object-cover object-top sm:aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[44rem]"
          />
          <div className="px-5 py-16 sm:px-10 lg:px-16 lg:py-28 xl:px-20">
            <h2 className="text-[2.5rem] font-bold leading-[0.98] tracking-[-0.05em] text-balance sm:text-6xl">Ten seats, so Frank can read everything you build.</h2>
            <p className="mt-6 max-w-[34rem] text-pretty text-xl leading-[1.45]">Frank Riemer designed enterprise AI Centers of Excellence across EMEA and now builds Starlight Intelligence from Amsterdam.{' '}
              <a className={LINK} href="https://www.linkedin.com/in/frank-x-riemer" target="_blank" rel="noopener noreferrer">Frank on LinkedIn</a></p>
            <dl className="mt-10 border-b border-[#0b0d10]">
              {WEEKLY.map(([day, what]) => (
                <div key={day} className="grid gap-x-6 gap-y-1 border-t border-[#0b0d10] py-4 sm:grid-cols-[10rem_1fr]">
                  <dt className="text-lg font-semibold">{day}</dt>
                  <dd className="text-lg">{what}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[17px]">All times are Amsterdam time.</p>
          </div>
        </div>
      </section>

      <section id="offer" className={`${WRAP} ${SECTION} scroll-mt-16`}>
        <div className="grid gap-x-20 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div>
            <h2 className={H2}>Get out of the middle by 12 March.</h2>
            <p className="mt-10 text-[4.5rem] font-bold leading-none tracking-[-0.06em] sm:text-[7rem]">€1,490</p>
            <p className="mt-3 text-xl">plus VAT, for one person. {LAB.dates}, live online.</p>
            <a href="#call" className={`mt-8 ${BUTTON} bg-[#0b0d10] text-white hover:bg-[#2a2f36]`}>Ask for a 20-minute call</a>
            <p className="mt-4 max-w-[26rem] text-lg">We talk first and you pay afterwards. Your seat is held once it’s paid.</p>
          </div>
          <ul className="border-b border-[#0b0d10] lg:self-center">
            {INCLUDED.map((line) => (
              <li key={line} className="border-t border-[#0b0d10] py-4 text-lg leading-snug lg:text-xl lg:leading-snug">{line}</li>
            ))}
          </ul>
        </div>
        <div className="mt-16 grid gap-6 lg:mt-24 lg:grid-cols-2">
          <div className="rounded-[18px] bg-white p-7 sm:p-10">
            <h3 className="text-3xl font-semibold tracking-[-0.04em]">Full refund until 3 March</h3>
            <p className="mt-3 text-pretty text-lg leading-relaxed">You’d be in the first group, so there are no reviews to show you yet. Until 3 March you can leave for any reason and get all your money back.</p>
          </div>
          <div className="rounded-[18px] bg-white p-7 sm:p-10">
            <h3 className="text-3xl font-semibold tracking-[-0.04em]">Full refund if your system doesn’t pass</h3>
            <p className="mt-3 text-pretty text-lg leading-relaxed">You set the test for your system in week five. If you came every week, handed in your work, and it still doesn’t pass by 26 March, you get all your money back.</p>
          </div>
        </div>
        <div className="mt-16 grid gap-x-20 gap-y-8 lg:mt-20 lg:grid-cols-2">
          <div>
            <h3 className="text-2xl font-semibold tracking-[-0.03em]">It’s for you if</h3>
            <p className="mt-2 max-w-[34rem] text-pretty text-xl leading-[1.45]">you run a company, a practice or a team, use AI most days, and answer for what it produces.</p>
          </div>
          <div>
            <h3 className="text-2xl font-semibold tracking-[-0.03em]">It’s not for you if</h3>
            <p className="mt-2 max-w-[34rem] text-pretty text-xl leading-[1.45]">you want an introduction to AI, or want someone to build the system for you.</p>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className={`${WRAP} ${SECTION} grid gap-x-20 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]`}>
          <h2 className={H2}>Questions</h2>
          <div className="border-b border-[#0b0d10]">
            {QUESTIONS.map(([q, a]) => (
              <details key={q} className="group border-t border-[#0b0d10]">
                <summary className="flex min-h-[72px] cursor-pointer list-none items-center justify-between gap-6 py-4 text-xl font-semibold outline-none focus-visible:ring-2 focus-visible:ring-[#0b0d10] [&::-webkit-details-marker]:hidden">
                  {q}
                  <span aria-hidden className="text-3xl font-light transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none">+</span>
                </summary>
                <p className="max-w-2xl pb-7 text-lg leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="call" className="scroll-mt-0 bg-[#0b0d10] text-white">
        <div className={`${WRAP} ${SECTION} grid gap-x-24 gap-y-14 lg:grid-cols-2`}>
          <div>
            <h2 className={H2}>Tell Frank which job you’re done with.</h2>
            <p className="mt-6 max-w-[34rem] text-pretty text-xl leading-[1.45] text-white/90">In 20 minutes Frank looks at the job with you, tells you whether it fits the Lab, and where to start.</p>
            <ol className="mt-10 max-w-[34rem] space-y-4 text-lg leading-relaxed text-white/90">
              {['You describe the job in two or three lines.', 'Frank replies with a few times, usually within two working days.', 'If it fits, you get an invoice or a payment link after the call.'].map((line, i) => (
                <li key={line} className="grid grid-cols-[2rem_1fr]">
                  <span className="font-semibold text-[#ff7a55]">{i + 1}</span>
                  {line}
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-[18px] bg-[#16191e] p-6 sm:p-10">
            <CallForm />
          </div>
        </div>
      </section>

      <CallBar />
    </main>
  )
}
