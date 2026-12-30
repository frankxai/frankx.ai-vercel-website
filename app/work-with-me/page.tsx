import { siteConfig, defaultTwitterImages, defaultOpenGraphImages } from '@/lib/seo'
import type { Metadata } from 'next'
import { labIsOpen } from '@/data/offers'
import StudioClient from './StudioClient'

// The Lab leaves this page on its first day, so the page is rebuilt once a day.
export const revalidate = 86400

export const metadata: Metadata = {
  title: 'AI Architecture Studio',
  description:
    'Get an AI architecture your team can build from. Five engagements with Frank Riemer, AI Architect, each with a starting price, from EUR 3,000.',
  keywords: [
    'AI architecture studio',
    'enterprise AI',
    'GenAI architecture',
    'RAG architecture',
    'agentic AI',
    'cloud-native AI',
    'AI strategy',
    'AI coaching',
  ],
  openGraph: {
    images: defaultOpenGraphImages,
    title: 'AI Architecture Studio — FrankX',
    description: 'Get an AI architecture your team can build from. Five engagements with Frank Riemer, AI Architect, each with a starting price, from EUR 3,000.',
    url: `${siteConfig.url}/work-with-me`,
    type: 'website',
  },
  twitter: {
    images: defaultTwitterImages,
    card: 'summary_large_image',
    title: 'AI Architecture Studio — FrankX',
    description: 'Get an AI architecture your team can build from. Five engagements with Frank Riemer, AI Architect, each with a starting price, from EUR 3,000.',
  },
}

export default function WorkWithMePage() {
  return <StudioClient labOpen={labIsOpen()} />
}
