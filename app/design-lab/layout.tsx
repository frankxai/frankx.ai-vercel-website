import { siteConfig } from '@/lib/seo'
import type { Metadata } from 'next'
import { designExperiments } from '@/lib/design-lab/experiments'

const experimentCount = designExperiments.length
const totalEntries = designExperiments.reduce((sum, e) => sum + e.entries.length, 0)

export const metadata: Metadata = {
  title: 'Design Lab — Web Craft Arena & Living UI SDK',
  description:
    'Public benchmarks measuring raw one-shot models against SDK-assisted coding harnesses on real conversion, motion, and procedural 3D briefs, paired with an MIT and GSAP No-Charge shadcn component registry.',
  keywords: [
    'AI web design benchmark',
    'Web Craft Arena',
    'AI coding agents',
    'skill lift eval',
    'GSAP UI components',
    'shadcn registry',
    'WebMCP',
    'FrankX design lab',
  ],
  openGraph: {
    title: 'Design Lab | FrankX.AI',
    description:
      'Blind A/B web craft benchmarks with SHA-256 receipts and reduced-motion verified UI primitives.',
    type: 'website',
    url: `${siteConfig.url}/design-lab`,
    images: [
      {
        url: '/images/brand/og-template.png',
        width: 1200,
        height: 630,
        alt: 'FrankX — Design Lab',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Design Lab | FrankX.AI',
    description:
      'Raw one-shot vs SDK-assisted web benchmarks with opaque-origin live sandboxes.',
    images: ['/images/brand/og-template.png'],
  },
  alternates: {
    canonical: './',
  },
  // Kept noindex in this PR until sitemap-exclusions.mjs splits out the 13 legacy scratch subdirs.
  robots: { index: false, follow: false },
}

// JSON-LD structured data - content from our own static registries, safe for inline rendering
const websiteLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'Design Lab',
  description: `AI coding agents compete at design challenges. ${experimentCount} experiments with ${totalEntries} agent entries rated across 5 dimensions.`,
  url: `${siteConfig.url}/design-lab`,
  author: {
    '@type': 'Person',
    name: 'Frank Riemer',
    url: siteConfig.url,
    jobTitle: 'AI Architect',
  },
  publisher: {
    '@type': 'Organization',
    name: 'FrankX',
    url: siteConfig.url,
  },
  breadcrumb: {
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: siteConfig.url,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Design Lab',
        item: `${siteConfig.url}/design-lab`,
      },
    ],
  },
})

export default function DesignLabLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: websiteLd }}
      />
      {children}
    </>
  )
}
