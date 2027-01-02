import { defaultOpenGraphImages, defaultTwitterImages, siteConfig } from '@/lib/seo'
import type { Metadata } from 'next'

// Inherited by the older notes under /ai-ops. The hub page sets its own metadata.
// The relative canonical resolves per route, so each note stays self-canonical.
export const metadata: Metadata = {
  title: 'AI ops research notes',
  description:
    'Reference notes on running AI agents in production: reference architectures, implementation patterns, maturity levels and memory hierarchies.',
  keywords: [
    'AI ops',
    'LLM operations',
    'AI infrastructure',
    'model routing',
    'agent memory',
    'multi-agent systems',
    'LLM observability',
    'AI architecture',
  ],
  openGraph: {
    title: 'AI ops research notes | FrankX',
    description:
      'Reference notes on running AI agents in production: architectures, patterns, maturity levels and memory hierarchies.',
    type: 'website',
    url: `${siteConfig.url}/ai-ops`,
    images: defaultOpenGraphImages,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI ops research notes | FrankX',
    description: 'Reference notes on running AI agents in production.',
    images: defaultTwitterImages,
  },
  alternates: {
    canonical: './',
  },
}

export default function AIopsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
