import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { EmailSignup } from '@/components/email-signup'
import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  title: 'Frontier Lab — Founding Cohort | FrankX.AI',
  description:
    'The private operating room for Frontier Intelligence: weekly runnable agent skills, unfiltered multi-model benchmarks, the Living Builder Vault, and monthly async architecture teardowns.',
  path: '/inner-circle',
})

const PILLARS = [
  {
    num: '01',
    title: 'Weekly Runnable Artifact Drop',
    body: 'Tested Claude, Codex, and MCP skills with evaluation cases, ready to run in your own workflow every week.',
  },
  {
    num: '02',
    title: 'Unfiltered Multi-Model Benchmarks',
    body: 'Real token cost, latency, and quality receipts from production agent runs across frontier and open models.',
  },
  {
    num: '03',
    title: 'Living Builder Vault',
    body: 'Direct access to 104 evaluated prompt patterns, live stack matrices, and complete system architecture notes.',
  },
  {
    num: '04',
    title: 'Monthly Async Architecture Teardowns',
    body: 'Submit an engineering, product, or creative pipeline bottleneck and get a written system teardown shared with the lab.',
  },
]

export default function InnerCirclePage() {
  return (
    <main tabIndex={-1} className="min-h-screen bg-[#0a0a0b] text-[#ededed]">
      <section className="border-b border-[#202020] pb-20 pt-28 sm:pt-36">
        <div className="mx-auto max-w-4xl px-6">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#f34e3f]">
            Frontier Lab · Founding 100 Cohort
          </p>

          <h1 className="mt-5 max-w-3xl text-balance text-4xl font-medium leading-[1.08] tracking-[-0.03em] text-[#ededed] sm:text-5xl lg:text-6xl">
            Frontier Lab — the builder&apos;s operating room.
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#a9a9a9] sm:text-lg">
            Built for architects, founders, and sovereign creators who ship on the AI frontier.
            Every week delivers runnable agent skills, raw model benchmarks, and inspectable system
            architecture.
          </p>

          {/* Pillars */}
          <div className="mt-14 grid gap-8 border-y border-[#202020] py-10 sm:grid-cols-2">
            {PILLARS.map((pillar) => (
              <div key={pillar.num}>
                <span className="font-mono text-xs text-[#f34e3f]">{pillar.num}</span>
                <h2 className="mt-2 text-lg font-medium text-[#ededed]">{pillar.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#a9a9a9]">{pillar.body}</p>
              </div>
            ))}
          </div>

          {/* Founding 100 Waitlist */}
          <div className="mt-12 border border-[#343434] bg-[#0e0e0e] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#202020] pb-4">
              <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#ededed]">
                Founding 100 Interest List
              </span>
              <span className="font-mono text-xs text-[#909090]">
                Zero payment today · Notifies first 100 when checkout opens
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#a9a9a9]">
              Join the Founding 100 list for first access when Polar checkout opens after four
              consecutive public Frontier Intelligence editions.
            </p>

            <EmailSignup
              listType="inner-circle"
              source="frontier-lab-founding"
              buttonText="Join Founding List"
              placeholder="you@domain.com"
              compact
              className="mt-5"
            />
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-6">
            <Link
              href="/newsletter"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#ededed] underline decoration-[#343434] underline-offset-8 hover:decoration-[#ededed]"
            >
              Read Frontier Intelligence (Free)
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/founders-circle"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#a9a9a9] underline decoration-[#343434] underline-offset-8 hover:text-[#ededed]"
            >
              Strategic collaborator tier: Founder&apos;s Circle
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
