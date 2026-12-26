import { getAllGuides } from '@/lib/guides'
import { createMetadata } from '@/lib/seo'
import JsonLd from '@/components/seo/JsonLd'
import GuidesPageClient from './GuidesPageClient'
import LearnHubSection from '@/components/learn/LearnHubSection'
import { MODEL_MAKER_PORTALS } from '@/lib/learn/related-portals'

export const metadata = createMetadata({
  title: 'AI guides for creators and founders',
  description:
    'Try an AI support exercise, plan a product video or compare two voice takes. Each guide gives you a concrete task and a way to check the result.',
  keywords: [
    'ai guides for creators',
    'image generation guide',
    'ai music production',
    'founder ai stack',
    'content systems',
    'ai writing system',
    'enterprise ai patterns',
    'creator economy 2026',
  ],
  path: '/guides',
})

export default function GuidesPage() {
  const guides = getAllGuides().map(({ slug, title, description, readingTime, image }) => ({ slug, title, description, readingTime, image }))

  const guideListSchema = {
    name: 'FrankX Creator Guides',
    description:
      'Practical exercises in AI architecture, publishing, film and sound.',
    numberOfItems: guides.length,
    itemListElement: guides.map((guide, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: guide.title,
      url: `https://www.frankx.ai/guides/${guide.slug}`,
      ...(guide.description && { description: guide.description }),
    })),
  }

  return (
    <>
      <JsonLd type="ItemList" data={guideListSchema} />
      <main>
        <GuidesPageClient guides={guides} />
        <div className="bg-[#0a0a0b] pb-20">
          <LearnHubSection
            relatedPortals={[...MODEL_MAKER_PORTALS]}
            eyebrow="Go deeper"
            heading="Curated learning portals"
            blurb="Compare the examples with the documentation and demonstrations from each model provider."
          />
        </div>
      </main>
    </>
  )
}
