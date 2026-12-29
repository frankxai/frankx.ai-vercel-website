import { notFound } from 'next/navigation'

import { SessionOfferPage } from '@/components/sessions/SessionOfferPage'
import { createMetadata } from '@/lib/seo'
import { sessionOffersOpen } from '@/lib/sessions/offers'

export const metadata = createMetadata({
  title: 'Applied AI mentorship with Frank Riemer',
  description:
    'A 45-minute session for engineers and architects moving into applied AI. You receive a 30-day roadmap, checked resources and a tested exercise.',
  path: '/mentorship',
})

export default function MentorshipPage() {
  if (!sessionOffersOpen()) notFound()
  return <SessionOfferPage session="mentorship" />
}
