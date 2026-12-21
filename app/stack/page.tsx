import PartnerWorkflows from '@/components/affiliates/PartnerWorkflows'
import type { Metadata } from 'next'
import StackGalleryClient from './StackGalleryClient'

const stackOg = '/images/brand/frankx-public-workspace-og-1200x630.png'

export const metadata: Metadata = {
  title: 'The FrankX Stack — Curated AI Tools & Templates',
  description:
    'Hand-curated gallery of the best AI tools, templates, and infrastructure I use and recommend. Picks across templates, agents, infrastructure, databases and developer tools.',
  alternates: {
    canonical: 'https://www.frankx.ai/stack',
  },
  openGraph: {
    title: 'The FrankX Stack — Curated AI Tools & Templates',
    description:
      'Hand-curated gallery of the best AI tools, templates, and infrastructure I actually use and recommend.',
    url: 'https://www.frankx.ai/stack',
    siteName: 'FrankX',
    type: 'website',
    images: [
      {
        url: stackOg,
        width: 1200,
        height: 630,
        alt: 'The FrankX Stack — Curated AI Tools & Templates',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The FrankX Stack — Curated AI Tools & Templates',
    description:
      'Hand-curated AI tools, templates, and infrastructure I actually use and recommend.',
    images: [stackOg],
  },
}

export default function StackPage() {
  return <StackGalleryClient><PartnerWorkflows /></StackGalleryClient>
}
