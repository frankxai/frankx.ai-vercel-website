import type { ReactElement, ReactNode } from 'react'
import { Geist } from 'next/font/google'
import Image from 'next/image'
import Link from 'next/link'

import { Part } from '@/components/orchestrator-lab/Blueprint'
import { CallBar } from '@/components/orchestrator-lab/CallBar'
import { CallForm } from '@/components/orchestrator-lab/CallForm'
import { Stage } from '@/components/orchestrator-lab/Stage'
import { System } from '@/components/orchestrator-lab/System'
import { DIVISION, JOBS, LAB, PRACTICE, REVIEW_URL, ROLES, WEEKS } from '@/data/orchestrator-lab'
import { createMetadata, siteConfig } from '@/lib/seo'

const geist = Geist({ subsets: ['latin'], display: 'swap' })

const PATH = '/orchestrator-lab'
const DESCRIPTION =
  'Six live weeks for founders with Frank Riemer. Build an AI system for one recurring job: software checks, AI judges, you decide. Ten seats, from 1 February 2027, €1,490 plus VAT.'

export const metadata = createMetadata({
  title: 'Orchestrator Lab: an AI system for one real part of your company',
  description: DESCRIPTION,
  path: PATH,
  image: '/images/orchestrator-lab/og-blueprint.jpg',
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
const H2 = 'text-[2.15rem] font-medium leading-[1.08] tracking-[-0.045em] text-balance sm:text-5xl lg:text-[3.5rem]'
const SECTION = 'py-20 lg:py-32'
const LINK = 'underline decoration-current/40 underline-offset-4 outline-none hover:decoration-current focus-visible:ring-2 focus-visible:ring-current'
const BUTTON =
  'inline-flex min-h-[52px] items-center rounded-full px-7 text-[17px] font-medium outline-none transition-[background-color,transform] duration-150 focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98]'

const WEEKLY = [
  ['Tuesday, 18:00', '90-minute live working session'],
  ['Thursday', 'Open hour for technical questions'],
  ['Friday, 12:00', 'Submission of the week’s component'],
  ['Monday, 12:00', 'Written review from Frank'],
]

const INCLUDED = [
  'Six live sessions of 90 minutes, Tuesdays, 18:00 to 19:30 Amsterdam time, with recordings of the teaching',
  'A written review by Frank of every submission',
  'A 30-minute individual session with Frank in week three',
  'The weekly open hour until the end of June',
  'The complete reference system: code, tests and measured results',
  'Six agent skills, one for each discipline',
  'The Starlight founding year: eleven live evenings and a community of builders, 27 January 2027 to 26 January 2028',
]

const QUESTIONS: [string, ReactNode][] = [
  ['How is this different from asking Claude or ChatGPT?', 'A chat works from what you typed that day and fills the gaps itself. Here your rules, facts and checks are files that apply every time. In our invoice test, the request an owner would normally type passed in 0 of 18 runs, because the AI had to guess rules nobody had written down. With the rules and the facts, the same model passed in 18 of 18.'],
  ['Do I have to write code?', 'No. Claude Code writes the code, and you specify it and test it. If you do write code, you go further into the server and the evaluation. You need a computer you can install software on, and a paid Claude plan that includes Claude Code. Your system is plain files, so it can move to another tool later.'],
  ['How much time does it take?', 'Four to five hours a week, including the live session.'],
  ['Which process should I bring?', 'One that matters, recurs at least monthly and produces a result you can check. For these six weeks, leave out processes that move money automatically or decide about somebody’s employment.'],
  ['What do I pay?', LAB.price],
  ['Who can buy?', 'Companies and self-employed people. You buy as a business and get a business invoice.'],
  ['What if I change my mind?', <>Until 3 March you can leave for any reason and get all your money back, as our <a className={LINK} href="/legal/refund">refund policy</a> says.</>],
  ['What if my system does not pass by week six?', 'Passing means your system gets through the evaluation you wrote for your own process in week five, on cases you and Frank agreed. If you came every week, handed in your work, and it still does not pass, we keep working on it with you until 26 March. If it does not pass then, you get all your money back.'],
  ['What do I keep?', 'All of it: your mission, memory, tools, evaluation and handover, and the reference system it started from. It runs on your own accounts and stays yours.'],
  ['What is the founding year?', 'Starlight Intelligence opens a year of live evenings on 27 January 2027, and your place is included. If you get your lab fee back, the year ends with it, or you keep it for €1,000. It opens with at least eight people, and lab members count. If it does not open, the lab runs as planned.'],
  ['Can I study something before I decide?', <>Yes. We sorted <Link className={LINK} href="/orchestrator-lab/talks">sixteen talks</Link> and marked the clips to open first. They are free, and we don’t ask for your email. The Academy also has <a className={LINK} href="https://starlightintelligence.academy/learn">six free lessons</a> on directing AI agents.</>],
]

/** A heading that names its subject, and a paragraph that explains it. */
function Heading({ children, lead, className = '' }: { children: ReactNode; lead?: ReactNode; className?: string }): ReactElement {
  return (
    <>
      <h2 className={`${H2} ${className}`}>{children}</h2>
      {lead && <p className="mt-6 max-w-[42rem] text-pretty text-xl leading-[1.5] opacity-80">{lead}</p>}
    </>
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
              <h1 className="max-w-[11em] text-[clamp(2.6rem,4.7vw,4.7rem)] font-medium leading-[1] tracking-[-0.055em] text-balance">Build an AI system that runs one real part of your company</h1>
              <p className="mt-7 max-w-[36rem] text-pretty text-lg leading-[1.5] text-white/85 sm:text-xl">
                Orchestrator Lab is six live weeks for founders with Frank Riemer. You take one recurring job, such as quotes or overdue invoices, and divide it: software checks what can be checked, AI handles what needs judgement, and you decide what has consequences. You leave with the working system, its test results and the files to run it.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
                <a href="#call" className={`${BUTTON} bg-white text-void hover:bg-white/85 focus-visible:ring-white focus-visible:ring-offset-void`}>Request a 20-minute call</a>
                <a href="#method" className="inline-flex min-h-11 items-center text-[17px] font-medium outline-none hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-white">See how it works<span aria-hidden className="ml-2">↓</span></a>
              </div>
              <p className="mt-9 text-[17px] text-white/75">1 February to 12 March 2027. Ten seats. €1,490 plus VAT.</p>
            </>
          }
          title={<Heading>What each layer of the system contributes</Heading>}
          note={
            <p className="mt-6 max-w-[35rem] text-pretty text-base leading-relaxed text-white/75">
              Method and limits: one Claude model and synthetic company data, with rules and expected answers written by us, measured on 22 December 2026. The sample is small and does not predict results for another process. In week two you run the same study on yours.{' '}
              <a className={LINK} href="/data/orchestrator-lab/benchmark-2026-12-22.json" download>Download the data</a>
            </p>
          }
        />
      </section>

      <section id="method" className="scroll-mt-16 bg-white">
        <div className={`${WRAP} ${SECTION}`}>
          <Heading className="max-w-[17em]" lead="Every system we build divides the work the same way. The AI’s answer always sits between your rules and a check, so a wrong answer has to get past both before it reaches a customer.">How a job is divided between software, AI and you</Heading>
          <dl className="mt-14 grid gap-x-14 gap-y-8 lg:mt-20 lg:grid-cols-3">
            {ROLES.map((r) => (
              <div key={r.who} className="border-t-2 border-void pt-5">
                <dt className="text-2xl font-medium tracking-[-0.03em] lg:text-[1.75rem]">{r.who}</dt>
                <dd className="mt-3 max-w-[30rem] text-pretty text-lg leading-relaxed text-void/80">{r.text}</dd>
              </div>
            ))}
          </dl>
          <h3 className="mt-20 max-w-[22em] text-3xl font-medium leading-tight tracking-[-0.035em] text-balance lg:mt-28 lg:text-[2.4rem]">The same five steps in two systems we built</h3>
          <table className="mt-8 block w-full text-left lg:mt-10 lg:table lg:table-fixed lg:border-collapse">
            <thead className="hidden lg:table-header-group">
              <tr className="align-bottom text-lg">
                <th scope="col" className="w-[11rem] py-5 pl-6 font-medium">Who</th>
                <th scope="col" className="py-5 pr-12 font-medium">A review of our own website</th>
                <th scope="col" className="py-5 pr-6 font-medium">Overdue invoices of an invented caterer</th>
              </tr>
            </thead>
            <tbody className="block lg:table-row-group">
              {DIVISION.map((d, i) => (
                <tr key={i} className={`block border-t px-5 py-6 align-top lg:table-row lg:p-0 ${d.who === 'AI' ? 'border-void bg-void text-white' : 'border-void/20'}`}>
                  <th scope="row" className="block text-2xl font-medium tracking-[-0.03em] lg:table-cell lg:py-7 lg:pl-6 lg:text-[1.75rem] lg:leading-tight">{d.who}</th>
                  <td className="mt-3 block text-pretty text-lg leading-relaxed lg:mt-0 lg:table-cell lg:py-7 lg:pr-12"><span className="block font-medium lg:hidden">Website review</span>{d.review}</td>
                  <td className="mt-4 block text-pretty text-lg leading-relaxed lg:mt-0 lg:table-cell lg:py-7 lg:pr-6"><span className="block font-medium lg:hidden">Overdue invoices</span>{d.invoices}</td>
                </tr>
              ))}
              <tr className="block border-y-2 border-void px-5 py-6 align-top lg:table-row lg:p-0">
                <th scope="row" className="block text-2xl font-medium tracking-[-0.03em] lg:table-cell lg:py-7 lg:pl-6 lg:text-[1.75rem] lg:leading-tight">Measured</th>
                <td className="mt-3 block text-pretty text-lg leading-relaxed lg:mt-0 lg:table-cell lg:py-7 lg:pr-12"><span className="block font-medium lg:hidden">Website review</span>On four of our own sites, a second AI compared all 40 statements with the pages. 24 were right, 8 were a matter of taste and 8 were wrong. Of the twelve shown first, two were wrong. We have corrected faults since and not measured again, so the last step belongs to a person.</td>
                <td className="mt-4 block text-pretty text-lg leading-relaxed lg:mt-0 lg:table-cell lg:py-7 lg:pr-6"><span className="block font-medium lg:hidden">Overdue invoices</span>18 of 18 runs passed every check. Without the stored promise and the other facts, 9 of 18 did. We wrote these cases ourselves, so your process needs its own test.</td>
              </tr>
            </tbody>
          </table>
          <p className="mt-8 max-w-[44rem] text-pretty text-lg leading-relaxed text-void/80">
            You can have the first system look at your own site for free. You send the address by email and receive the three fixes that matter most.{' '}
            <a className={`${LINK} text-void`} href={REVIEW_URL}>Request a website review</a>
          </p>
        </div>
      </section>

      <section id="weeks" className={`${WRAP} ${SECTION} scroll-mt-16`}>
        <Heading className="max-w-[18em]" lead="Weeks one to three build what stands in front of the AI: your rules, your facts and its limits. Week four sets up the AI’s part, week five builds the check behind it, and in week six someone else runs it. Claude Code writes the code. You specify, test and approve it.">The method: six engineering disciplines, one working system</Heading>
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
                <p className="mt-4 text-[17px] text-void/70 lg:mt-0">Component you add</p>
                <p className="mt-1 max-w-[22rem] text-pretty text-lg font-medium leading-snug lg:text-xl lg:leading-snug">{w.yours}</p>
              </div>
            </li>
          ))}
        </ol>
        <details className="group border-y border-void/20">
          <summary className="flex min-h-[72px] cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-medium outline-none focus-visible:ring-2 focus-visible:ring-void [&::-webkit-details-marker]:hidden lg:text-xl">
            Research behind each discipline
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

      <section className="bg-void text-white">
        <div className={`${WRAP} ${SECTION}`}>
          <Heading className="max-w-[18em]">The engineering practice behind the method</Heading>
          <dl className="mt-14 border-b border-white/20 lg:mt-20">
            {PRACTICE.map((p) => (
              <div key={p.href} className="grid gap-x-14 gap-y-3 border-t border-white/20 py-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:py-8">
                <dt>
                  <span className="block text-2xl font-medium leading-tight tracking-[-0.03em] lg:text-[1.75rem]">{p.topic}</span>
                  <span className="mt-1 block text-[17px] text-white/70">{p.who}</span>
                </dt>
                <dd className="max-w-[44rem] text-pretty text-lg leading-relaxed text-white/85">
                  {p.text}{' '}
                  <a className={LINK} href={p.href} target="_blank" rel="noopener noreferrer">{p.cite}</a>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-[17px] text-white/70">Sources are public. The Lab is independent of the organisations named.</p>
        </div>
      </section>

      <section className="bg-white">
        <div className={`${WRAP} ${SECTION}`}>
          <Heading className="max-w-[20em]" lead="A good first process recurs at least monthly and produces a result you can check. These six show how the work could be divided.">Processes suited to a first system</Heading>
          <div aria-hidden className="mt-20 hidden grid-cols-[1fr_1.35fr_1.35fr_1.1fr_2rem] gap-x-10 pb-4 text-lg font-medium lg:grid"><span>Process</span><span>AI</span><span>Software checks</span><span>You decide</span></div>
          <ul className="mt-14 border-b border-void/20 lg:mt-0">
            {JOBS.map((job) => (
              <li key={job.name} className="border-t border-void/20">
                <a
                  href="#call"
                  data-job={job.name}
                  className="group grid gap-x-10 gap-y-1 py-6 outline-none transition-colors duration-150 hover:bg-[#f5f6f7] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-void lg:grid-cols-[1fr_1.35fr_1.35fr_1.1fr_2rem] lg:items-baseline lg:py-7"
                >
                  <span className="text-2xl font-medium leading-tight tracking-[-0.03em] lg:text-[1.75rem]">{job.name}</span>
                  <span className="mt-1 text-lg text-void/80 lg:mt-0"><span className="lg:sr-only">AI: </span>{job.does}</span>
                  <span className="text-lg text-void/80"><span className="lg:sr-only">Software checks: </span>{job.checks}</span>
                  <span className="text-lg"><span className="lg:sr-only">You decide: </span>{job.keep}</span>
                  <span aria-hidden className="hidden text-2xl transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transition-none lg:block">→</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className={`${geist.className} text-white`}>
        <Stage>
          <Heading className="max-w-[9em]">Roles in a <span className="whitespace-nowrap">multi-agent</span> workflow</Heading>
          <p className="mt-6 max-w-[27rem] text-pretty text-xl leading-[1.5] text-white/85">A planner divides the work, three writers run in parallel, one step joins their output and an independent checker tests it. The gold fork is the owner, who approves the result. Each role has its own note.</p>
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
            <Heading>Frank Riemer reviews every submission</Heading>
            <p className="mt-6 max-w-[34rem] text-pretty text-xl leading-[1.5] text-void/80">Frank Riemer designed enterprise AI Centers of Excellence across EMEA and now builds Starlight Intelligence from Amsterdam. The group is limited to ten, and every participant receives a written review each week.{' '}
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
            <Heading>Programme and terms</Heading>
            <p className="mt-10 text-[4.5rem] font-medium leading-none tracking-[-0.06em] sm:text-[6.5rem]">€1,490</p>
            <p className="mt-4 max-w-[26rem] text-lg text-void/80">plus VAT, for one participant. {LAB.dates}, live online.</p>
            <a href="#call" className={`mt-8 ${BUTTON} bg-void text-white hover:bg-void/80 focus-visible:ring-void`}>Request a 20-minute call</a>
            <p className="mt-5 max-w-[26rem] text-lg text-void/80">The call comes first. Your seat is reserved once payment arrives. You keep everything you build, on your own accounts.</p>
          </div>
          <ul className="border-b border-void/20 lg:self-center">
            {INCLUDED.map((line) => (
              <li key={line} className="border-t border-void/20 py-4 text-lg leading-snug">{line}</li>
            ))}
          </ul>
        </div>
        <div className="mt-20 grid gap-x-20 gap-y-12 border-t border-void/20 pt-10 lg:mt-28 lg:grid-cols-3 lg:gap-x-14">
          <div>
            <h3 className="text-2xl font-medium tracking-[-0.03em]">Full refund until 3 March</h3>
            <p className="mt-3 text-pretty text-lg leading-relaxed text-void/80">This is the first group, so there are no participant reviews yet. You can leave for any reason until 3 March and receive a full refund.</p>
          </div>
          <div>
            <h3 className="text-2xl font-medium tracking-[-0.03em]">Full refund if the system fails its evaluation</h3>
            <p className="mt-3 text-pretty text-lg leading-relaxed text-void/80">You and Frank agree the test cases in week five. If you attended every week, submitted your work and the system still does not pass by 26 March, you receive a full refund.</p>
          </div>
          <div>
            <h3 className="text-2xl font-medium tracking-[-0.03em]">Who the Lab is for</h3>
            <p className="mt-3 text-pretty text-lg leading-relaxed text-void/80">Founders and leaders who use AI most days and are accountable for the result. It is not an introduction to AI, and you build the system yourself. No programming experience is required.</p>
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
            <Heading lead="Frank tells you whether it suits the Lab and which part to build first.">Discuss your process with Frank</Heading>
            <ol className="mt-12 max-w-[34rem] text-lg leading-relaxed">
              {['You describe the process in two or three lines.', 'Frank replies with a few times for a 20-minute call, usually within two working days.', 'If it fits, you get an invoice or a payment link after the call.'].map((line, i) => (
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
