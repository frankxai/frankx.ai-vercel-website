import '@/components/resource-studio/studio.css'

import { notFound } from 'next/navigation'

import { FrankxStudio } from '@/components/resource-studio/FrankxStudio'
import { studioMetadata } from '@/lib/resource-studio/metadata'
import { studioOpen } from '@/lib/resource-studio/release'
import { sessionOffersOpen } from '@/lib/sessions/offers'

export const generateMetadata = () => studioMetadata('mentorship', sessionOffersOpen())

export default function MentorshipPage() {
  if (!sessionOffersOpen()) notFound()
  return <FrankxStudio page="mentorship" studioOpen={studioOpen()} offersOpen={sessionOffersOpen()} />
}
