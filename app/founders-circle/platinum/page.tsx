import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import {
  CIRCLE_QUARTER_EUR,
  PLATINUM_FROM_EUR,
  SPRINT_FROM_EUR,
  formatEur,
} from '@/data/founders-circle-tiers'
import { createMetadata, siteConfig } from '@/lib/seo'

const platinumPrice = formatEur(PLATINUM_FROM_EUR)
const sprintPrice = formatEur(SPRINT_FROM_EUR)
const quarterPrice = formatEur(CIRCLE_QUARTER_EUR)
const applyHref = '/founders-circle/apply?tier=platinum'
const pageUrl = new URL('/founders-circle/platinum', siteConfig.url).toString()

export const metadata = createMetadata({
  title: 'Founder’s Circle Platinum: AI architecture sprint and advisory quarter',
  description: `Frank Riemer designs the architecture for one AI system in one to two weeks, then advises you for a quarter while your team builds it. From ${platinumPrice}, by application.`,
  path: '/founders-circle/platinum',
})

const plan = [
  {
    when: 'Weeks 1 to 2',
    title: 'Architecture sprint',
    detail:
      'I design the system for one use case. You receive the architecture, the technology selection, the cost model and the implementation plan.',
  },
  {
    when: 'Month 1',
    title: 'First Circle call',
    detail: 'The quarter starts. We settle the decisions the design leaves with you.',
  },
  {
    when: 'Month 2',
    title: 'Build review',
    detail: 'One hour goes to comparing what your team has built with the design.',
  },
  {
    when: 'Month 3',
    title: 'Last call and brief',
    detail: 'You get a 4 to 8 page brief on what to do next, what to avoid and what to revisit.',
  },
]

const sprint = [
  ['Solution architecture', 'The parts of the system, how data moves between them and where people approve.'],
  ['Technology selection', 'Which models, platforms and tools to use, with the reason for each choice.'],
  ['Cost model', 'What the system should cost to run, with the assumptions written down.'],
  ['Implementation plan', 'The order of work your team or supplier can build from.'],
]

const quarter = [
  ['Four hours of calls', 'Usually one call a month. You can also batch them. Each has a prep document.'],
  ['30 days of follow-up after each call', 'By Slack and email, with a reply within 48 hours on weekdays.'],
  ['A written brief for the quarter', '4 to 8 pages about your situation, as PDF and plain text.'],
  ['Everything in the Architect tier', 'The Center of Excellence templates, Architects Slack and quarterly reports.'],
]

const steps = [
  ['Apply', 'Tell me which system you want to build and which decision is holding it up. No payment is taken.'],
  ['Fit and conflict check', 'I read every application myself and reply by email.'],
  ['Written proposal', 'It fixes the scope, final price, VAT, dates and refund terms. You pay after you agree to it.'],
]

const serviceJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Founder’s Circle Platinum',
  serviceType: 'AI architecture and advisory',
  url: pageUrl,
  description:
    'An AI architecture sprint for one use case, followed by one quarter of advisory with Frank Riemer.',
  provider: { '@type': 'Person', name: 'Frank Riemer', url: new URL('/frank-riemer', siteConfig.url).toString() },
  offers: {
    '@type': 'Offer',
    url: pageUrl,
    priceSpecification: {
      '@type': 'PriceSpecification',
      minPrice: PLATINUM_FROM_EUR,
      priceCurrency: 'EUR',
    },
  },
}

const primaryCta =
  'inline-flex min-h-12 items-center gap-2 rounded-full bg-emerald-400 px-7 py-3 text-base font-semibold text-[#0a0a0b] transition-colors hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]'
const textLink =
  'text-white underline decoration-white/35 underline-offset-4 transition-colors hover:decoration-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300'

function Items({ items }: { items: string[][] }) {
  return (
    <dl className="mt-6 divide-y divide-white/10 border-y border-white/10">
      {items.map(([term, detail]) => (
        <div key={term} className="py-4">
          <dt className="text-base font-semibold text-white">{term}</dt>
          <dd className="mt-1 text-base leading-7 text-zinc-400">{detail}</dd>
        </div>
      ))}
    </dl>
  )
}

export default function PlatinumPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />

      <section className="px-5 pb-20 pt-28 sm:px-8 lg:pb-28 lg:pt-32">
        <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <div>
            <p className="text-sm text-zinc-400">
              <Link href="/founders-circle" className={textLink}>
                Founder’s Circle
              </Link>
              <span aria-hidden="true"> / </span>Platinum
            </p>
            <h1 className="mt-6 text-balance font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
              Your AI system designed, then a quarter of direct access while you build it.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-300">
              I’m Frank Riemer, an AI Architect. I design one system with you in one to two weeks.
              Your team builds it, and I advise on the decisions for the next three months.
            </p>
            <p className="mt-8 text-lg font-semibold text-white">
              From {platinumPrice}{' '}
              <span className="font-normal text-zinc-400">for the sprint and one quarter</span>
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href={applyHref} className={primaryCta}>
                Apply for Platinum
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <span className="text-base text-zinc-400">No payment to apply</span>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold">How the engagement runs</h2>
            <ol className="mt-6 border-l border-emerald-400/50">
              {plan.map((step) => (
                <li key={step.title} className="relative pb-8 pl-7 last:pb-0">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[5px] top-2 h-[9px] w-[9px] rounded-full bg-emerald-400"
                  />
                  <p className="text-sm text-emerald-300">{step.when}</p>
                  <h3 className="mt-1 text-base font-semibold">{step.title}</h3>
                  <p className="mt-1 text-base leading-7 text-zinc-400">{step.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 bg-[#111113] px-5 py-20 sm:px-8 lg:py-28">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight">What you receive</h2>
          <div className="mt-10 grid gap-14 lg:grid-cols-2 lg:gap-20">
            <div>
              <h3 className="text-xl font-semibold">From the sprint</h3>
              <Items items={sprint} />
            </div>
            <div>
              <h3 className="text-xl font-semibold">During the quarter</h3>
              <Items items={quarter} />
            </div>
          </div>
          <p className="mt-10 max-w-3xl text-base leading-7 text-zinc-300">
            The sprint covers design. Your team or supplier writes the code. If you need a system
            built for you, start from{' '}
            <Link href="/work-with-me" className={textLink}>
              work with me
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="px-5 py-20 sm:px-8 lg:py-28">
        <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight">
              How the price adds up
            </h2>
            <dl className="mt-8 text-lg">
              <div className="flex justify-between gap-6 border-b border-white/10 py-4">
                <dt className="text-zinc-300">Architecture Sprint</dt>
                <dd className="whitespace-nowrap tabular-nums">from {sprintPrice}</dd>
              </div>
              <div className="flex justify-between gap-6 border-b border-white/10 py-4">
                <dt className="text-zinc-300">One Founder’s Circle quarter</dt>
                <dd className="whitespace-nowrap tabular-nums">{quarterPrice}</dd>
              </div>
              <div className="flex justify-between gap-6 py-4 font-semibold">
                <dt>Platinum</dt>
                <dd className="whitespace-nowrap tabular-nums">from {platinumPrice}</dd>
              </div>
            </dl>
            <p className="mt-4 text-base leading-7 text-zinc-400">
              Both parts are also sold separately at these prices. The sprint price depends on the
              scope, and your proposal states the final figure.
            </p>
          </div>
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight">
              Choose the right level
            </h2>
            <div className="mt-8 space-y-6 text-base leading-7 text-zinc-300">
              <p>
                <strong className="font-semibold text-white">Platinum</strong> fits when you have
                one AI system to build, a team or supplier ready to build it, and no agreed
                architecture yet.
              </p>
              <p>
                <strong className="font-semibold text-white">Gold</strong> fits when the system is
                already designed or running and you want advice on the decisions around it. It is
                the{' '}
                <Link href="/founders-circle" className={textLink}>
                  Founder’s Circle quarter
                </Link>{' '}
                on its own, for {quarterPrice}.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 bg-[#111113] px-5 py-20 sm:px-8 lg:py-28">
        <div className="mx-auto grid max-w-6xl items-start gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <Image
            src="/images/portraits/frank-presenting-oracle-2025.jpg"
            alt="Frank Riemer presenting an AI architecture on stage"
            width={1920}
            height={1440}
            sizes="(min-width: 1024px) 480px, 100vw"
            className="h-auto w-full rounded-3xl"
          />
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight">
              You work with me directly
            </h2>
            <p className="mt-6 text-base leading-7 text-zinc-300">
              I have built AI Center of Excellence frameworks for enterprise customers. I now use
              the same structure with founders and small teams: strategy, governance, talent,
              technology, data and ethics.
            </p>
            <p className="mt-4 text-base leading-7 text-zinc-300">
              You can read how I work before you apply, in the{' '}
              <Link href="/ai-architecture" className={textLink}>
                public architecture library
              </Link>
              .
            </p>
            <p className="mt-4 text-base leading-7 text-zinc-400">
              FrankX is independent. It is not affiliated with, endorsed by, or sponsored by Oracle,
              and this work uses no Oracle proprietary material.
            </p>
          </div>
        </div>
      </section>

      <section className="px-5 py-20 sm:px-8 lg:py-28">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight">
            From application to first day
          </h2>
          <ol className="mt-8 space-y-6">
            {steps.map(([title, detail], index) => (
              <li key={title} className="flex gap-5">
                <span className="text-lg font-semibold tabular-nums text-emerald-300">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-base font-semibold">{title}</h3>
                  <p className="mt-1 text-base leading-7 text-zinc-400">{detail}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-10 rounded-3xl border border-emerald-400/25 p-6 text-base leading-7 text-zinc-300">
            <strong className="font-semibold text-white">The Circle guarantee applies.</strong> If
            the fit is wrong after the first Circle call, the {quarterPrice} for the quarter is
            refunded in full. After that call, it is refunded in proportion to the calls left.
          </p>
          <div className="mt-10">
            <Link href={applyHref} className={primaryCta}>
              Apply for Platinum
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
