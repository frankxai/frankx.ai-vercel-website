import type { ReactElement } from 'react'
import Link from 'next/link'

import { WEEKS } from '@/data/orchestrator-lab'
import { TALKS } from '@/data/orchestrator-lab-talks'
import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  title: 'Sixteen talks on working with AI agents, already sorted',
  description: 'Sixteen public talks, most by people at Anthropic and OpenAI, sorted into six topics with the clips to open first. Free, and no email needed.',
  path: '/orchestrator-lab/talks',
  image: '/images/orchestrator-lab/og.jpg',
})

const LINK =
  'text-[#f0c274] underline decoration-[#f0c274]/40 underline-offset-4 outline-none hover:decoration-[#f0c274] focus-visible:ring-2 focus-visible:ring-[#f0c274]'

const seconds = (t: string) => t.split(':').reduce((sum, part) => sum * 60 + Number(part), 0)

export default function OrchestratorLabTalksPage(): ReactElement {
  return (
    <main className="bg-void text-white">
      <div className="mx-auto max-w-[1760px] px-6 pb-24 pt-32 sm:px-10 lg:px-14 lg:pb-32 lg:pt-40 xl:px-20">
        <h1 className="max-w-4xl font-display text-5xl font-semibold leading-[1.02] tracking-[-0.035em] text-balance lg:text-7xl">Sixteen talks, already sorted.</h1>
        <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-white/75 lg:text-xl lg:leading-relaxed">
          Most are by people at Anthropic and OpenAI. We went through each transcript and marked the clips to open first. The list is free: 6 hours 22 minutes, no email needed. It follows the six weeks of the{' '}
          <Link className={LINK} href="/orchestrator-lab">AI-Native Residency</Link>.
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
        <p className="mt-16 text-sm leading-relaxed text-white/60">The talks belong to the people who made them, and none of them endorses the lab.</p>
      </div>
    </main>
  )
}
