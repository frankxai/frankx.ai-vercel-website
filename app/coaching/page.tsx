import type { ReactElement } from 'react'
import Image from 'next/image'
import Link from 'next/link'

import { SessionRequestForm } from '@/components/coaching/SessionRequestForm'
import { DECISIONS, EXAMPLE, examplePayback, PRIVATE_SESSION } from '@/data/private-session'
import { siteConfig } from '@/lib/seo'

import { coachingFaqs } from './faqs'

const URL = `${siteConfig.url}${PRIVATE_SESSION.path}`

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: PRIVATE_SESSION.name,
    description: PRIVATE_SESSION.summary,
    url: URL,
    provider: { '@type': 'Person', name: 'Frank Riemer', jobTitle: 'AI Architect', url: siteConfig.url },
    offers: {
      '@type': 'Offer',
      price: String(PRIVATE_SESSION.priceEur),
      priceCurrency: 'EUR',
      priceSpecification: { '@type': 'PriceSpecification', price: String(PRIVATE_SESSION.priceEur), priceCurrency: 'EUR', valueAddedTaxIncluded: true },
      url: `${URL}#request`,
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: coachingFaqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  },
]

const WRAP = 'mx-auto max-w-6xl px-5 sm:px-8'
const SECTION = 'border-t border-white/[0.08] py-20 lg:py-28'
const H2 = 'font-display text-3xl font-medium leading-[1.12] tracking-[-0.03em] text-balance text-white sm:text-[2.75rem]'
const LINK =
  'underline decoration-white/40 underline-offset-4 outline-none hover:decoration-white focus-visible:ring-2 focus-visible:ring-emerald-400'

const STEPS = [
  ['You send the decision', 'A few sentences are enough. This part is free.'],
  ['I reply with a time', `Within ${PRIVATE_SESSION.within}. If I am the wrong person, I say so and you owe nothing.`],
  ['You pay, and we talk', `${PRIVATE_SESSION.minutes} minutes, one to one, by video. Tuesday to Thursday, 14:00 to 17:00 Amsterdam time.`],
  ['You get it in writing', `My recommendation reaches you within ${PRIVATE_SESSION.within} after the session.`],
]

const KEEP = [
  'The direction I recommend, and what would change my mind',
  'The options I ruled out, with the reasons',
  'The weakest assumption in your plan, and how to test it',
  'Your next steps in order, and the point at which to stop',
]

const OTHERS = [
  { name: 'The Orchestrator Lab', price: '€1,490 plus VAT', line: 'You build one working system in six live weeks.', href: '/orchestrator-lab' },
  { name: 'AI Architecture Assessment', price: 'from €3,000', line: 'A review of your architecture and data, with a roadmap in order of priority.', href: '/work-with-me' },
  { name: 'Founder’s Circle', price: '€2,997 a quarter', line: 'Four hours of my time each quarter, for decisions that keep coming.', href: '/founders-circle' },
  { name: 'The free library', price: '€0', line: 'Working files and guides you can use today.', href: '/x' },
]

/** The product itself: what a client receives, at reading size. */
function WrittenDecision(): ReactElement {
  const p = examplePayback()
  const rows = [
    ['Time the drafts save', `${p.saved} hours a month`],
    ['Time to check every draft', `${p.checking} hours a month`],
    ['What you keep', `${p.hours} hours, or €${p.monthlyEur} a month`],
    ['Payback on €15,000', `${p.months} months, before running costs`],
  ]
  return (
    <figure>
      <div className="rounded-[1.75rem] bg-[#f5f6f7] p-6 text-void sm:p-9">
        <p className="mb-5 border-b border-void/15 pb-3 text-base font-medium">Example with an invented company</p>
        <p className="text-base text-void/70">Your question</p>
        <p className="mt-1 text-xl font-medium leading-snug">Should I pay €15,000 for an AI quoting assistant?</p>
        <p className="mt-6 text-base text-void/70">My recommendation</p>
        <p className="mt-1 font-display text-[1.75rem] font-medium leading-[1.15] tracking-[-0.03em] sm:text-[2.1rem]">Not yet. Test it on 20 old requests first.</p>
        <dl className="mt-6 border-b border-void/15">
          {rows.map(([k, v]) => (
            <div key={k} className="flex flex-wrap justify-between gap-x-6 border-t border-void/15 py-2.5 text-base">
              <dt className="text-void/75">{k}</dt>
              <dd className="font-medium tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-base leading-relaxed text-void/85">
          <strong className="font-semibold text-void">Weakest assumption.</strong> That six in ten drafts are usable. At four in ten, the checking takes nearly all the time you save.
        </p>
        <p className="mt-3 text-base leading-relaxed text-void/85">
          <strong className="font-semibold text-void">Do this first.</strong> Run your last 20 requests through the quoting add-on your ERP vendor already sells.
        </p>
        <p className="mt-3 text-base leading-relaxed text-void/85">
          <strong className="font-semibold text-void">Stop if</strong> fewer than 12 of the 20 drafts are usable.
        </p>
      </div>
      <figcaption className="mt-4 text-base leading-relaxed text-white/65">
        Shortened. It assumes {EXAMPLE.requests} quote requests a month at {EXAMPLE.minutesByHand} minutes each, {EXAMPLE.minutesToCheck} minutes to check a draft and €{EXAMPLE.hourlyEur} an hour.
      </figcaption>
    </figure>
  )
}

export default function CoachingPage(): ReactElement {
  return (
    <main className="bg-void text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className={`${WRAP} grid gap-x-16 gap-y-14 pb-20 pt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:pb-28 lg:pt-32`}>
        <div>
          <p className="text-base text-emerald-400">{PRIVATE_SESSION.name}</p>
          <h1 className="mt-4 font-display text-[2.6rem] font-medium leading-[1.04] tracking-[-0.04em] text-balance sm:text-6xl">
            Settle one AI decision, and get the answer in writing
          </h1>
          <p className="mt-6 max-w-[34rem] text-pretty text-lg leading-relaxed text-white/80 sm:text-xl sm:leading-relaxed">
            Bring me the build, tool or agent you are unsure about. We spend {PRIVATE_SESSION.minutes} minutes on it by video. Within {PRIVATE_SESSION.within} after the call you have my recommendation, the reasons and what to do first.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <a
              href="#request"
              className="inline-flex min-h-[52px] items-center rounded-full bg-emerald-500 px-8 text-base font-semibold text-void outline-none transition-colors duration-150 hover:bg-emerald-400 focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-4 focus-visible:ring-offset-void"
            >
              Send me the decision
            </a>
            <p className="text-lg font-medium">{PRIVATE_SESSION.price}</p>
          </div>
          <p className="mt-6 text-base text-white/65">With Frank Riemer, AI Architect. You pay once we have agreed a time.</p>
        </div>
        <WrittenDecision />
      </section>

      <section className={SECTION}>
        <div className={WRAP}>
          <h2 className={`${H2} max-w-[18em]`}>Decisions worth 45 minutes</h2>
          <p className="mt-4 text-lg text-white/70">Choose one to start your request, or write your own.</p>
          <ul className="mt-10 border-b border-white/15">
            {DECISIONS.map((d) => (
              <li key={d.ask} className="border-t border-white/15">
                <a
                  href="#request"
                  data-decision={d.ask}
                  className="group grid gap-x-10 gap-y-1 py-5 outline-none transition-colors duration-150 hover:bg-white/[0.03] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_1.5rem] lg:items-baseline lg:py-6"
                >
                  <span className="font-display text-xl font-medium leading-snug tracking-[-0.02em] sm:text-2xl">{d.ask}</span>
                  <span className="text-lg text-white/70">{d.detail}</span>
                  <span aria-hidden className="hidden text-xl text-emerald-400 lg:block">→</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={SECTION}>
        <div className={`${WRAP} grid gap-x-16 gap-y-14 lg:grid-cols-2`}>
          <div>
            <h2 className={H2}>How it runs</h2>
            <ol className="mt-8 border-b border-white/15">
              {STEPS.map(([title, body], i) => (
                <li key={title} className="grid grid-cols-[2.25rem_1fr] border-t border-white/15 py-5">
                  <span className="text-lg tabular-nums text-emerald-400">{i + 1}</span>
                  <div>
                    <h3 className="text-lg font-semibold">{title}</h3>
                    <p className="mt-1 text-lg leading-relaxed text-white/75">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className={H2}>What you keep</h2>
            <ul className="mt-8 border-b border-white/15">
              {KEEP.map((line) => (
                <li key={line} className="border-t border-white/15 py-5 text-lg leading-relaxed">{line}</li>
              ))}
            </ul>
            <p className="mt-6 text-lg leading-relaxed text-white/75">
              Run the test and send me the result within 60 days. I reply once more, in writing, and say whether my answer changes.
            </p>
          </div>
        </div>
      </section>

      <section className={SECTION}>
        <div className={`${WRAP} grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] lg:items-center`}>
          <Image
            src="/images/orchestrator-lab/frank-teaching.webp"
            alt="Frank Riemer speaking into a microphone to a room, one hand open."
            width={1000}
            height={1000}
            sizes="(min-width: 1024px) 480px, 100vw"
            className="aspect-[4/3] w-full rounded-[1.75rem] object-cover object-top lg:aspect-square"
          />
          <div>
            <h2 className={H2}>You talk to me, and I write the answer</h2>
            <p className="mt-6 text-lg leading-relaxed text-white/80">
              Until May 2026 I was an AI Architect in Oracle’s AI Center of Excellence for Europe, the Middle East and Africa. I now work independently from Amsterdam and build Starlight Intelligence.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-white/80">
              Nobody else joins the call. I sell no software licence in this session, so “buy the one you already have” and “stop” are answers you can get.
            </p>
            <p className="mt-4 text-lg leading-relaxed">
              <a className={LINK} href="https://github.com/frankxai" target="_blank" rel="noopener noreferrer">Read my code on GitHub</a>
              <span aria-hidden className="mx-3 text-white/40">/</span>
              <a className={LINK} href="https://www.linkedin.com/in/frank-x-riemer" target="_blank" rel="noopener noreferrer">Frank on LinkedIn</a>
            </p>
            <p className="mt-6 text-base text-white/65">FrankX is independent. It is not affiliated with, endorsed by or sponsored by Oracle.</p>
          </div>
        </div>
      </section>

      <section className={SECTION}>
        <div className={`${WRAP} grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1fr)]`}>
          <h2 className={H2}>Before you send it</h2>
          <div className="border-b border-white/15">
            {coachingFaqs.map((f) => (
              <details key={f.question} className="group border-t border-white/15">
                <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-medium outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 [&::-webkit-details-marker]:hidden">
                  {f.question}
                  <span aria-hidden className="text-2xl font-light text-emerald-400 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none">+</span>
                </summary>
                <p className="max-w-2xl pb-6 text-lg leading-relaxed text-white/75">{f.answer}</p>
              </details>
            ))}
            <p className="border-t border-white/15 py-5 text-base text-white/65">
              For anything else the <Link className={LINK} href="/legal/refund">refund policy</Link> applies.
            </p>
          </div>
        </div>
      </section>

      <section id="request" className={`${SECTION} scroll-mt-16`}>
        <div className={`${WRAP} grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1fr)]`}>
          <div>
            <h2 className={H2}>Send me the decision</h2>
            <p className="mt-8 font-display text-6xl font-medium tracking-[-0.05em]">€{PRIVATE_SESSION.priceEur}</p>
            <p className="mt-3 max-w-[22rem] text-lg leading-relaxed text-white/75">
              including VAT, for {PRIVATE_SESSION.minutes} minutes by video and the written recommendation. I reply within {PRIVATE_SESSION.within}.
            </p>
          </div>
          <SessionRequestForm />
        </div>
      </section>

      <section className={SECTION}>
        <div className={WRAP}>
          <h2 className={H2}>When one session is the wrong size</h2>
          <ul className="mt-10 border-b border-white/15">
            {OTHERS.map((o) => (
              <li key={o.href} className="border-t border-white/15">
                <Link
                  href={o.href}
                  className="grid gap-x-10 gap-y-1 py-5 outline-none transition-colors duration-150 hover:bg-white/[0.03] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_10rem] sm:items-baseline"
                >
                  <span className="text-lg font-semibold">{o.name}</span>
                  <span className="text-lg text-white/70">{o.line}</span>
                  <span className="text-lg tabular-nums sm:text-right">{o.price}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  )
}
