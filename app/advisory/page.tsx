import '@/components/resource-studio/studio.css'

import { notFound } from 'next/navigation'

import { FrankxStudio } from '@/components/resource-studio/FrankxStudio'
import { studioMetadata } from '@/lib/resource-studio/metadata'
import { studioOpen } from '@/lib/resource-studio/release'
import { sessionOffersOpen } from '@/lib/sessions/offers'
import { sprintOpen } from '@/lib/sessions/sprint'

export const generateMetadata = () => studioMetadata('strategy', sessionOffersOpen())

export default function StrategyPage() {
  if (!sessionOffersOpen()) notFound()
  return <FrankxStudio page="strategy" studioOpen={studioOpen()} offersOpen={sessionOffersOpen()} sprintOpen={sprintOpen()} />
}
