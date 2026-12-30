import '@/components/decide/decide.css'

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Decide } from '@/components/decide/Decide'
import { Under } from '@/components/decide/Under'
import JsonLd from '@/components/seo/JsonLd'
import { openOffers } from '@/lib/decide/offers'
import { studioOpen } from '@/lib/resource-studio/release'
import { createMetadata, siteConfig } from '@/lib/seo'

const PATH = '/decide'
const TITLE = 'What is this AI worth? Five questions, one straight answer'
const DESCRIPTION = 'Find out if an AI tool will pay for itself before you buy it: the score it needs, the most you should pay and what to ask the supplier. Free, no email.'

export function generateMetadata(): Metadata {
  if (!studioOpen()) return { title: 'Page not found', description: null, robots: { index: false } }
  return createMetadata({ title: TITLE, description: DESCRIPTION, path: PATH, image: '/images/flagship-preview/brass-wireframe-studio.png' })
}

export default function DecidePage() {
  if (!studioOpen()) notFound()
  return (
    <>
      <JsonLd
        type="WebApplication"
        data={{
          name: 'AI decision brief',
          url: `${siteConfig.url}${PATH}`,
          description: DESCRIPTION,
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Any browser',
          offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' },
        }}
      />
      <Decide open={openOffers()}>
        <Under />
      </Decide>
    </>
  )
}
