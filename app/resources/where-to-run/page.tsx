import '@/components/resource-studio/studio.css'

import { notFound } from 'next/navigation'

import { FrankxStudio } from '@/components/resource-studio/FrankxStudio'
import { studioMetadata } from '@/lib/resource-studio/metadata'
import { studioOpen } from '@/lib/resource-studio/release'
import { sessionOffersOpen } from '@/lib/sessions/offers'

export const generateMetadata = () => studioMetadata('where-to-run', studioOpen(), '/images/resource-studio/where-to-run-social.png')

export default function WhereToRunPage() {
  if (!studioOpen()) notFound()
  return <FrankxStudio page="where-to-run" studioOpen={studioOpen()} offersOpen={sessionOffersOpen()} />
}
