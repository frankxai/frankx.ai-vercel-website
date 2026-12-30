import '@/components/resource-studio/studio.css'
import '@/components/twenty-cases/twenty-cases.css'

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { FrankxStudio } from '@/components/resource-studio/FrankxStudio'
import { TwentyCases } from '@/components/twenty-cases/TwentyCases'
import { studioOpen } from '@/lib/resource-studio/release'
import { createMetadata } from '@/lib/seo'
import { sessionOffersOpen } from '@/lib/sessions/offers'

const PATH = '/resources/twenty-cases'

// A closed page must not carry its title and description into the 404 response.
export function generateMetadata(): Metadata {
  if (!studioOpen()) return { title: 'Page not found', description: null, robots: { index: false } }
  return createMetadata({
    title: '20-case test: the score an AI tool needs before you pay',
    description: 'Enter what the work costs today and see how many of 20 results must be usable. Test 20 real cases and take away the verdict and contract terms. Free, no email.',
    path: PATH,
    keywords: ['ai acceptance test', 'test ai tool before buying', 'ai pilot evaluation', 'ai vendor evaluation'],
  })
}

export default function TwentyCasesPage() {
  if (!studioOpen()) notFound()
  const open = sessionOffersOpen()
  return (
    <FrankxStudio page={{ href: PATH }} studioOpen={studioOpen()} offersOpen={open}>
      <TwentyCases offersOpen={open} />
    </FrankxStudio>
  )
}
