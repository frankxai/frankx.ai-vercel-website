import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { EXAMPLE } from '@/components/architect/example'
import JsonLd from '@/components/seo/JsonLd'
import { LAB_OFFER, OFFERS, labIsOpen } from '@/data/offers'
import { LAB, TRIALS } from '@/data/orchestrator-lab'
import { WHO_LABEL } from '@/lib/architect/blueprint-text'
import { createMetadata, siteConfig } from '@/lib/seo'

// The Lab leaves this page on its first day, so the page is rebuilt once a day.
export const revalidate = 86400

export const metadata = createMetadata({
  title: 'Start here: a free plan, guides and prices',
  description:
    'Describe one job and get a free one-page plan for giving it to AI. Then pick a guide, join the February class, or see what it costs to work with Frank Riemer.',
  path: '/start',
  keywords: ['ai plan', 'ai architect', 'ai systems for founders', 'ai architecture pricing'],
})

const FREE = [
  {
    need: 'Choose tools for a small company',
    gets: 'Which AI tools you need first and which can wait.',
    action: 'Read the tool guide',
    href: '/guides/founder-ai-stack-2026',
  },
  {
    need: 'Ship a first agent',
    gets: 'A working TypeScript example with three test cases, from build to deploy.',
    action: 'Read the first agent guide',
    href: '/guides/first-agent-primer',
  },
  {
    need: 'Add a skill to Claude Code or Codex',
    gets: 'One install command, the source, and the test scores, including the failures.',
    action: 'Pick a skill',
    href: '/skills',
  },
  {
    need: 'Find what is holding your company back',
    gets: 'Ten questions, about four minutes. You see the result on the page.',
    action: 'Answer the ten questions',
    href: '/founder-stack',
  },
] as const

const MORE = [
  { label: 'Keep your own voice in AI writing', href: '/founder-signal' },
  { label: 'Read about attention, breath and recovery', href: '/human-layer' },
  { label: 'Choose a newsletter', href: '/newsletter' },
  { label: 'See every price on one page', href: '/pricing' },
] as const

const itemListSchema = {
  '@type': 'ItemList',
  '@id': `${siteConfig.url}/start#routes`,
  name: 'Where to start on FrankX',
  itemListElement: [
    { name: 'AI Architect: a free one-page plan', href: '/architect' },
    ...FREE.map((item) => ({ name: item.need, href: item.href })),
    ...OFFERS.map((offer) => ({ name: offer.name, href: offer.href })),
  ].map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    url: `${siteConfig.url}${item.href}`,
  })),
}

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-4 focus-visible:ring-offset-[#0a0a0b]'
const H2 = 'font-display text-3xl font-semibold tracking-[-0.03em] text-white [text-wrap:balance] sm:text-4xl'
const ROW_LINK = `inline-flex min-h-11 items-center gap-2 rounded text-base font-medium text-emerald-300 transition-colors hover:text-emerald-200 ${FOCUS}`

const full = TRIALS.find((trial) => trial.id === 'all')!
const noMemory = TRIALS.find((trial) => trial.id === 'memory')!

/** The example the AI Architect shows before a visitor types anything. */
function ExamplePlan() {
  return (
    <figure className="min-w-0">
      <div className="rounded-[1.75rem] bg-[#f3efe6] p-6 text-[#171915] sm:p-8">
        <h2 className="font-display text-2xl font-semibold leading-tight tracking-[-0.02em]">{EXAMPLE.title}</h2>
        <p className="mt-2 text-base leading-7 text-[#3b3f37]">{EXAMPLE.outcome}</p>
        <ol className="mt-5 divide-y divide-[#171915]/15 border-y border-[#171915]/15">
          {EXAMPLE.parts.map((part) => (
            <li key={part.name} className="grid grid-cols-[1fr_auto] items-baseline gap-4 py-3">
              <span className="text-base font-medium">{part.name}</span>
              <span className="text-base text-[#4e5149]">{WHO_LABEL[part.who]}</span>
            </li>
          ))}
        </ol>
        <dl className="mt-5 space-y-4 text-base leading-7">
          <div>
            <dt className="font-semibold">Finished when</dt>
            <dd className="text-[#3b3f37]">{EXAMPLE.first_build.done_when}</dd>
          </div>
          <div>
            <dt className="font-semibold">What could go wrong</dt>
            <dd className="text-[#3b3f37]">
              {EXAMPLE.risk.what} {EXAMPLE.risk.guard}
            </dd>
          </div>
        </dl>
      </div>
      <figcaption className="mt-4 text-base text-white/65">An example plan, shortened. Yours is about your job.</figcaption>
    </figure>
  )
}

export default function StartPage() {
  return (
    <main tabIndex={-1} className="min-h-screen bg-[#0a0a0b] text-white">
      <section className="border-b border-white/[0.08]">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-28 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pb-24 lg:pt-32">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-emerald-300/80">Start here</p>
            <h1 className="mt-5 font-display text-[2.6rem] font-bold leading-[1.04] tracking-[-0.04em] [text-wrap:balance] sm:text-6xl">
              Get a one-page plan for your next AI build
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-white/75">
              Describe one job you want done differently. The AI Architect I set up asks up to three questions, then writes who
              does what, what to build first and what could go wrong.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <Link
                href="/architect"
                className={`inline-flex min-h-12 items-center gap-2 rounded-full bg-emerald-400 px-6 py-3 text-sm font-semibold text-[#07120d] transition-colors hover:bg-emerald-300 ${FOCUS}`}
              >
                Start my plan
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a href="#paid" className={ROW_LINK}>
                See paid work and prices
              </a>
            </div>
            <p className="mt-6 text-base text-white/65">Free, with no email. Frank Riemer, AI Architect.</p>
          </div>
          <ExamplePlan />
        </div>
      </section>

      <section className="border-b border-white/[0.08] py-20 lg:py-24" aria-labelledby="free-title">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 id="free-title" className={H2}>
            Use these today, free
          </h2>
          <ul className="mt-10 divide-y divide-white/[0.1] border-y border-white/[0.1]">
            {FREE.map((item) => (
              <li key={item.href} className="grid gap-x-10 gap-y-2 py-6 md:grid-cols-[1fr_1.25fr_auto] md:items-baseline">
                <h3 className="text-xl font-semibold tracking-[-0.01em]">{item.need}</h3>
                <p className="text-base leading-7 text-white/70">{item.gets}</p>
                <Link href={item.href} className={`${ROW_LINK} md:w-60`}>
                  {item.action}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="paid" className="scroll-mt-20 border-b border-white/[0.08] py-20 lg:py-24" aria-labelledby="paid-title">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 id="paid-title" className={H2}>
            Work with me, with the price up front
          </h2>

          {labIsOpen() ? (
            <article className="mt-10 grid gap-8 rounded-[1.75rem] border border-emerald-300/25 bg-emerald-300/[0.05] p-6 sm:p-9 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">
              <div>
                <p className="text-base font-medium text-emerald-300">{LAB_OFFER.name}, {LAB.dates}</p>
                <h3 className="mt-3 font-display text-2xl font-semibold leading-tight tracking-[-0.02em] [text-wrap:balance] sm:text-3xl">
                  Build it yourself in six live weeks, with my written review every week
                </h3>
                <p className="mt-4 max-w-xl text-base leading-7 text-white/75">
                  You bring one real job from your company. You leave with a system that does it, tests that show whether it
                  works, and files a colleague can run without you.
                </p>
                <p className="mt-4 max-w-xl text-base leading-7 text-white/75">
                  I tested the system you start from on {full.runs} invoice runs. It got {full.accepted} right. Without its
                  memory it got {noMemory.accepted}. It is an invented company and my own test, and you measure yours in week
                  five.
                </p>
              </div>
              <div className="flex flex-col justify-between gap-6 border-t border-white/[0.12] pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
                <div>
                  <p className="font-display text-3xl font-semibold tracking-[-0.02em]">{LAB_OFFER.price}</p>
                  <p className="mt-2 text-base leading-7 text-white/70">
                    Ten seats. Four to five hours a week, with a live session on Tuesday evening. You can leave until 3 March and get all your money back.
                  </p>
                </div>
                <Link
                  href={LAB_OFFER.href}
                  className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-emerald-300/60 px-6 py-3 text-base font-semibold text-emerald-200 transition-colors hover:border-emerald-200 hover:bg-emerald-300/10 ${FOCUS}`}
                >
                  See the six weeks
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ) : null}

          <ul className="mt-10 divide-y divide-white/[0.1] border-y border-white/[0.1]">
            {OFFERS.map((offer) => (
              <li key={offer.id} className="grid gap-x-10 gap-y-3 py-8 md:grid-cols-[1fr_1.25fr_15rem]">
                <div>
                  <h3 className="text-xl font-semibold leading-snug tracking-[-0.01em]">{offer.need}</h3>
                  <p className="mt-1 text-base text-white/65">{offer.name}</p>
                </div>
                <p className="text-base leading-7 text-white/70">{offer.gets}</p>
                <div>
                  <p className="text-xl font-semibold">{offer.price}</p>
                  <Link href={offer.href} className={ROW_LINK}>
                    {offer.action}
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-2xl text-base leading-7 text-white/65">
            Nothing is charged on this site. You write to me first, and I tell you if I am the wrong person for it.
          </p>
        </div>
      </section>

      <nav className="py-16" aria-labelledby="more-title">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 id="more-title" className="text-xl font-semibold">
            Came for something else?
          </h2>
          <ul className="mt-4 flex flex-col gap-x-10 gap-y-1 sm:flex-row sm:flex-wrap">
            {MORE.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={ROW_LINK}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <JsonLd type="ItemList" data={itemListSchema} />
    </main>
  )
}
