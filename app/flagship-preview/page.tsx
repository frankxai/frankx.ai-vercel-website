import FlagshipPreviewClient from '@/components/flagship/FlagshipPreviewClient'
import { homepageFeaturedRelease } from '@/data/homepage-featured-release'
import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  title: 'Flagship Living Intelligence Preview',
  description:
    'Unlisted founder preview of the Concept A Living Intelligence direction for FrankX.ai: Founder, AI Architect, Musician.',
  path: '/flagship-preview',
  noindex: true,
})

export default function FlagshipPreviewPage() {
  return <FlagshipPreviewClient featuredRelease={homepageFeaturedRelease} />
}
