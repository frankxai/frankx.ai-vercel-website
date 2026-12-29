import '@/components/resource-studio/studio.css'

import { notFound } from 'next/navigation'

import { FrankxStudio } from '@/components/resource-studio/FrankxStudio'
import { studioMetadata } from '@/lib/resource-studio/metadata'
import { studioOpen } from '@/lib/resource-studio/release'
import { sessionOffersOpen } from '@/lib/sessions/offers'

export const generateMetadata = () => studioMetadata('commitment-check', studioOpen(), '/images/resource-studio/commitment-check-social.png')

export default function CommitmentCheckPage() {
  if (!studioOpen()) notFound()
  return <FrankxStudio page="commitment-check" studioOpen={studioOpen()} offersOpen={sessionOffersOpen()} />
}
