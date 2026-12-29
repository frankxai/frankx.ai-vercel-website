import '@/components/resource-studio/studio.css'

import { notFound } from 'next/navigation'

import { FrankxStudio } from '@/components/resource-studio/FrankxStudio'
import { studioOpen } from '@/lib/resource-studio/release'
import { pageById } from '@/lib/resource-studio/routes'
import { createMetadata } from '@/lib/seo'
import { sessionOffersOpen } from '@/lib/sessions/offers'

const page = pageById('where-to-run')

export const metadata = createMetadata({
  title: page.title,
  description: page.description,
  path: page.canonical,
  image: '/images/resource-studio/where-to-run-social.png',
})

export default function WhereToRunPage() {
  if (!studioOpen()) notFound()
  return <FrankxStudio page="where-to-run" studioOpen={studioOpen()} offersOpen={sessionOffersOpen()} />
}
