import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import JsonLd from '@/components/seo/JsonLd'
import { createMetadata, siteConfig } from '@/lib/seo'
import { buildFrankPerson } from '@/lib/frank-person'
import { FounderStackPlannerClient } from './FounderStackPlannerClient'

const CANONICAL = `${siteConfig.url}/ai-architecture/founder-stack-planner`

export const metadata = createMetadata({
  title: 'Founder Stack & Startup Credits Planner (2026)',
  description:
    'Interactive infrastructure & non-dilutive startup credit planner for AI SaaS, game studios, creator media, B2B commissioning, and evaluation labs.',
  path: '/ai-architecture/founder-stack-planner',
  keywords: [
    'ai founder stack calculator',
    'startup cloud credits planner',
    'hetzner ex44 vs cloud',
    'ovhcloud startup program',
    'sovereign ai architecture',
  ],
})

export default function FounderStackPlannerPage() {
  const author = buildFrankPerson(siteConfig.url)

  return (
    <main className="min-h-screen bg-[#040804] px-6 pt-28 pb-24 text-[#e3e5e1]">
      <JsonLd
        type="WebPage"
        id="founder-stack-planner-page"
        data={{
          '@id': `${CANONICAL}#webpage`,
          url: CANONICAL,
          name: 'Founder Stack & Startup Credits Planner (2026)',
          author: { '@id': author['@id'] },
          isPartOf: { '@id': `${siteConfig.url}/#website` },
        }}
      />
      <JsonLd
        type="BreadcrumbList"
        id="founder-stack-planner-breadcrumbs"
        data={{
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'FrankX', item: siteConfig.url },
            { '@type': 'ListItem', position: 2, name: 'AI architecture', item: `${siteConfig.url}/ai-architecture` },
            { '@type': 'ListItem', position: 3, name: 'Founder stack planner', item: CANONICAL },
          ],
        }}
      />

      <div className="mx-auto max-w-6xl">
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-3 text-xs text-[#a8aba6]">
          <Link
            href="/ai-architecture"
            className="inline-flex items-center gap-1.5 text-[#a8aba6] transition hover:text-[#7fee64]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to AI architecture
          </Link>
        </nav>

        <header className="mb-10 max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#7fee64]">
            Interactive architecture workbench
          </p>
          <h1 className="mt-3 text-3xl font-normal tracking-tight text-[#e3e5e1] md:text-5xl">
            Plan your sovereign AI stack and <span className="text-[#7fee64]">non-dilutive credits</span>.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#a8aba6]">
            Select your AI business model, operating phase, and equity track to model Year-1
            credit-funded infrastructure alongside a portable Hetzner EX44 / GEX permanent floor—and
            catch costly SKU cash-leak traps before routing production traffic.
          </p>
        </header>

        <FounderStackPlannerClient />
      </div>
    </main>
  )
}
