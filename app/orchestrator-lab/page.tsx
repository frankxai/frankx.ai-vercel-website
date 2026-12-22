import type { ReactElement, ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Check } from 'lucide-react'

import { CallBar } from '@/components/orchestrator-lab/CallBar'
import { CallForm } from '@/components/orchestrator-lab/CallForm'
import { Stage } from '@/components/orchestrator-lab/Stage'
import { System } from '@/components/orchestrator-lab/System'
import { CONTEXT, LAB, SETUPS } from '@/data/orchestrator-lab'
import { createMetadata, siteConfig } from '@/lib/seo'

const PATH = '/orchestrator-lab'
const DESCRIPTION =
  'A six-week live lab with Frank Riemer for founders, architects and senior professionals. Design, evaluate and operate an AI agent system on a real process of your own. Ten seats, from 1 February 2027, €1,490 plus VAT.'

export const metadata = createMetadata({
  title: 'The Orchestrator Lab: build and run AI agent systems',
  description: DESCRIPTION,
  path: PATH,
  image: '/images/orchestrator-lab/og.jpg',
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

const WRAP = 'mx-auto max-w-[1760px] px-6 sm:px-10 lg:px-14 xl:px-20'
const H2 = 'font-display text-[2.5rem] font-semibold leading-[1.04] tracking-[-0.035em] text-white text-balance sm:text-5xl lg:text-[4rem]'
const LEAD = 'text-pretty text-lg leading-relaxed text-white/80 lg:text-xl lg:leading-relaxed'
const LINK =
  'text-[#f0c274] underline decoration-[#f0c274]/40 underline-offset-4 outline-none hover:decoration-[#f0c274] focus-visible:ring-2 focus-visible:ring-[#f0c274]'
const BUTTON =
  'inline-flex min-h-[52px] items-center rounded-full bg-[#e9b65a] px-8 text-base font-semibold text-[#171107] outline-none transition-[background-color,transform] duration-150 hover:bg-[#f4c87a] focus-visible:ring-2 focus-visible:ring-[#f0c274] focus-visible:ring-offset-4 focus-visible:ring-offset-void active:scale-[0.98]'

const FACTS = [
  ['Dates', '1 February to 12 March 2027'],
  ['Live', 'Tuesdays, 18:00 to 19:30 Amsterdam time, online'],
  ['Seats', 'Ten'],
  ['Price', '€1,490 plus VAT'],
]

const FOR = [
  ['Founders', 'Put one core process on an agent system before you hire for it, and keep approval over everything that leaves the company.'],
  ['Architects and engineers', 'Go from a working demo to a design you can defend: limits, tests, cost and ownership.'],
  ['Heads of function', 'Redesign one recurring process, with evidence your management and your auditors can read.'],
]

const STACK = [
  ['Model Context Protocol', 'The open standard that connects your tools and data. You write a server with its TypeScript SDK.'],
  ['Agent Skills', 'Your method as a SKILL.md file that agent tools can load.'],
  ['JSON and Git', 'Specification, memory, cases and evidence are plain files with a history.'],
  ['Claude Code', 'Writes the code and runs the model. The model sits behind one command, so you can replace it.'],
]

const WEEKLY = [
  ['Tuesday, 18:00', 'Ninety minutes live, mostly building. The teaching part is recorded.'],
  ['Thursday', 'Open hour for questions about your system.'],
  ['Friday, 12:00', 'You submit what you built.'],
  ['Monday, 12:00', 'You have Frank’s written review.'],
]

const INCLUDED = [
  'Six live sessions of 90 minutes, with recordings of the teaching',
  'A written review by Frank of every submission',
  'A 30-minute session alone with Frank in week three',
  'The weekly open hour, until the end of June',
  'The reference system with its code, tests and evaluation, for you to build on',
  'Six agent skills, one for each week',
  'The Starlight founding year: eleven live evenings and a community of builders, 27 January 2027 to 26 January 2028',
]

const QUESTIONS: [string, ReactNode][] = [
  ['Do I have to write code?', 'No. Claude Code writes the code, and you specify it and test it. If you do write code, you go further into the server and the evaluation. You need a computer you can install software on, and a paid Claude plan that includes Claude Code. Your system is plain files, so it can move to another tool later.'],
  ['How much time does it take?', 'Four to five hours a week, including the live session.'],
  ['Which process should I bring?', 'One that matters, comes back at least every month and leaves something you can check. For these six weeks, leave out anything that moves money by itself or decides about somebody’s job.'],
  ['What do I pay?', LAB.price],
  ['Who can buy?', 'Companies and self-employed people. You buy as a business and get a business invoice.'],
  ['What if I change my mind?', <>Until 3 March you can leave for any reason and get all your money back, as our <a className={LINK} href="/legal/refund">refund policy</a> says.</>],
  ['What if my system does not pass by week six?', 'Passing means your system gets through the evaluation you wrote for your own process in week five, on cases you and Frank agreed. If you came every week, handed in your work, and it still does not pass, we keep working on it with you until 26 March. If it does not pass then, you get all your money back.'],
  ['What do I keep?', 'All of it: your specification, memory, tools, tests and handover, and the reference system it started from. It runs on your own accounts and stays yours.'],
  ['What is the founding year?', 'Starlight Intelligence opens a year of live evenings on 27 January 2027, and your place is included. If you get your lab fee back, the year ends with it, or you keep it for €1,000. It opens with at least eight people, and lab members count. If it does not open, the lab runs as planned.'],
  ['Can I study something before I decide?', <>Yes. We sorted <Link className={LINK} href="/orchestrator-lab/talks">sixteen talks</Link> and marked the clips to open first. They are free, and we don’t ask for your email.</>],
]

/** The longest bar in the speed chart. */
const SLOWEST = Math.max(...SETUPS.map((c) => c.seconds))

export default function OrchestratorLabPage(): ReactElement {
  return (
    <main className="bg-void text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Stage>
        <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-white/60">The Orchestrator Lab</p>
        <h1 className="mt-5 font-display text-[clamp(3.6rem,7.6vw,8.4rem)] font-semibold leading-[0.94] tracking-[-0.045em]">
          You give
          <br />
          the <em className="font-serif font-normal tracking-[-0.02em] text-[#f0c274]">note.</em>
        </h1>
        <p className="mt-6 max-w-[27rem] text-pretty text-[17px] leading-relaxed text-white/85 lg:max-w-[24rem] xl:max-w-[29rem] xl:text-lg xl:leading-relaxed">
          A six-week live lab with Frank Riemer. You design, evaluate and operate an AI agent system on a real process of your own.
        </p>
        <div className="mt-8">
          <a href="#call" className={BUTTON}>Ask for a 20-minute call</a>
          <p className="mt-4 text-[15px] text-white/70">Starts 1 February 2027. Ten seats.</p>
        </div>
      </Stage>

      <section id="now" className="scroll-mt-20">
        <div className={WRAP}>
          <dl className="grid gap-x-10 border-y border-white/[0.14] sm:grid-cols-2 lg:grid-cols-4">
            {FACTS.map(([k, v]) => (
              <div key={k} className="border-white/[0.14] py-5 max-sm:border-b max-sm:last:border-b-0 lg:py-8">
                <dt className="text-[15px] text-white/60">{k}</dt>
                <dd className="mt-1 text-pretty text-lg font-medium leading-snug text-white">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="py-20 lg:py-36">
        <div className={`${WRAP} grid gap-x-20 gap-y-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]`}>
          <div>
            <h2 className={`${H2} max-w-3xl`}>From using AI to being responsible for it.</h2>
            <p className={`mt-7 max-w-2xl ${LEAD}`}>
              A chat helps one person with one task. An agent system does a process again and again, with your data, your tools and your name on the result. That takes a specification, memory, permissions, tests and somebody who can stop it. In this lab you build all of it, for one process that matters to you.
            </p>
          </div>
          <dl>
            {FOR.map(([who, what]) => (
              <div key={who} className="border-t border-white/[0.14] py-6">
                <dt className="font-display text-2xl font-semibold tracking-tight text-white">{who}</dt>
                <dd className="mt-2 text-pretty text-[17px] leading-relaxed text-white/80">{what}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="system" className="scroll-mt-10">
        <div className={WRAP}>
          <h2 className={`${H2} max-w-4xl`}>Six weeks, six layers, one working system.</h2>
          <p className={`mb-10 mt-7 max-w-3xl lg:mb-0 ${LEAD}`}>
            Each week adds one layer to your own system and rests on published research. The files and figures shown are from the reference system you start with, which handles overdue invoices for a company we invented.
          </p>
          <System />
        </div>
      </section>

      <section className="py-20 lg:py-36">
        <div className={WRAP}>
          <h2 className={`${H2} max-w-4xl`}>We measured our own system first.</h2>
          <div className="mt-14 grid gap-x-20 gap-y-20 lg:mt-20 lg:grid-cols-2">
            <div>
              <h3 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">Specification and memory made the difference.</h3>
              <p className="mt-3 text-pretty text-[17px] leading-relaxed text-white/75">Runs in which a program found no error. Six cases, three runs each, same model.</p>
              <dl className="mt-9 space-y-7">
                {CONTEXT.map((c) => (
                  <div key={c.setup}>
                    <div className="flex items-baseline justify-between gap-6 text-[17px]">
                      <dt className="text-white/85">{c.setup}</dt>
                      <dd className="shrink-0 font-semibold tabular-nums text-white">{c.accepted} of {c.runs}</dd>
                    </div>
                    <div aria-hidden className="mt-2.5 h-3 rounded-full bg-white/[0.09]">
                      <div className="h-full rounded-full bg-[#e9b65a]" style={{ width: `${(c.accepted / c.runs) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h3 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">More agents added speed. Quality stayed the same.</h3>
              <p className="mt-3 text-pretty text-[17px] leading-relaxed text-white/75">Sixty invoices in one run, three runs per setup. All nine runs were accepted.</p>
              <dl className="mt-9 space-y-7">
                {SETUPS.map((c) => (
                  <div key={c.setup}>
                    <div className="flex items-baseline justify-between gap-6 text-[17px]">
                      <dt className="text-white/85">{c.setup}</dt>
                      <dd className="shrink-0 font-semibold tabular-nums text-white">{Math.round(c.seconds)} s <span className="font-normal text-white/60">${c.usd.toFixed(3)}</span></dd>
                    </div>
                    <div aria-hidden className="mt-2.5 h-3 rounded-full bg-white/[0.09]">
                      <div className="h-full rounded-full bg-[#e9b65a]" style={{ width: `${(c.seconds / SLOWEST) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <p className="mt-14 max-w-3xl text-pretty text-[15px] leading-relaxed text-white/60">
            Measured on 22 December 2026 with one current Claude model. The test is small, the cases are invented, and we wrote the expected answers. It shows how you will measure your own system, and predicts nothing about its results.{' '}
            <a className={LINK} href="/data/orchestrator-lab/benchmark-2026-12-22.json" download>Download the data</a>
          </p>
        </div>
      </section>

      <section className="pb-20 lg:pb-36">
        <div className={WRAP}>
          <h2 className={`${H2} max-w-4xl`}>Open formats, on your own accounts.</h2>
          <dl className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
            {STACK.map(([k, v]) => (
              <div key={k} className="border-t border-white/[0.14] pt-6">
                <dt className="font-display text-xl font-semibold tracking-tight text-white">{k}</dt>
                <dd className="mt-3 text-pretty text-[17px] leading-relaxed text-white/75">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="pb-20 lg:py-32">
        <div className="mx-auto grid max-w-[1760px] lg:grid-cols-2 lg:items-center">
          <Image
            src="/images/orchestrator-lab/frank-teaching.webp"
            alt="Frank Riemer speaking into a microphone to a room, one hand open."
            width={1000}
            height={1000}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="aspect-square w-full object-cover object-top sm:aspect-[4/3] lg:aspect-[1/1] lg:max-h-[46rem]"
          />
          <div className="px-6 pt-14 sm:px-10 lg:px-16 lg:pt-0 xl:px-24">
            <h2 className={H2}>Taught and reviewed by Frank Riemer.</h2>
            <p className={`mt-6 ${LEAD}`}>Frank designed enterprise AI Centers of Excellence across EMEA and now builds Starlight Intelligence from Amsterdam. The lab has ten seats so that one person can review every system.</p>
            <dl className="mt-10 border-b border-white/[0.12]">
              {WEEKLY.map(([day, what]) => (
                <div key={day} className="grid gap-x-6 gap-y-1 border-t border-white/[0.12] py-4 sm:grid-cols-[9.5rem_1fr]">
                  <dt className="font-medium text-white">{day}</dt>
                  <dd className="text-[17px] leading-relaxed text-white/80">{what}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[15px] text-white/60">All times are Amsterdam time.</p>
          </div>
        </div>
      </section>

      <section id="offer" className="scroll-mt-20 py-20 lg:py-32">
        <div className={WRAP}>
          <div className="rounded-[20px] bg-[#131315] p-7 sm:p-12 xl:p-16">
            <div className="grid gap-x-20 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
              <div>
                <h2 className="text-xl font-medium text-white">The Orchestrator Lab</h2>
                <p className="mt-4 font-display text-6xl font-semibold tracking-[-0.045em] text-white sm:text-8xl">€1,490</p>
                <p className="mt-3 text-[17px] text-white/70">plus VAT, for one person</p>
                <p className="mt-8 max-w-sm text-lg leading-relaxed text-white/85">{LAB.dates}, live online, ten seats.</p>
                <a href="#call" className={`mt-8 ${BUTTON}`}>Ask for a 20-minute call</a>
                <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-white/60">You talk first and pay afterwards. Your seat is held once it is paid.</p>
              </div>
              <ul className="self-center">
                {INCLUDED.map((line) => (
                  <li key={line} className="grid grid-cols-[2.25rem_1fr] py-3 text-lg leading-relaxed text-white/90">
                    <Check className="mt-1.5 h-5 w-5 text-[#e9b65a]" aria-hidden />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-14 grid gap-x-20 gap-y-10 border-t border-white/[0.12] pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
              <div>
                <h3 className="font-display text-2xl font-semibold tracking-tight text-white">Full refund until 3 March</h3>
                <p className="mt-3 max-w-md text-[17px] leading-relaxed text-white/75">Leave for any reason and get all your money back.</p>
              </div>
              <div>
                <h3 className="font-display text-2xl font-semibold tracking-tight text-white">Full refund if your system does not pass</h3>
                <p className="mt-3 max-w-xl text-[17px] leading-relaxed text-white/75">You define the test for your system in week five. If you came every week, handed in your work, and it still does not pass by 26 March, you get all your money back.</p>
              </div>
            </div>
          </div>

          <div className="mt-16 grid gap-x-20 gap-y-10 lg:mt-20 lg:grid-cols-2">
            <div>
              <h3 className="font-display text-2xl font-semibold tracking-tight text-white">This lab is for you if</h3>
              <p className="mt-3 max-w-xl text-pretty text-lg leading-relaxed text-white/80">you run a company, a practice or a team, use AI most days, and answer for what it produces.</p>
            </div>
            <div>
              <h3 className="font-display text-2xl font-semibold tracking-tight text-white">It is not for you if</h3>
              <p className="mt-3 max-w-xl text-pretty text-lg leading-relaxed text-white/80">you want an introduction to AI, or want someone to build the system for you.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-24 lg:pb-36">
        <div className={`${WRAP} grid gap-x-20 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]`}>
          <h2 className={H2}>Questions</h2>
          <div className="border-b border-white/[0.12]">
            {QUESTIONS.map(([q, a]) => (
              <details key={q} className="group border-t border-white/[0.12]">
                <summary className="flex min-h-[68px] cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-[#f0c274] sm:text-xl [&::-webkit-details-marker]:hidden">
                  {q}
                  <span aria-hidden className="text-2xl font-light text-white/60 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none">+</span>
                </summary>
                <p className="max-w-2xl pb-7 text-[17px] leading-relaxed text-white/80">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="call" className="scroll-mt-0 border-t border-white/[0.12] bg-[radial-gradient(ellipse_60%_70%_at_15%_0%,rgba(233,182,90,0.09),transparent)] py-20 lg:py-32">
        <div className={`${WRAP} grid gap-x-24 gap-y-14 lg:grid-cols-2`}>
          <div>
            <h2 className={H2}>Bring one process. Leave with a system that runs it.</h2>
            <p className={`mt-6 max-w-xl ${LEAD}`}>In a 20-minute call Frank looks at the process you want to put on an agent system, tells you whether it suits the lab, and what to start with.</p>
            <ol className="mt-10 max-w-xl space-y-4 text-[17px] leading-relaxed text-white/80">
              {['You describe the process in two or three lines.', 'Frank replies with a few times, usually within two working days.', 'If it fits, you get an invoice or a payment link after the call.'].map((line, i) => (
                <li key={line} className="grid grid-cols-[2rem_1fr]">
                  <span className="font-display font-semibold text-[#f0c274]">{i + 1}</span>
                  {line}
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-[20px] bg-[#131315] p-6 sm:p-10">
            <CallForm />
          </div>
        </div>
      </section>
      <CallBar />
    </main>
  )
}
