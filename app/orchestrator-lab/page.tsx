import type { ReactElement, ReactNode } from 'react'
import { Geist } from 'next/font/google'
import Image from 'next/image'
import Link from 'next/link'

import { Part } from '@/components/orchestrator-lab/Blueprint'
import { CallBar } from '@/components/orchestrator-lab/CallBar'
import { CallForm } from '@/components/orchestrator-lab/CallForm'
import { Stage } from '@/components/orchestrator-lab/Stage'
import { System } from '@/components/orchestrator-lab/System'
import { JOBS, LAB, WEEKS } from '@/data/orchestrator-lab'
import { createMetadata, siteConfig } from '@/lib/seo'

const geist = Geist({ subsets: ['latin'], display: 'swap' })

const PATH = '/orchestrator-lab'
const DESCRIPTION =
  'A six-week live residency for founders with Frank Riemer. Put AI agents on one real job in your own company, prove they get it right, and keep the system. Ten seats, from 1 February 2027, €1,490 plus VAT.'

export const metadata = createMetadata({
  title: 'AI-Native Residency: rebuild how your company runs',
  description: DESCRIPTION,
  path: PATH,
  image: '/images/orchestrator-lab/og-blueprint.jpg',
})

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Course',
  name: 'AI-Native Residency',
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
const H2 = 'text-[2.15rem] font-medium leading-[1.08] tracking-[-0.045em] text-balance sm:text-5xl lg:text-[3.5rem]'
const SECTION = 'py-20 lg:py-32'
const LINK = 'underline decoration-current/40 underline-offset-4 outline-none hover:decoration-current focus-visible:ring-2 focus-visible:ring-current'
const BUTTON =
  'inline-flex min-h-[52px] items-center rounded-full px-7 text-[17px] font-medium outline-none transition-[background-color,transform] duration-150 focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98]'

const WEEKLY = [
  ['Tuesday, 18:00', 'Ninety minutes live. You build.'],
  ['Thursday', 'Open hour for whatever is stuck.'],
  ['Friday, 12:00', 'You hand in that week’s part.'],
  ['Monday, 12:00', 'Frank’s written review is back.'],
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
  ['Why is it called a residency?', 'You learn on a real case, and someone experienced reviews your work every week. Your case is a job in your own company. Everything is online and you keep running your business. We don’t invest and we take no shares.'],
  ['Do I have to write code?', 'No. Claude Code writes the code, and you specify it and test it. If you do write code, you go further into the server and the evaluation. You need a computer you can install software on, and a paid Claude plan that includes Claude Code. Your system is plain files, so it can move to another tool later.'],
  ['How much time does it take?', 'Four to five hours a week, including the live session.'],
  ['Which job should I bring?', 'One that matters, comes back at least every month and leaves something you can check. For these six weeks, leave out anything that moves money by itself or decides about somebody’s job.'],
  ['What do I pay?', LAB.price],
  ['Who can buy?', 'Companies and self-employed people. You buy as a business and get a business invoice.'],
  ['What if I change my mind?', <>Until 3 March you can leave for any reason and get all your money back, as our <a className={LINK} href="/legal/refund">refund policy</a> says.</>],
  ['What if my system does not pass by week six?', 'Passing means your system gets through the evaluation you wrote for your own job in week five, on cases you and Frank agreed. If you came every week, handed in your work, and it still does not pass, we keep working on it with you until 26 March. If it does not pass then, you get all your money back.'],
  ['What do I keep?', 'All of it: your mission, memory, tools, evaluation and handover, and the reference system it started from. It runs on your own accounts and stays yours.'],
  ['What is the founding year?', 'Starlight Intelligence opens a year of live evenings on 27 January 2027, and your place is included. If you get your fee back, the year ends with it, or you keep it for €1,000. It opens with at least eight people, and residents count. If it does not open, the residency runs as planned.'],
  ['Can I study something before I decide?', <>Yes. We sorted <Link className={LINK} href="/orchestrator-lab/talks">sixteen talks</Link> and marked the clips to open first. They are free, and we don’t ask for your email.</>],
]

/** The claim in full strength, what it means right behind it. */
function Claim({ children, then, as: As = 'h2', className = '' }: { children: ReactNode; then: ReactNode; as?: 'h2' | 'h3'; className?: string }): ReactElement {
  return (
    <As className={className}>
      {children} <span className="block opacity-60">{then}</span>
    </As>
  )
}

export default function OrchestratorLabPage(): ReactElement {
  return (
    <main data-lab className={`${geist.className} bg-[#f5f6f7] text-void`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Hides the site’s cursor glow. `clip` stops sideways overflow like `hidden` does, and lets the drawing stay in place while the text scrolls.
          On phones the idle music button would sit on the drawing, so it shows only when a track is loaded. */}
      <style>{'body:has([data-lab]) [data-cursor-spotlight]{display:none}html:has([data-lab]),body:has([data-lab]),body:has([data-lab]) #main{overflow-x:clip}@media(max-width:1023px){body:has([data-lab]) aside[aria-label="Music player"]:has(>button[aria-label="Music by FrankX"]){display:none}}'}</style>

      <section className="bg-void text-white">
        <System
          intro={
            <>
              <h1 className="max-w-[7.6em] text-[clamp(2.9rem,5.6vw,5.6rem)] font-medium leading-[0.99] tracking-[-0.055em] text-balance">Rebuild how your company runs.</h1>
              <p className="mt-7 max-w-[33rem] text-pretty text-xl leading-[1.5] text-white/85">
                The AI-Native Residency is six live weeks for founders, with Frank Riemer. You put AI agents on one real job in your own company, prove they get it right, and keep the system.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
                <a href="#call" className={`${BUTTON} bg-white text-void hover:bg-white/85 focus-visible:ring-white focus-visible:ring-offset-void`}>Ask for a 20-minute call</a>
                <a href="#blueprint" className="inline-flex min-h-11 items-center text-[17px] font-medium outline-none hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-white">See what it does<span aria-hidden className="ml-2">↓</span></a>
              </div>
              <p className="mt-9 text-[17px] text-white/75">1 February to 12 March. Ten seats. €1,490 plus VAT.</p>
            </>
          }
          title={<Claim className={H2} then="See what breaks.">Take a part out.</Claim>}
          note={
            <p className="mt-6 max-w-[35rem] text-pretty text-base leading-relaxed text-white/75">
              Our own benchmark, 22 December 2026, on the reference system you start from. One Claude model, an invented company and rules we wrote, so your numbers will differ. You measure yours in week five.{' '}
              <a className={LINK} href="/data/orchestrator-lab/benchmark-2026-12-22.json" download>Download the data</a>
            </p>
          }
        />
      </section>

      <section id="weeks" className={`${WRAP} ${SECTION}`}>
        <Claim className={`${H2} max-w-[22em]`} then="At the end it runs in your company, and it belongs to you.">Every week you build one part.</Claim>
        <ol className="mt-14 [--plate:#f5f6f7] [--you:#a06a10] lg:mt-20">
          {WEEKS.map((w, i) => (
            <li key={w.name} className="grid grid-cols-[minmax(0,1fr)_6.5rem] items-center gap-x-6 gap-y-4 border-t border-void/20 py-8 lg:grid-cols-[11rem_minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-x-14 lg:py-9">
              <div className="col-start-2 row-start-1 lg:col-start-1"><Part part={w.part} /></div>
              <div className="col-start-1 row-start-1 lg:col-start-2">
                <p className="text-[17px] text-void/70">Week {i + 1}, {w.date}</p>
                <h3 className="mt-1 text-[1.75rem] font-medium leading-tight tracking-[-0.035em] lg:text-[2.1rem]">{w.name}</h3>
                <p className="mt-2 hidden max-w-[34rem] text-pretty text-lg leading-relaxed text-void/80 lg:block">{w.build}</p>
              </div>
              <div className="col-span-2 lg:col-span-1 lg:col-start-3">
                <p className="text-pretty text-lg leading-relaxed text-void/80 lg:hidden">{w.build}</p>
                <p className="mt-3 max-w-[22rem] text-pretty text-lg font-medium leading-snug lg:mt-0 lg:text-xl lg:leading-snug">{w.yours}</p>
              </div>
            </li>
          ))}
        </ol>
        <details className="group border-y border-void/20">
          <summary className="flex min-h-[72px] cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-medium outline-none focus-visible:ring-2 focus-visible:ring-void [&::-webkit-details-marker]:hidden lg:text-xl">
            The research behind the six weeks
            <span aria-hidden className="text-3xl font-light transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none">+</span>
          </summary>
          <dl className="grid gap-x-16 gap-y-10 pb-12 pt-4 lg:grid-cols-2">
            {WEEKS.map((w) => (
              <div key={w.name}>
                <dt className="text-xl font-medium">{w.name}: {w.finding.figure}</dt>
                <dd className="mt-2 max-w-[36rem] text-pretty text-lg leading-relaxed text-void/80">
                  {w.finding.text}{' '}
                  <a className={LINK} href={w.finding.href} target="_blank" rel="noopener noreferrer">{w.finding.cite}</a>
                </dd>
              </div>
            ))}
          </dl>
        </details>
      </section>

      <section className="bg-white">
        <div className={`${WRAP} ${SECTION}`}>
          <Claim className={`${H2} max-w-[20em]`} then="The next one is yours to build.">Start with one job.</Claim>
          <ul className="mt-14 border-b border-void/20 lg:mt-20">
            {JOBS.map((job) => (
              <li key={job.name} className="border-t border-void/20">
                <a
                  href="#call"
                  data-job={job.name}
                  className="group grid gap-x-10 gap-y-1 py-6 outline-none transition-colors duration-150 hover:bg-[#f5f6f7] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-void lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,1.3fr)_2rem] lg:items-baseline lg:py-7"
                >
                  <span className="text-2xl font-medium leading-tight tracking-[-0.03em] lg:text-[1.75rem]">{job.name}</span>
                  <span className="text-lg text-void/80">{job.does}</span>
                  <span className="text-lg">Yours: {job.keep}</span>
                  <span aria-hidden className="hidden text-2xl transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transition-none lg:block">→</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className={`${geist.className} text-white`}>
        <Stage>
          <Claim className={`${H2} max-w-[9em]`} then="You decide when it sounds right.">Agents do the work.</Claim>
          <p className="mt-6 max-w-[25rem] text-pretty text-xl leading-[1.5] text-white/85">Every fork is one part of a team that plans, writes, joins and checks. The gold one is you. Touch one to hear it.</p>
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
          <div className="px-5 py-20 sm:px-10 lg:self-center lg:px-16 lg:py-28 xl:px-20">
            <Claim className={H2} then="Frank reads everything you build.">Ten founders.</Claim>
            <p className="mt-6 max-w-[34rem] text-pretty text-xl leading-[1.5] text-void/80">Frank Riemer designed enterprise AI Centers of Excellence across EMEA and now builds Starlight Intelligence from Amsterdam.{' '}
              <a className={`${LINK} text-void`} href="https://www.linkedin.com/in/frank-x-riemer" target="_blank" rel="noopener noreferrer">Frank on LinkedIn</a></p>
            <dl className="mt-10 border-b border-void/20">
              {WEEKLY.map(([day, what]) => (
                <div key={day} className="grid gap-x-6 gap-y-1 border-t border-void/20 py-4 sm:grid-cols-[10rem_1fr]">
                  <dt className="text-lg font-medium">{day}</dt>
                  <dd className="text-lg text-void/80">{what}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[17px] text-void/80">Four to five hours a week. All times are Amsterdam time.</p>
          </div>
        </div>
      </section>

      <section id="offer" className={`${WRAP} ${SECTION} scroll-mt-16`}>
        <div className="grid gap-x-20 gap-y-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div>
            <Claim className={H2} then="One system. Yours.">Six weeks.</Claim>
            <p className="mt-10 text-[4.5rem] font-medium leading-none tracking-[-0.06em] sm:text-[6.5rem]">€1,490</p>
            <p className="mt-4 max-w-[26rem] text-lg text-void/80">plus VAT, for one person. {LAB.dates}, live online.</p>
            <a href="#call" className={`mt-8 ${BUTTON} bg-void text-white hover:bg-void/80 focus-visible:ring-void`}>Ask for a 20-minute call</a>
            <p className="mt-5 max-w-[26rem] text-lg text-void/80">We talk first and you pay afterwards. Your seat is held once it’s paid.</p>
          </div>
          <ul className="border-b border-void/20 lg:self-center">
            {INCLUDED.map((line) => (
              <li key={line} className="border-t border-void/20 py-4 text-lg leading-snug">{line}</li>
            ))}
          </ul>
        </div>
        <div className="mt-20 grid gap-x-20 gap-y-12 border-t border-void/20 pt-10 lg:mt-28 lg:grid-cols-3 lg:gap-x-14">
          <div>
            <h3 className="text-2xl font-medium tracking-[-0.03em]">Leave by 3 March, get everything back</h3>
            <p className="mt-3 text-pretty text-lg leading-relaxed text-void/80">You’d be in the first group, so there are no reviews to show you yet. Until 3 March you can leave for any reason and get all your money back.</p>
          </div>
          <div>
            <h3 className="text-2xl font-medium tracking-[-0.03em]">If your system doesn’t pass, get everything back</h3>
            <p className="mt-3 text-pretty text-lg leading-relaxed text-void/80">You set its test in week five. If you came every week, handed in your work, and it still doesn’t pass by 26 March, you get all your money back.</p>
          </div>
          <div>
            <h3 className="text-2xl font-medium tracking-[-0.03em]">Made for founders who are the bottleneck</h3>
            <p className="mt-3 text-pretty text-lg leading-relaxed text-void/80">You run a company, a practice or a team. You use AI most days, and too much still waits for you. It is the wrong place for an introduction to AI, or if you want someone to build the system for you.</p>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className={`${WRAP} ${SECTION} grid gap-x-20 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]`}>
          <h2 className={H2}>Questions</h2>
          <div className="border-b border-void/20">
            {QUESTIONS.map(([q, a]) => (
              <details key={q} className="group border-t border-void/20">
                <summary className="flex min-h-[68px] cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-medium outline-none focus-visible:ring-2 focus-visible:ring-void [&::-webkit-details-marker]:hidden lg:text-xl">
                  {q}
                  <span aria-hidden className="text-3xl font-light transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none">+</span>
                </summary>
                <p className="max-w-2xl pb-7 text-lg leading-relaxed text-void/80">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="call" className="bg-void text-white">
        <div className={`${WRAP} ${SECTION} grid gap-x-24 gap-y-14 lg:grid-cols-2`}>
          <div>
            <Claim className={H2} then="Frank tells you whether it fits, and where to start.">Bring one job.</Claim>
            <ol className="mt-12 max-w-[34rem] text-lg leading-relaxed">
              {['You describe the job in two or three lines.', 'Frank replies with a few times for a 20-minute call, usually within two working days.', 'If it fits, you get an invoice or a payment link after the call.'].map((line, i) => (
                <li key={line} className="grid grid-cols-[2.5rem_1fr] border-t border-white/20 py-4 last:border-b">
                  <span className="tabular-nums text-white/60">{i + 1}</span>
                  {line}
                </li>
              ))}
            </ol>
          </div>
          <CallForm />
        </div>
      </section>

      <CallBar />
    </main>
  )
}
