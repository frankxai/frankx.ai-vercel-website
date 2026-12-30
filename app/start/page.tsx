import Link from 'next/link'
import { ArrowRight, ArrowUp } from 'lucide-react'

import { PlanStart } from '@/components/architect/PlanStart'
import { NextMove } from '@/components/proposal/NextMove'
import JsonLd from '@/components/seo/JsonLd'
import { openOffers } from '@/lib/proposal/recommend'
import { createMetadata, siteConfig } from '@/lib/seo'

// The Lab leaves the structured data on its first day, so the page is rebuilt once a day.
export const revalidate = 86400

export const metadata = createMetadata({
  title: 'Start here: a free plan for one AI job',
  description:
    'Describe one job and get a free plan: who does each step, what to build first and what could go wrong. Then get a proposal that fits who builds it.',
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

// Built on each render: a warm server would otherwise keep listing the Lab after it closes.
function itemListSchema() {
  return {
    '@type': 'ItemList',
    '@id': `${siteConfig.url}/start#routes`,
    name: 'Where to start on FrankX',
    itemListElement: [
      { name: 'AI Architect: a free one-page plan', href: '/architect' },
      ...FREE.map((item) => ({ name: item.need, href: item.href })),
      ...openOffers().filter((offer) => offer.source).map((offer) => ({ name: offer.name, href: offer.href })),
    ].map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: `${siteConfig.url}${item.href}`,
    })),
  }
}

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-4 focus-visible:ring-offset-[#0a0a0b]'
const H2 = 'font-display text-3xl font-semibold tracking-[-0.03em] text-white [text-wrap:balance] sm:text-4xl'
const ROW_LINK = `inline-flex min-h-11 items-center gap-2 rounded text-base font-medium text-emerald-300 transition-colors hover:text-emerald-200 ${FOCUS}`

export default function StartPage() {
  return (
    <main tabIndex={-1} className="min-h-screen bg-[#0a0a0b] text-white">
      <section className="border-b border-white/[0.08]">
        <div className="mx-auto max-w-[1320px] px-5 pb-16 pt-28 sm:px-8 lg:pb-24 lg:pt-32">
          <PlanStart>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-emerald-300/80">Start here</p>
            <h1 className="mt-5 font-display text-[2.6rem] font-bold leading-[1.02] tracking-[-0.045em] [text-wrap:balance] sm:text-6xl xl:text-[4.25rem]">
              Get a plan for the work you want AI to do
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-white/75">
              Describe one job. You see which steps stay with you, which ones software can do and where an agent helps, plus what to
              build first and what could go wrong.
            </p>
          </PlanStart>
        </div>
      </section>

      <section id="proposal" className="scroll-mt-20 border-b border-white/[0.08] py-20 lg:py-28">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <NextMove
            title="Get a proposal in two answers"
            intro="You can use this before or after your plan. I recommend one thing, with its price."
          />
        </div>
      </section>

      <section className="border-b border-white/[0.08] py-20 lg:py-24" aria-labelledby="free-title">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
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

      <section className="border-b border-white/[0.08] py-16" aria-labelledby="agent-title">
        <div className="mx-auto grid max-w-[1320px] gap-x-16 gap-y-5 px-5 sm:px-8 lg:grid-cols-[1fr_1fr_auto] lg:items-center">
          <h2 id="agent-title" className="font-display text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
            Let your own agent ask
          </h2>
          <p className="max-w-xl text-lg leading-8 text-white/75">
            Connect Claude Code or another MCP client. It can search the site, get the same proposal and prepare a message for you to send.
          </p>
          <Link href="/agents#connect" className={`inline-flex min-h-11 items-center gap-2 rounded font-medium text-emerald-300 underline-offset-4 hover:underline ${FOCUS}`}>
            Connect an agent
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <nav className="py-16" aria-labelledby="more-title">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <a
            href="#job"
            className={`mb-14 inline-flex min-h-12 items-center gap-2 rounded-full bg-emerald-400 px-6 py-3 text-sm font-semibold text-[#07120d] transition-colors hover:bg-emerald-300 ${FOCUS}`}
          >
            Make a plan for one job
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </a>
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

      <JsonLd type="ItemList" data={itemListSchema()} />
    </main>
  )
}
