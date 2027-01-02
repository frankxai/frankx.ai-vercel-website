import type { Metadata } from 'next'

import PartnerWorkflows from '@/components/affiliates/PartnerWorkflows'
import programs from '@/data/affiliate/programs.json'
import { getOutboundLink } from '@/data/outbound-links'
import { recordsFromPrograms, sponsorDecision } from '@/lib/tools/record'
import StackGalleryClient from './StackGalleryClient'

const stackOg = '/images/brand/frankx-public-workspace-og-1200x630.png'

export const metadata: Metadata = {
  title: 'The FrankX Stack — Curated AI Tools & Templates',
  description:
    'The 2027 frontier stack in eight layers: frontier labs, edge compute, agent harnesses, memory, ops and evals, frontend, media, and commerce. Every tool carries the trade-off that matters and links to its official page.',
  alternates: {
    canonical: 'https://www.frankx.ai/stack',
  },
  openGraph: {
    title: 'The FrankX Stack — Curated AI Tools & Templates',
    description:
      'The 2027 frontier stack in eight layers, with the trade-off written next to every tool.',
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
      'The 2027 frontier stack in eight layers, with the trade-off written next to every tool.',
    images: [stackOg],
  },
}

/**
 * Tools whose /go/ slugs currently resolve to the 'stack' fallback (see
 * lib/tools/go-destination.ts): a partner record exists, no sponsored hop is
 * live, and no outbound short-link overrides it. Rendering them here keeps the
 * /stack#<id> anchor landing on real, honest content.
 */
function partnerRegister() {
  const now = new Date()
  return recordsFromPrograms(programs.programs)
    .filter((record) => {
      const sponsored = sponsorDecision(record, now).sponsored
      const outbound = getOutboundLink(record.id)
      return !sponsored && !outbound
    })
    .map((record) => ({
      id: record.id,
      name: record.name,
      status:
        record.relationship.kind === 'live'
          ? 'Verification older than 45 days: the referral hop is inactive.'
          : record.relationship.kind === 'enroll'
            ? 'Program active, but no issued referral link is verified yet.'
            : record.relationship.kind === 'editorial'
              ? 'On hold: editorial recommendation only.'
              : 'No program, or the program is closed.',
    }))
}

export default function StackPage() {
  return (
    <StackGalleryClient register={partnerRegister()}>
      <PartnerWorkflows />
    </StackGalleryClient>
  )
}
