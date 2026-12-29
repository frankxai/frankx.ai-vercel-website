import { notFound } from 'next/navigation'

import { SessionOfferPage } from '@/components/sessions/SessionOfferPage'
import { createMetadata } from '@/lib/seo'
import { sessionOffersOpen } from '@/lib/sessions/offers'

export const metadata = createMetadata({
  title: 'Private AI strategy session with Frank Riemer',
  description:
    'A 45-minute session on one AI decision. You receive a recommended direction, the options you turned down and the next steps in writing.',
  path: '/advisory',
})

export default function AdvisoryPage() {
  if (!sessionOffersOpen()) notFound()
  return <SessionOfferPage session="strategy" />
}
