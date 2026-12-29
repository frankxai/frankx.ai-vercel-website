import { notFound } from 'next/navigation'

import { SessionOfferPage } from '@/components/sessions/SessionOfferPage'
import { createMetadata } from '@/lib/seo'
import { sessionOffersOpen } from '@/lib/sessions/offers'

export const metadata = createMetadata({
  title: 'Applied AI mentorship with Frank Riemer',
  description:
    'Send one question about moving into applied AI. Frank works through it with you for 45 minutes and writes you a 30-day plan. €200 including VAT.',
  path: '/mentorship',
  image: '/images/resources/mentorship-social.png',
})

export default function MentorshipPage() {
  if (!sessionOffersOpen()) notFound()
  return <SessionOfferPage session="mentorship" />
}
