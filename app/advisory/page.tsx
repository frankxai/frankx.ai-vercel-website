import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { SessionOfferPage } from '@/components/sessions/SessionOfferPage'
import { createMetadata } from '@/lib/seo'
import { sessionOffersOpen } from '@/lib/sessions/offers'

// While closed, the 404 response must not carry the offer or its price.
export function generateMetadata(): Metadata {
  if (!sessionOffersOpen()) return { title: 'Page not found', robots: { index: false } }
  return createMetadata({
    title: 'Private AI strategy session with Frank Riemer',
    description:
      'Bring one AI decision. Frank challenges it with you for 45 minutes and gives you a written recommendation. €300 including VAT.',
    path: '/advisory',
    image: '/images/resources/advisory-social.png',
  })
}

export default function AdvisoryPage() {
  if (!sessionOffersOpen()) notFound()
  return <SessionOfferPage session="strategy" />
}
