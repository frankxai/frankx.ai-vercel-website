import '@/components/resource-studio/studio.css'

import { notFound } from 'next/navigation'

import { FrankxStudio } from '@/components/resource-studio/FrankxStudio'
import { studioOpen } from '@/lib/resource-studio/release'
import { pageById } from '@/lib/resource-studio/routes'
import { createMetadata } from '@/lib/seo'
import { sessionOffersOpen } from '@/lib/sessions/offers'

const page = pageById('strategy')

export const metadata = createMetadata({
  title: page.title,
  description: page.description,
  path: page.canonical,
})

export default function StrategyPage() {
  if (!sessionOffersOpen()) notFound()
  return <FrankxStudio page="strategy" studioOpen={studioOpen()} offersOpen={sessionOffersOpen()} />
}
