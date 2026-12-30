import type { Metadata } from 'next'

import { createMetadata } from '@/lib/seo'

import { pageById, type PageId } from './routes'

/** Page metadata, or a bare one while the page is closed: Next.js puts metadata in a 404 response too. */
export function studioMetadata(id: PageId, open: boolean, image?: string): Metadata {
  if (!open) return { title: 'Page not found', description: null, robots: { index: false } }
  const page = pageById(id)
  return createMetadata({ title: page.title, description: page.description, path: page.canonical, ...(image && { image }) })
}
