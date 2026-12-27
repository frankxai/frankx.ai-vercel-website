import Link from 'next/link'
import JsonLd from '@/components/seo/JsonLd'
import { createMetadata, siteConfig } from '@/lib/seo'
import { AppliedAIPortfolioClient } from '@/components/applied-ai/AppliedAIPortfolioClient'
import { PORTFOLIO_META } from '@/data/applied-ai/portfolio'

export const metadata = createMetadata({
  title: 'Applied AI Architect Portfolio — Evidence, Evals & Account OS',
  description:
    'Measured Applied AI engineering reference, sanitized enterprise solar commerce case study, and reusable 7-stage Technical Account Operating System built for production accountability.',
  path: '/applied-ai',
  keywords: [
    'applied ai architect',
    'openai responses api',
    'agents sdk',
    'enterprise ai architecture',
    'structured outputs',
    'technical account operating system',
    'ai evaluations',
  ],
})

export default function AppliedAIPortfolioPage() {
  return (
    <main className="min-h-screen bg-[#0a0a0b] text-white/95 antialiased">
      <JsonLd
        type="WebPage"
        data={{
          name: 'Applied AI Architect Portfolio — Frank Riemer',
          url: `${siteConfig.url}/applied-ai`,
          description:
            'Evidence-backed Applied AI architecture portfolio: sanitized DACH energy case study, live OpenAI Structured Outputs vs deterministic baseline benchmark, and 7-stage Technical Account Operating System.',
          dateModified: PORTFOLIO_META.verifiedDate,
          isPartOf: { '@type': 'WebSite', url: siteConfig.url },
          author: {
            '@type': 'Person',
            name: 'Frank Riemer',
            url: `${siteConfig.url}/frank-riemer`,
          },
        }}
      />

      <div className="mx-auto max-w-6xl px-6 pt-28 pb-24 lg:px-8 lg:pt-36">
        <header className="border-b border-[#2a2a3a] pb-12">
          <div className="flex flex-wrap items-center gap-3 text-sm text-white/70">
            <span className="inline-flex items-center rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
              MEASURED · {PORTFOLIO_META.verifiedDate}
            </span>
            <span>Integrated inside FrankX architecture</span>
          </div>

          <h1 className="mt-6 max-w-4xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Stop building agents over missing SKUs.
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-white/75">
            A Dec 8 staged catalog snapshot recorded 21 products with zero exposed SKU codes, a
            Dec 27 live HTTP probe confirmed Odoo 19 SaaS with zero SKU fields on the sampled
            product page, and the subscription API plan tier remains open. This portfolio
            documents the architecture built around those constraints: deterministic commercial
            engines, an OpenAI development regression workflow benchmarked against a local regex
            baseline, and a reusable Technical Account Operating System with fail-closed gates.
          </p>

          <nav aria-label="Portfolio sections" className="mt-8 flex flex-wrap gap-3">
            <a
              href="#flagship-case-study"
              className="inline-flex min-h-[44px] items-center rounded-md bg-emerald-400 px-4 py-2 text-sm font-medium text-[#0a0a0b] transition-colors hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]"
            >
              Flagship case study
            </a>
            <a
              href="#openai-reference"
              className="inline-flex min-h-[44px] items-center rounded-md border border-[#3a3a4a] bg-[#141418] px-4 py-2 text-sm font-medium text-white/90 transition-colors hover:border-sky-400/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]"
            >
              OpenAI benchmark explorer
            </a>
            <a
              href="#account-os"
              className="inline-flex min-h-[44px] items-center rounded-md border border-[#3a3a4a] bg-[#141418] px-4 py-2 text-sm font-medium text-white/90 transition-colors hover:border-sky-400/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]"
            >
              Technical Account OS
            </a>
          </nav>

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/65">
            <Link href="/ai-architecture" className="underline decoration-white/30 underline-offset-4 hover:text-white">
              /ai-architecture
            </Link>
            <Link href="/ai-architect" className="underline decoration-white/30 underline-offset-4 hover:text-white">
              /ai-architect review
            </Link>
            <Link href="/work" className="underline decoration-white/30 underline-offset-4 hover:text-white">
              /work engagements
            </Link>
            <Link href="/enterprise" className="underline decoration-white/30 underline-offset-4 hover:text-white">
              /enterprise boundary
            </Link>
          </div>
        </header>

        <AppliedAIPortfolioClient />
      </div>
    </main>
  )
}
