import '@/components/resource-studio/studio.css'

import { notFound } from 'next/navigation'

import { FrankxStudio } from '@/components/resource-studio/FrankxStudio'
import { studioOpen } from '@/lib/resource-studio/release'
import { pageById } from '@/lib/resource-studio/routes'
import { createMetadata } from '@/lib/seo'
import { sessionOffersOpen } from '@/lib/sessions/offers'

const page = pageById('experience')

export const metadata = createMetadata({
  title: page.title,
  description: page.description,
  path: page.canonical,
})

export default function ExperiencePage() {
  if (!studioOpen() && !sessionOffersOpen()) notFound()
  return <FrankxStudio page="experience" studioOpen={studioOpen()} offersOpen={sessionOffersOpen()} />
}
