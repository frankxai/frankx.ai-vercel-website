import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import GalleryImagePage from '@/components/gallery/GalleryImagePage'
import { galleryItemMetadata, getCollectionItems, getGalleryItem } from '@/lib/gallery/catalog'
import { createMetadata } from '@/lib/seo'

export const dynamicParams = false

export function generateStaticParams() {
  return getCollectionItems('instruments').map((item) => ({ slug: item.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const item = getGalleryItem('instruments', slug)
  if (!item) return {}
  const meta = galleryItemMetadata(item)
  const base = createMetadata(meta)
  const images = [{ url: meta.image, width: meta.imageWidth, height: meta.imageHeight, alt: meta.imageAlt }]
  return {
    ...base,
    openGraph: { ...base.openGraph, images },
    twitter: { ...base.twitter, images: [meta.image] },
  }
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const item = getGalleryItem('instruments', slug)
  if (!item) notFound()
  return <GalleryImagePage item={item} />
}
