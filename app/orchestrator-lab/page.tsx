import type { ReactElement } from 'react'
import Image from 'next/image'

import { CallBar } from '@/components/orchestrator-lab/CallBar'
import { CallForm } from '@/components/orchestrator-lab/CallForm'
import { Letter } from '@/components/orchestrator-lab/Letter'
import { Stage } from '@/components/orchestrator-lab/Stage'
import { LAB, TESTS, WEEKS } from '@/data/orchestrator-lab'
import { TALKS } from '@/data/orchestrator-lab-talks'
import { createMetadata, siteConfig } from '@/lib/seo'

const PATH = '/orchestrator-lab'
const DESCRIPTION =
  'Six live weeks with Frank Riemer. Design, direct, evaluate and run an intelligence system of your own. Up to ten people, from 1 February 2027, €1,490 plus VAT.'

export const metadata = createMetadata({
  title: 'The Orchestrator Lab: build an intelligence system of your own',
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
const H2 = 'font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-white text-balance sm:text-5xl lg:text-6xl'
const LEAD = 'mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-white/75 lg:text-xl lg:leading-relaxed'
const LINK =
  'text-[#f0c274] underline decoration-[#f0c274]/40 underline-offset-4 outline-none hover:decoration-[#f0c274] focus-visible:ring-2 focus-visible:ring-[#f0c274]'

const seconds = (t: string) => t.split(':').reduce((sum, part) => sum * 60 + Number(part), 0)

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
        <p className="mt-6 max-w-[27rem] text-pretty text-[17px] leading-relaxed text-white/80 lg:max-w-[24rem] xl:max-w-[29rem] xl:text-lg xl:leading-relaxed">
          An orchestra tunes to one note. When AI agents do the work, that note is yours. In six live weeks with Frank Riemer you build an intelligence system of your own, and learn to direct it.
        </p>
        <div className="mt-8">
          <a
            href="#call"
            className="inline-flex min-h-[52px] items-center rounded-full bg-[#e9b65a] px-8 text-base font-semibold text-[#171107] outline-none transition-[background-color,transform] duration-150 hover:bg-[#f4c87a] focus-visible:ring-2 focus-visible:ring-[#f0c274] focus-visible:ring-offset-4 focus-visible:ring-offset-void active:scale-[0.98]"
          >
            Ask for a 20-minute call
          </a>
          <p className="mt-4 text-[15px] text-white/65">From 1 February. Ten people. €1,490 plus VAT.</p>
        </div>
      </Stage>

      <section id="letter" className="scroll-mt-20 border-b border-white/[0.07] py-24 lg:py-32">
        <div className={WRAP}>
          <h2 className={H2}>Would you send this?</h2>
          <p className={`${LEAD} mb-14`}>
            We ran this job five times with six agents. Four letters were right. This is the fifth. Its own four checks all passed, and one statement in it is a guess that nobody in the notes ever made. Find it before the client does.
          </p>
          <Letter />
          <p className="mt-10 text-sm text-white/60">Harbour Bakery is invented. The run is real, and the letter is printed word for word. It took 33 seconds; the median run took 55.</p>
        </div>
      </section>

      <section className="border-b border-white/[0.07] py-24 lg:py-32">
        <div className={WRAP}>
          <h2 className={`${H2} max-w-4xl`}>The brief did most of the work.</h2>
          <p className={LEAD}>
            For this page, Starlight Intelligence gave one AI model two jobs and ran every setup five times. Extra agents did not make the work better. On one job they made it faster.
          </p>
          <div className="mt-16 grid gap-16 xl:grid-cols-2 xl:gap-20">
            {TESTS.map((t) => (
              <div key={t.job}>
                <h3 className="text-xl font-medium text-white">{t.job}</h3>
                <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-white/60 xl:min-h-[3rem]">{t.rule}</p>
                <table className="mt-6 w-full text-left">
                  <thead className="text-sm text-white/60">
                    <tr>
                      <th scope="col" className="py-2 pr-3 font-normal">Setup</th>
                      <th scope="col" className="py-2 pr-3 font-normal">Clean runs</th>
                      <th scope="col" className="py-2 pr-3 text-right font-normal">Time</th>
                      <th scope="col" className="py-2 text-right font-normal">Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {t.rows.map((r) => (
                      <tr key={r.setup} className="border-t border-white/10">
                        <th scope="row" className="py-5 pr-3 text-[15px] font-medium leading-snug text-white sm:text-[17px]">{r.setup}</th>
                        <td className="py-5 pr-3">
                          <span className="flex gap-1.5" aria-hidden>
                            {[0, 1, 2, 3, 4].map((n) => (
                              <span key={n} className={`h-2.5 w-2.5 rounded-full ${n < r.clean ? 'bg-[#e9b65a]' : 'border border-white/35'}`} />
                            ))}
                          </span>
                          <span className="sr-only">{r.clean} of 5</span>
                        </td>
                        <td className="whitespace-nowrap py-5 pr-3 text-right tabular-nums text-white/85">{r.seconds} s</td>
                        <td className="py-5 text-right tabular-nums text-white/85">{r.cost}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-4 max-w-xl border-t border-white/10 pt-6 text-[17px] leading-relaxed text-white/80">{t.verdict}</p>
              </div>
            ))}
          </div>
          <p className="mt-16 max-w-3xl text-[15px] leading-relaxed text-white/60">
            Time and cost are medians of five runs on 22 December 2026. The short request lost all five because it named the private dispute in a note under the letter. A model graded the letters against written rules, and a program graded the claims. We got one grading rule wrong at first, corrected it, and graded all fifteen letters again. Two jobs are a small test, so{' '}
            <a className={LINK} href="/data/orchestrator-lab/test-2026-12-22.json" download>
              download every prompt and result
            </a>{' '}
            and argue with us.
          </p>
        </div>
      </section>

      <section className="border-b border-white/[0.07] py-24 lg:py-32">
        <div className={WRAP}>
          <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-20">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 className={H2}>Six capabilities. One system that is yours.</h2>
              <p className={LEAD}>
                Bring a mission from your own company, one that matters and comes back. Every week adds a working part to your system and a test it has to pass. When the next model arrives, you will know how to test it and where it belongs.
              </p>
              <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-white/75">
                You start from a reference system with code you can run, open and change. Tuesday is 90 minutes live, mostly spent building. Thursday is an open question hour. You hand in what you built, and Frank answers every submission. Plan for four to five hours a week.
              </p>
            </div>
            <ol>
              {WEEKS.map((w, i) => (
                <li key={w.name} className="grid gap-x-8 gap-y-3 border-t border-white/10 py-8 sm:grid-cols-[3.5rem_1fr] lg:py-10">
                  <span className="font-display text-3xl font-semibold tabular-nums leading-none text-[#e9b65a]" aria-label={`Week ${i + 1}`}>{i + 1}</span>
                  <div>
                    <h3 className="font-display text-2xl font-semibold tracking-tight text-white">{w.name}</h3>
                    <p className="mt-3 max-w-xl text-[17px] leading-relaxed text-white/75">{w.learn}</p>
                    <p className="mt-4 text-[15px] text-white/60">
                      You leave with <span className="text-white">{w.leave.charAt(0).toLowerCase() + w.leave.slice(1)}</span>.
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="border-b border-white/[0.07]">
        <div className="mx-auto grid max-w-[1760px] lg:grid-cols-2">
          <Image
            src="/images/orchestrator-lab/frank-teaching.webp"
            alt="Frank Riemer speaking into a microphone to a room, one hand open."
            width={1000}
            height={1000}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="h-full max-h-[46rem] w-full object-cover object-[50%_30%]"
          />
          <div className="flex flex-col justify-center px-6 py-16 sm:px-10 lg:px-16 lg:py-24 xl:px-24">
            <h2 className={H2}>Frank reads everything you hand in.</h2>
            <p className={LEAD}>
              Frank Riemer designed enterprise AI Centers of Excellence across EMEA and now builds Starlight Intelligence from Amsterdam. The lab stays at ten people so that one person can read all of it.
            </p>
          </div>
        </div>
      </section>

      <section className="border-b border-white/[0.07] py-24 lg:py-32">
        <div className={WRAP}>
          <h2 className={`${H2} max-w-4xl`}>Sixteen talks, already sorted.</h2>
          <p className={LEAD}>
            Most are by people at Anthropic and OpenAI. We went through each transcript and marked the clips to open first. The list is free: 6 hours 22 minutes, no email needed.
          </p>
          <div className="mt-14 border-b border-white/10">
            {WEEKS.map((w, i) => {
              const talks = TALKS.filter((t) => t.week === i + 1)
              return (
                <details key={w.name} className="group border-t border-white/10" open={i === 0}>
                  <summary className="flex min-h-[72px] cursor-pointer list-none items-center gap-5 outline-none focus-visible:ring-2 focus-visible:ring-[#f0c274] [&::-webkit-details-marker]:hidden">
                    <span className="w-6 font-display text-xl font-semibold tabular-nums text-[#e9b65a]">{i + 1}</span>
                    <span className="font-display text-xl font-semibold tracking-tight text-white">{w.name}</span>
                    <span className="ml-auto text-[15px] text-white/60">{talks.length} talks</span>
                    <span aria-hidden className="text-2xl font-light text-white/60 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none">+</span>
                  </summary>
                  <ul className="grid gap-x-14 gap-y-12 pb-14 pt-4 lg:grid-cols-2 lg:pl-11 2xl:grid-cols-3">
                    {talks.map((t) => (
                      <li key={t.id}>
                        <h3 className="text-lg font-medium leading-snug">
                          <a className={LINK} href={`https://www.youtube.com/watch?v=${t.id}`} target="_blank" rel="noopener noreferrer">{t.title}</a>
                        </h3>
                        <p className="mt-1.5 text-sm text-white/60">{t.by}. {t.length}. {t.level}.</p>
                        <p className="mt-3 text-base leading-relaxed text-white/85">{t.idea}</p>
                        <p className="mt-2 text-[15px] leading-relaxed text-white/60">{t.note}</p>
                        <ul className="mt-3">
                          {t.clips.map(([at, what]) => (
                            <li key={at}>
                              <a
                                className="grid min-h-9 grid-cols-[3.5rem_1fr] items-center text-[15px] text-white/75 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-[#f0c274]"
                                href={`https://www.youtube.com/watch?v=${t.id}&t=${seconds(at)}s`}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <span className="tabular-nums text-[#f0c274]">{at}</span>
                                {what}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ul>
                </details>
              )
            })}
          </div>
        </div>
      </section>

      <section id="call" className="scroll-mt-20 py-24 lg:py-32">
        <div className={WRAP}>
          <div className="grid gap-x-24 lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
            <div>
              <h2 className={H2}>Bring the mission. We talk for twenty minutes.</h2>
              <p className={LEAD}>Tell Frank in a few lines, and you talk it through for twenty minutes. If the lab is wrong for you, he says so. If it fits, you get an invoice or a payment link, and your seat is held once it is paid.</p>
            </div>
            <div className="mt-12 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:pt-4">
              <CallForm />
            </div>
            <div className="lg:col-start-1">
              <dl className="mt-16 text-[17px] lg:mt-12">
                {[
                  ['Price', LAB.price],
                  ['Dates', LAB.dates],
                  ['Live', LAB.session],
                  ['Group', 'Up to ten people'],
                  ['Included', 'Six live sessions, with the teaching part recorded, written feedback every week, half an hour alone with Frank in week three, and the Thursday question hour until the end of June.'],
                  ['A year with Starlight', <>Your place includes the <a className={LINK} href="https://starlightintelligence.ai/founding">founding year of Starlight</a>: eleven live evenings from 27 January 2027 to 26 January 2028. The year opens when at least eight people are in. If you get your lab fee back, the year ends with it, or you can keep it for €1,000.</>],
                  ['Who can buy', 'Companies and self-employed people. You buy as a business and get a business invoice.'],
                  ['What you need', 'A computer you can install software on, and a paid Claude plan that includes Claude Code. It writes the code. You learn to say what the code must do and to see whether it does. Your system is plain files, so it can move to another tool later.'],
                  ['Changed your mind', <>Until 3 March you can leave for any reason and get all your money back, as our <a className={LINK} href="/legal/refund">refund policy</a> says.</>],
                  ['What you keep', 'The repository with your mission, memory, tools, evaluations and handover, and the reference system it started from. It runs on your own accounts and stays yours.'],
                  ['If it does not pass by week six', 'Passing means your system gets through the evaluation you wrote for your own mission in week five, on cases you and Frank agreed. If you came every week, handed in your work, and it still does not pass, we keep working on it with you until 26 March. If it does not pass then, you get all your money back.'],
                  ['Wrong for you', 'You are looking for an introduction to AI, or for someone to build the system for you. This is for people who use AI most days and will answer for what it does.'],
                ].map(([k, v]) => (
                  <div key={String(k)} className="grid gap-x-8 gap-y-1 border-t border-white/10 py-4 sm:grid-cols-[11rem_1fr]">
                    <dt className="text-white/60">{k}</dt>
                    <dd className="leading-relaxed text-white">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <p className="mt-20 text-sm leading-relaxed text-white/60">
            An independent project. The talks belong to the people who made them, and none of them endorses this lab.
          </p>
        </div>
      </section>
      <CallBar />
    </main>
  )
}
