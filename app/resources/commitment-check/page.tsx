import '@/components/resource-studio/studio.css'

import { notFound } from 'next/navigation'

import { FrankxStudio } from '@/components/resource-studio/FrankxStudio'
import { studioOpen } from '@/lib/resource-studio/release'
import { pageById } from '@/lib/resource-studio/routes'
import { createMetadata } from '@/lib/seo'
import { sessionOffersOpen } from '@/lib/sessions/offers'

const page = pageById('commitment-check')

export const metadata = createMetadata({
  title: page.title,
  description: page.description,
  path: page.canonical,
  image: '/images/resource-studio/commitment-check-social.png',
})

export default function CommitmentCheckPage() {
  if (!studioOpen()) notFound()
  return <FrankxStudio page="commitment-check" studioOpen={studioOpen()} offersOpen={sessionOffersOpen()} />
}
