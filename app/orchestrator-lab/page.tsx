import type { ReactElement, ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Check } from 'lucide-react'

import { CallBar } from '@/components/orchestrator-lab/CallBar'
import { CallForm } from '@/components/orchestrator-lab/CallForm'
import { Desk } from '@/components/orchestrator-lab/Desk'
import { Jobs } from '@/components/orchestrator-lab/Jobs'
import { Shot } from '@/components/orchestrator-lab/Shot'
import { Stage } from '@/components/orchestrator-lab/Stage'
import { EMAIL, LAB, RESULTS, RUNS } from '@/data/orchestrator-lab'
import { createMetadata, siteConfig } from '@/lib/seo'

const PATH = '/orchestrator-lab'
const DESCRIPTION =
  'Six live weeks with Frank Riemer. Hand one job that keeps landing on your desk to an AI system you built yourself. Up to ten people, from 1 February 2027, €1,490 plus VAT.'

export const metadata = createMetadata({
  title: 'The Orchestrator Lab: hand one job to AI, and trust it',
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

const WEEKLY = [
  ['Tuesday, 18:00', 'Ninety minutes live, mostly spent building. The teaching part is recorded.'],
  ['Thursday', 'An open hour for whatever is stuck.'],
  ['Friday, 12:00', 'You hand in what you built.'],
  ['Monday, 12:00', 'Frank’s written answer is with you.'],
]

const INCLUDED = [
  'Six live Tuesdays, 18:00 to 19:30 in Amsterdam, with recordings of the teaching',
  'A written answer from Frank to everything you hand in',
  'Half an hour alone with Frank in week three',
  'The Thursday hour, until the end of June',
  'A working system to start from, with code you can open and change',
  'The Starlight founding year: eleven live evenings and a room of people who build, from 27 January 2027 to 26 January 2028',
]

const QUESTIONS: [string, ReactNode][] = [
  ['Do I have to write code?', 'No. Claude Code writes it. You learn to say what it must do and to see whether it does. You need a computer you can install software on, and a paid Claude plan that includes Claude Code. Your system is plain files, so it can move to another tool later.'],
  ['How much time does it take?', 'Four to five hours a week, including the Tuesday evening.'],
  ['Which job should I bring?', 'One that matters, comes back at least every month and leaves something you can check. For these six weeks, leave out anything that moves money by itself or decides about somebody’s job.'],
  ['What do I pay?', LAB.price],
  ['Who can buy?', 'Companies and self-employed people. You buy as a business and get a business invoice.'],
  ['What if I change my mind?', <>Until 3 March you can leave for any reason and get all your money back, as our <a className={LINK} href="/legal/refund">refund policy</a> says.</>],
  ['What if my system isn’t good enough by week six?', 'Passing means your system gets through the evaluation you wrote for your own job in week five, on cases you and Frank agreed. If you came every week, handed in your work, and it still does not pass, we keep working on it with you until 26 March. If it does not pass then, you get all your money back.'],
  ['What do I keep?', 'All of it: your brief, memory, tools, tests and handover, and the system it started from. It runs on your own accounts and stays yours.'],
  ['What is the founding year?', 'Starlight Intelligence opens a year of live evenings on 27 January 2027, and your place is included. If you get your lab fee back, the year ends with it, or you keep it for €1,000. It opens with at least eight people, and lab members count. If it does not open, the lab runs as planned.'],
  ['Can I learn something before I decide?', <>Yes. We sorted <Link className={LINK} href="/orchestrator-lab/talks">sixteen talks</Link> and marked the clips to open first. They are free, and we don’t ask for your email.</>],
]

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
          Take one job that keeps landing on your desk. In six live weeks with Frank Riemer you build an AI system that does it your way, and you keep the last word.
        </p>
        <div className="mt-8">
          <a href="#call" className={BUTTON}>Ask for a 20-minute call</a>
          <p className="mt-4 text-[15px] text-white/70">1 February to 12 March. Ten people. €1,490 plus VAT.</p>
        </div>
      </Stage>

      <section id="now" className="relative scroll-mt-20 lg:min-h-[92svh]">
        <Shot name="late" alt="Someone sits alone at a desk late at night, head in hand, between a laptop and piles of paper." className="h-[72svh] lg:absolute lg:inset-0 lg:h-full" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-void to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[calc(72svh-12rem)] h-48 bg-gradient-to-t from-void to-transparent lg:bottom-0 lg:top-auto" />
        <div className={`${WRAP} relative -mt-28 pb-20 lg:mt-0 lg:flex lg:min-h-[92svh] lg:items-center lg:py-32`}>
          <div className="max-w-[35rem]">
            <h2 className={H2}>22:40, and you’re still correcting the AI.</h2>
            <p className={`mt-7 ${LEAD}`}>
              You use it every day. It’s quick, it’s polite, and it has no idea what you promised that client last spring. So you explain your company again, read every line, and fix the parts that sound right and aren’t.
            </p>
            <p className="mt-5 text-pretty text-lg leading-relaxed text-white lg:text-xl lg:leading-relaxed">You got faster. The work is still on your desk.</p>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-32">
        <div className={WRAP}>
          <div className="grid gap-x-20 gap-y-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center">
            <figure>
              <div className="rounded-[6px] bg-[#ece6d8] px-6 py-8 text-[#1d1a14] shadow-[0_50px_100px_-30px_rgba(0,0,0,0.9)] sm:px-10 sm:py-10">
                <p className="border-b border-[#1d1a14]/15 pb-4 font-semibold">{EMAIL.subject}</p>
                {EMAIL.body.map((parts, i) => (
                  <p key={i} className={`leading-[1.75] ${i === EMAIL.body.length - 1 ? '' : 'mt-4'}`}>
                    {parts.map((p) =>
                      p.mark ? (
                        <mark key={p.text} className="box-decoration-clone bg-[#efb64b] px-0.5 text-inherit">
                          {p.text}
                          <sup className="ml-0.5 font-semibold">{p.mark}</sup>
                        </mark>
                      ) : (
                        <span key={p.text}>{p.text}</span>
                      ),
                    )}
                  </p>
                ))}
              </div>
            </figure>
            <div>
              <h2 className={H2}>Would you have sent this?</h2>
              <p className={`mt-6 ${LEAD}`}>We asked a current Claude model to chase the unpaid invoices of Noor, who runs a catering company we invented. The email is real, word for word.</p>
              <ol className="mt-8 space-y-6">
                <li className="grid grid-cols-[2rem_1fr] text-[17px] leading-relaxed text-white/85">
                  <span className="font-display text-xl font-semibold text-[#f0c274]">1</span>
                  <span>Noor’s driver overheard that. Now her client knows it was passed on.</span>
                </li>
                <li className="grid grid-cols-[2rem_1fr] text-[17px] leading-relaxed text-white/85">
                  <span className="font-display text-xl font-semibold text-[#f0c274]">2</span>
                  <span>Noor never sets a deadline. Nobody had told the AI, so it decided for her.</span>
                </li>
              </ol>
            </div>
          </div>

          <div className="mt-24 grid gap-x-20 gap-y-12 lg:mt-36 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:items-end">
            <div>
              <h2 className={H2}>Then she told it how she works.</h2>
              <p className={`mt-6 ${LEAD}`}>Same model, same six Mondays, three runs each. Noor’s rules took one page. Her memory was a short list of what she and her clients had agreed. Getting those two right is what you learn here.</p>
            </div>
            <div>
              <dl className="space-y-8">
                {RESULTS.map((r) => (
                  <div key={r.setup}>
                    <div className="flex items-baseline justify-between gap-6">
                      <dt className="text-[17px] leading-snug text-white/85 sm:text-xl">{r.setup}</dt>
                      <dd className="shrink-0 font-display text-2xl font-semibold tabular-nums text-white sm:text-3xl">
                        {r.right} <span className="text-base font-normal text-white/60 sm:text-lg">of {RUNS} right</span>
                      </dd>
                    </div>
                    <div aria-hidden className="mt-3 grid grid-cols-[repeat(18,minmax(0,1fr))] gap-[3px] sm:gap-1.5">
                      {Array.from({ length: RUNS }, (_, n) => (
                        <span key={n} className={`h-8 rounded-[3px] sm:h-10 ${n < r.right ? 'bg-[#e9b65a]' : 'bg-white/[0.09]'}`} />
                      ))}
                    </div>
                  </div>
                ))}
              </dl>
              <p className="mt-8 text-[15px] leading-relaxed text-white/60">
                Tested on 22 December 2026. Right means a program found nothing wrong in the whole run. We wrote the cases ourselves and the test is small, so{' '}
                <a className={LINK} href="/data/orchestrator-lab/invoices-2026-12-22.json" download>look at every mistake</a>.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-32">
        <div className={WRAP}>
          <h2 className={`${H2} max-w-4xl`}>What would you hand over first?</h2>
          <p className={`mb-10 mt-6 max-w-2xl ${LEAD}`}>One job is enough. Pick the one you would miss least.</p>
          <Jobs />
        </div>
      </section>

      <section aria-label="The six weeks">
        <Desk>
          <h2 className={`${H2} max-w-2xl`}>Six weeks to clear one desk.</h2>
          <p className={`mt-6 max-w-[29rem] ${LEAD}`}>Every week your system gets one new part, and a test it has to pass.</p>
        </Desk>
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
            <h2 className={H2}>Ten people, because Frank reads all of it.</h2>
            <p className={`mt-6 ${LEAD}`}>Frank Riemer designed enterprise AI Centers of Excellence across EMEA and now builds Starlight Intelligence from Amsterdam.</p>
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
                <p className="mt-8 max-w-sm text-lg leading-relaxed text-white/85">{LAB.dates}, live online. Up to ten people.</p>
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
                <h3 className="font-display text-2xl font-semibold tracking-tight text-white">Not for you? Leave by 3 March.</h3>
                <p className="mt-3 max-w-md text-[17px] leading-relaxed text-white/75">For any reason, and you get all your money back.</p>
              </div>
              <div>
                <h3 className="font-display text-2xl font-semibold tracking-tight text-white">Your system has to pass your own test.</h3>
                <p className="mt-3 max-w-xl text-[17px] leading-relaxed text-white/75">If you came every week, handed in your work, and it still does not pass by 26 March, you get all your money back.</p>
              </div>
            </div>
          </div>

          <div className="mt-16 grid gap-x-20 gap-y-10 lg:mt-20 lg:grid-cols-2">
            <div>
              <h3 className="font-display text-2xl font-semibold tracking-tight text-white">Come if</h3>
              <p className="mt-3 max-w-xl text-pretty text-lg leading-relaxed text-white/80">you run a company, a practice or a team, you use AI most days, and your name is on what it produces.</p>
            </div>
            <div>
              <h3 className="font-display text-2xl font-semibold tracking-tight text-white">Stay away if</h3>
              <p className="mt-3 max-w-xl text-pretty text-lg leading-relaxed text-white/80">you want an introduction to AI, or somebody to build the system for you.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-24 lg:pb-36">
        <div className={`${WRAP} grid gap-x-20 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]`}>
          <h2 className={H2}>Before you ask</h2>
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

      <section id="call" className="relative scroll-mt-0">
        <div className="relative h-[78svh] overflow-hidden">
          <Shot name="canal" alt="Someone in a long coat walks along an Amsterdam canal in low spring sun, hands free." className="h-full" />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-void to-transparent" />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-t from-void via-void/60 to-transparent" />
        </div>
        <div className={`${WRAP} relative -mt-52 pb-24 lg:-mt-64 lg:pb-32`}>
          <div className="grid gap-x-24 gap-y-14 lg:grid-cols-2">
            <div>
              <h2 className={H2}>Friday, 15:00.<br />It’s done, and you didn’t do it.</h2>
              <p className={`mt-6 max-w-xl ${LEAD}`}>Tell Frank which job you would hand over. You talk it through for twenty minutes, and if the lab is wrong for you, Frank tells you.</p>
              <ol className="mt-10 max-w-xl space-y-4 text-[17px] leading-relaxed text-white/80">
                {['You send two or three lines.', 'Frank writes back with a few times, usually within two working days.', 'If it fits, you get an invoice or a payment link after the call.'].map((line, i) => (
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
          <p className="mt-20 text-sm leading-relaxed text-white/60">The scenes on this page were made with AI. The photograph of Frank is real.</p>
        </div>
      </section>
      <CallBar />
    </main>
  )
}
