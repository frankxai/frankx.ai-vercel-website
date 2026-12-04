import fs from 'fs'
import path from 'path'

import curationData from '@/data/gallery-curation.json'
import JsonLd from '@/components/seo/JsonLd'
import { absoluteUrl, galleryCollections, getGalleryItems } from '@/lib/gallery/catalog'

import GalleryClient, { type GalleryArtwork } from './GalleryClient'

export default function GalleryPage() {
  const items = getGalleryItems()

  const artworks: GalleryArtwork[] = items.map((item) => ({
    id: `${item.collection}-${item.slug}`,
    href: item.href,
    src: item.src,
    title: item.title,
    prompt: item.prompt ?? '',
    model: item.model,
    style: item.style ?? '',
    category: item.category,
    tags: item.tags,
    featured: item.featured,
    score: item.score ?? 0,
    createdAt: item.createdAt,
  }))

  // The curated hero file can go missing; fall back to the highest-scored image so
  // the first viewport never shows a broken image.
  const curated = curationData.heroFeature
  const heroExists = fs.existsSync(path.join(process.cwd(), 'public', curated.src))
  const best = [...items].sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0]
  const hero = heroExists || !best
    ? curated
    : { src: best.src, title: best.title, score: best.score ?? curated.score, curatorNote: curated.curatorNote }

  const collectionCounts = items.reduce<Record<string, number>>((acc, item) => {
    acc[item.collection] = (acc[item.collection] ?? 0) + 1
    return acc
  }, {})

  const schema = {
    name: 'FrankX visual gallery',
    url: absoluteUrl('/gallery'),
    description: 'Every image in the FrankX gallery, each with its own page, prompt and model.',
    hasPart: Object.values(galleryCollections).map((c) => ({
      '@type': 'CollectionPage',
      name: c.title,
      url: absoluteUrl(c.href),
    })),
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: absoluteUrl(item.href),
        item: {
          '@type': 'ImageObject',
          name: item.title,
          contentUrl: absoluteUrl(item.src),
          url: absoluteUrl(item.href),
        },
      })),
    },
  }

  return (
    <>
      <JsonLd type="CollectionPage" data={schema} id="gallery-collection" />
      <GalleryClient artworks={artworks} hero={hero} collectionCounts={collectionCounts} />
    </>
  )
}
