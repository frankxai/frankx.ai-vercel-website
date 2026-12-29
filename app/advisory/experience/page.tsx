import '@/components/resource-studio/studio.css'

import { notFound } from 'next/navigation'

import { FrankxStudio } from '@/components/resource-studio/FrankxStudio'
import { studioMetadata } from '@/lib/resource-studio/metadata'
import { studioOpen } from '@/lib/resource-studio/release'
import { sessionOffersOpen } from '@/lib/sessions/offers'

export const generateMetadata = () => studioMetadata('experience', studioOpen() || sessionOffersOpen())

export default function ExperiencePage() {
  if (!studioOpen() && !sessionOffersOpen()) notFound()
  return <FrankxStudio page="experience" studioOpen={studioOpen()} offersOpen={sessionOffersOpen()} />
}
