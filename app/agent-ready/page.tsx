import Image from 'next/image'
import Link from 'next/link'
import { createMetadata, siteConfig } from '@/lib/seo'
import JsonLd, { buildFAQPageData } from '@/components/seo/JsonLd'
import { AgentReadyStudio } from '@/components/agentic/AgentReadyStudio'

export const metadata = createMetadata({
  title: 'Agent-ready web studio: Next.js 16, WebMCP, and shadcn registry',
  description:
    'Interactive Next.js 16 templates, zero-dependency headless UI behavior primitives, W3C WebMCP contracts, and a live 6-pillar agent-readiness diagnostic.',
  path: '/agent-ready',
  keywords: [
    'agent-ready website',
    'webmcp',
    'nextjs 16 templates',
    'shadcn registry v2',
    'mcp server card',
    'rfc 9727 api-catalog',
    'llms.txt diagnostic',
  ],
})

const AGENT_READY_FAQS = [
  {
    question: 'What makes a Next.js 16 application agent-ready?',
    answer:
      'An agent-ready site pairs visible server-rendered semantic HTML and Schema.org JSON-LD with machine-readable discovery manifests (/.well-known/mcp.json, /.well-known/api-catalog, /llms.txt), Vary: Accept Markdown negotiation, and read-only W3C WebMCP tools.',
  },
  {
    question: 'How do I install the templates from the FrankX shadcn registry?',
    answer:
      'Run npx shadcn@latest add https://www.frankx.ai/r/agent-bridge.json followed by any template URL under https://www.frankx.ai/r/. Every item ships zero external npm runtime dependencies.',
  },
  {
    question: 'Why does the 6-pillar readiness scorer enforce a Pillar 6 safety lock?',
    answer:
      'Exposing discovery manifests or browser tools without strict read-only boundaries creates security risk. A site cannot receive Grade A unless Pillar 6 scores at least 7/10 with zero cookie, storage, or autonomous payment flags.',
  },
]

export default function AgentReadyPage() {
  const webPageSchema = {
    name: 'Agent-ready web studio',
    description:
      'Three installable Next.js 16 + shadcn Registry v2 web surfaces wired to deterministic headless UI primitives, W3C WebMCP tools, and a 6-pillar readiness evaluator.',
    url: `${siteConfig.url}/agent-ready`,
    isPartOf: {
      '@type': 'WebSite',
      name: siteConfig.shortName,
      url: siteConfig.url,
    },
    author: {
      '@type': 'Person',
      name: 'Frank Riemer',
      url: `${siteConfig.url}/frank-riemer`,
    },
  }

  return (
    <main className="min-h-screen bg-[#0a0a0b] text-white">
      <JsonLd type="WebPage" data={webPageSchema} id="agent-ready-webpage-ld" />
      <JsonLd
        type="FAQPage"
        data={buildFAQPageData(AGENT_READY_FAQS)}
        id="agent-ready-faq-ld"
      />

      <div className="mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6">
        {/* Visible SSR first-paint hero (opacity: 1, concrete 120-word Order of Truth) */}
        <header className="mb-14 border-b border-white/10 pb-10">
          <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs text-emerald-300">
            <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1">
              Next.js 16 · W3C WebMCP · shadcn Registry v2
            </span>
            <span className="text-zinc-400">/r/registry.json · /.well-known/mcp.json</span>
          </div>

          <h1 className="mt-5 max-w-4xl text-balance text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Build web surfaces that people enjoy using and AI agents operate safely
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-zinc-300 sm:text-lg">
            Most websites force retrieval bots to scrape fragile DOM chrome while giving
            browser agents zero typed UI state. I built three zero-dependency Next.js 16
            surfaces, an immutable{' '}
            <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-sm text-white">
              createAgent
            </code>{' '}
            runtime, and a 6-pillar diagnostic so you can test the architecture live and
            install the exact TypeScript files into your own app.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#diagnostic"
              className="rounded-xl bg-emerald-400 px-5 py-3 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              Run the 6-pillar readiness audit
            </a>
            <Link
              href="/guides/agentic-web-architecture-2026"
              className="rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              Read the 2026 architecture guide
            </Link>
            <a
              href="/r/registry.json"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-white/10 px-4 py-3 font-mono text-xs text-zinc-300 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              Inspect /r/registry.json
            </a>
          </div>
        </header>

        <figure className="mb-14 overflow-hidden rounded-2xl border border-white/10 bg-[#faf8f5]">
          <Image
            src="/images/agent-ready/one-url-two-audiences.jpg"
            alt="One URL, Two Audiences: Human Track vs Agent Track and Fail-Closed Human Approval"
            width={1344}
            height={756}
            className="h-auto w-full object-cover"
            priority
          />
          <figcaption className="border-t border-zinc-200 bg-[#faf8f5] px-5 py-3 text-xs text-zinc-700">
            The 6-Pillar Agentic Web architecture: serving visual Next.js 16 surfaces to people and
            RFC 9727 / SEP-2127 / WebMCP contracts to coding agents on the same canonical URL.
          </figcaption>
        </figure>

        <AgentReadyStudio />

        {/* Crawlable FAQ section matching FAQPage JSON-LD */}
        <section
          aria-labelledby="agent-ready-faq-heading"
          className="mt-20 border-t border-white/10 pt-12"
        >
          <h2
            id="agent-ready-faq-heading"
            className="text-2xl font-semibold tracking-tight text-white"
          >
            Frequently asked questions
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {AGENT_READY_FAQS.map((faq) => (
              <div
                key={faq.question}
                className="rounded-2xl border border-white/10 bg-white/[0.02] p-5"
              >
                <h3 className="text-sm font-semibold text-white">{faq.question}</h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-300">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
