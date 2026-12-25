import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react'

import { Relay } from '@/components/muse/Relay'
import { KitDownload, TeamBrief } from '@/components/muse/TeamBrief'
import { CHECKED_ON, CHECKED_ON_LABEL, ROLES, SOURCES, SWITCHES } from '@/lib/muse/facts'
import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  title: 'Meta Muse and your AI team: run your assistants together',
  description:
    'Give Meta Muse, ChatGPT, Claude and Grok one job each, with limits and a written handoff. Two Muse privacy settings to check first, a free starter kit and a free team blueprint.',
  path: '/muse',
  keywords: ['meta muse ai', 'muse ai prompts', 'muse vs chatgpt', 'ai team', 'personal ai agents'],
})

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-void'
const LINK = `rounded underline underline-offset-4 hover:text-white ${FOCUS}`

const JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'Run your AI like a team',
  url: 'https://www.frankx.ai/muse',
  dateModified: CHECKED_ON,
  inLanguage: 'en',
  author: { '@type': 'Person', name: 'Frank Riemer' },
  citation: Object.values(SOURCES).map(source => source.href),
}

export default function MusePage() {
  return (
    <div className="min-h-screen bg-void text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />

      <section className="relative isolate overflow-hidden px-5 pb-20 pt-32 sm:px-8 lg:px-12 lg:pt-28">
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[42rem] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(6,182,212,0.16),transparent_70%)]" />
        <div className="mx-auto max-w-5xl text-center">
          <h1 className="mx-auto max-w-[14ch] text-balance font-display text-[clamp(2.75rem,7vw,5.5rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
            Run your AI like a team
          </h1>
          <p className="mx-auto mt-6 max-w-[46ch] text-lg leading-8 text-white/75">
            Give each assistant one job, a limit and a way to hand work back. You decide what counts as done.
          </p>
          <a
            href="#blueprint"
            className={`mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-emerald-400 px-8 text-base font-semibold text-black transition-colors hover:bg-emerald-300 motion-reduce:transition-none ${FOCUS}`}
          >
            Draft my team blueprint
            <ArrowRight className="h-4 w-4" aria-hidden />
          </a>
        </div>
        <div className="mx-auto mt-10 max-w-4xl lg:mt-6">
          <Relay />
        </div>
      </section>

      <section aria-labelledby="switches" className="border-t border-white/5 px-5 py-24 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-5xl">
          <h2 id="switches" className="max-w-[20ch] text-balance font-display text-4xl font-semibold tracking-[-0.025em] sm:text-5xl">
            New to Meta Muse? Check two settings first
          </h2>
          <ul className="mt-12 divide-y divide-white/10">
            {SWITCHES.map(item => (
              <li key={item.name} className="grid gap-5 py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:gap-12">
                <div className="flex items-start gap-4">
                  <span aria-hidden className="mt-1 flex h-7 w-12 shrink-0 items-center justify-end rounded-full bg-emerald-400/90 p-1">
                    <span className="h-5 w-5 rounded-full bg-void" />
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold">{item.name}</h3>
                    <p className="mt-1 text-sm text-emerald-300">{item.state}</p>
                  </div>
                </div>
                <div className="text-white/75">
                  <p className="leading-7">{item.what}</p>
                  <p className="mt-2 leading-7">
                    Change it under <strong className="font-semibold text-white">{item.where}</strong>.{' '}
                    <a href={item.source.href} target="_blank" rel="noopener" className={LINK}>
                      Meta&rsquo;s page<span className="sr-only"> on {item.name} (opens in a new tab)</span>
                    </a>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="roles" className="border-t border-white/5 px-5 py-24 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-5xl">
          <h2 id="roles" className="max-w-[20ch] text-balance font-display text-4xl font-semibold tracking-[-0.025em] sm:text-5xl">
            Four seats, one job each
          </h2>
          <p className="mt-5 max-w-[58ch] leading-7 text-white/70">
            A starting arrangement. Change it when your own results disagree. These assistants do not control each other. You carry a short written record between them.
          </p>
          <div className="mt-10 space-y-3">
            {ROLES.map((role, i) => (
              <details
                key={role.id}
                name="muse-role"
                open={i === 0}
                className="group rounded-[2rem] bg-white/[0.04] transition-colors open:bg-[#f3efe6] open:text-[#171915] motion-reduce:transition-none"
              >
                <summary className={`flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-[2rem] px-6 py-5 sm:px-8 [&::-webkit-details-marker]:hidden ${FOCUS}`}>
                  <span className="flex flex-wrap items-baseline gap-x-4">
                    <span className="font-display text-xl font-semibold">{role.job}</span>
                    <span className="text-sm opacity-70">{role.holder}</span>
                  </span>
                  <Plus className="h-5 w-5 shrink-0 transition-transform group-open:rotate-45 motion-reduce:transition-none" aria-hidden />
                </summary>
                <div className="grid gap-6 px-6 pb-8 sm:grid-cols-2 sm:px-8">
                  <dl className="space-y-4 text-[#3b3f37]">
                    <div>
                      <dt className="text-sm font-semibold text-[#171915]">May do alone</dt>
                      <dd className="mt-1 leading-7">{role.alone}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-semibold text-[#171915]">Must ask you first</dt>
                      <dd className="mt-1 leading-7">{role.asks}</dd>
                    </div>
                  </dl>
                  <div className="rounded-3xl bg-[#e8e1d2] p-5">
                    <p className="text-sm font-semibold">Rule to paste</p>
                    <p className="mt-2 select-all leading-7 text-[#3b3f37]">{role.rule}</p>
                  </div>
                </div>
              </details>
            ))}
          </div>
          <p className="mt-8">
            <Link href="/blog/muse-claude-duet-chatgpt-dots-grok-bot-approvals" className={`inline-flex min-h-11 items-center gap-2 rounded text-white/80 hover:text-white ${FOCUS}`}>
              How four agents ask for approval
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          </p>
        </div>
      </section>

      <section id="blueprint" aria-label="Draft your team blueprint" className="scroll-mt-28 border-t border-white/5 px-5 py-24 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-3xl">
          <TeamBrief />
        </div>
      </section>

      <section aria-labelledby="kit" className="border-t border-white/5 px-5 py-24 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-5xl flex-col items-start gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 id="kit" className="font-display text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">Starter kit, free</h2>
            <p className="mt-4 max-w-[52ch] leading-7 text-white/70">
              The role map, a permission checklist, the handoff record and five prompts in one text file. No email needed. The Muse prompts have not been run by us yet.
            </p>
          </div>
          <KitDownload />
        </div>
        <p className="mx-auto mt-16 max-w-5xl text-sm leading-6 text-white/60">
          Muse facts checked against Meta&rsquo;s own pages on {CHECKED_ON_LABEL}. Muse is for people aged 18 and over (
          <a href={SOURCES.launch.href} target="_blank" rel="noopener" className={LINK}>
            announcement<span className="sr-only"> (opens in a new tab)</span>
          </a>
          ). FrankX is independent and is not affiliated with, endorsed by or sponsored by Meta, OpenAI, Anthropic or xAI.
        </p>
      </section>
    </div>
  )
}
