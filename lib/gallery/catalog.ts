import heroData from '@/data/blog-heroes.json'
import dimensions from '@/data/gallery-image-dimensions.json'
import { getAllBlogPosts } from '@/lib/blog'
import { contentLicense, siteConfig } from '@/lib/seo'

import { instrumentArtworks } from './instruments'
import { originalArtworks } from './originals'

/**
 * One catalogue for every image the gallery publishes. Each item gets its own
 * indexable page at /gallery/<collection>/<slug>, an ImageObject record, a
 * sitemap entry and an llms.txt line. Sources stay where they were:
 * lib/gallery/instruments.ts, lib/gallery/originals.ts and data/blog-heroes.json.
 *
 * Image sizes come from data/gallery-image-dimensions.json. When a new image is
 * added, add its [width, height] there; an item without a size is skipped so a
 * page never ships with a wrong aspect ratio.
 */

export type GalleryCollectionId = 'horizons' | 'builders' | 'instruments' | 'heroes'

export type GalleryCollection = {
  id: GalleryCollectionId
  title: string
  description: string
  href: string
}

export type GalleryItem = {
  slug: string
  collection: GalleryCollectionId
  href: string
  src: string
  width: number
  height: number
  title: string
  alt: string
  description: string
  prompt: string | null
  model: string
  style: string | null
  category: string
  tags: string[]
  featured: boolean
  score: number | null
  createdAt: string
  relatedPost: { href: string; title: string } | null
}

export const galleryCollections: Record<GalleryCollectionId, GalleryCollection> = {
  horizons: {
    id: 'horizons',
    title: 'Horizons',
    description:
      'Six places at first light: a lava coast studio, a canal houseboat, a cliff terrace, a stone village workshop, a coast road and a mountain observatory.',
    href: '/gallery/horizons',
  },
  builders: {
    id: 'builders',
    title: 'The builders',
    description:
      'Six people at work: an architect, a composer, a gamer, a carpenter, a creator and a navigator, each shown with the prompt that made them.',
    href: '/gallery/builders',
  },
  instruments: {
    id: 'instruments',
    title: 'Bio-tech instruments',
    description:
      'Six concept instruments built from glass, titanium, mycelium and fiber optics, each shown with its prompt.',
    href: '/gallery/instruments',
  },
  heroes: {
    id: 'heroes',
    title: 'Blog hero laboratory',
    description:
      'Hero images made for frankx.ai articles, each published with its prompt, model and style.',
    href: '/gallery/heroes',
  },
}

const MODEL_LABELS: Record<string, string> = {
  flash: 'Gemini 2.5 Flash Image',
  pro: 'Gemini 3 Pro Image',
  'nano-banana': 'Gemini 3 Pro Image',
  'gpt-image-2.6': 'GPT Image 2.6',
}

const STYLE_LABELS: Record<string, string> = {
  'dark-premium-glass': 'Dark glass',
  'davinci-codex': 'Da Vinci codex',
  'davinci-dark': 'Da Vinci dark',
  'light-workshop': 'Light workshop',
  'cyberpunk-neon': 'Cyberpunk neon',
  'holographic-command': 'Holographic command',
  'cinematic-studio': 'Cinematic studio',
}

const sizes = dimensions as Record<string, number[]>

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function describe(prompt: string | null, fallback: string): string {
  if (!prompt) return fallback
  const clean = prompt.replace(/\s+/g, ' ').trim()
  if (clean.length <= 155) return clean
  const cut = clean.slice(0, 155)
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`
}

type HeroRow = {
  id: string
  title: string
  blog: string | null
  image: string
  proImage?: string
  date: string | null
  category: string | null
  score: number | null
  proScore?: number
  style: string | null
  prompt: string | null
  model: string | null
  proModel?: string
}

let cached: GalleryItem[] | null = null

export function getGalleryItems(): GalleryItem[] {
  if (cached) return cached

  const instruments: GalleryItem[] = instrumentArtworks.flatMap((art) => {
    const size = sizes[art.src]
    if (!size) return []
    const slug = slugify(art.title)
    return [
      {
        slug,
        collection: 'instruments' as const,
        href: `/gallery/instruments/${slug}`,
        src: art.src,
        width: size[0],
        height: size[1],
        title: art.title,
        alt: `${art.title}, a bio-tech instrument concept image`,
        description: describe(art.prompt, galleryCollections.instruments.description),
        prompt: art.prompt,
        model: MODEL_LABELS[art.model ?? ''] ?? 'Image model',
        style: null,
        category: art.category ?? 'Instruments',
        tags: art.tags ?? [],
        featured: Boolean(art.featured),
        score: null,
        createdAt: art.createdAt ?? '2026-02-13',
        relatedPost: null,
      },
    ]
  })

  const originals: GalleryItem[] = originalArtworks.flatMap((art) => {
    const size = sizes[art.src]
    if (!size) return []
    const collection = galleryCollections[art.collection]
    return [
      {
        slug: art.slug,
        collection: art.collection,
        href: `${collection.href}/${art.slug}`,
        src: art.src,
        width: size[0],
        height: size[1],
        title: art.title,
        alt: art.alt,
        description: describe(art.prompt, collection.description),
        prompt: art.prompt,
        model: MODEL_LABELS[art.model] ?? 'Image model',
        style: null,
        category: art.category,
        tags: art.tags,
        featured: art.featured,
        score: null,
        createdAt: art.createdAt,
        relatedPost: null,
      },
    ]
  })

  const published = new Map(getAllBlogPosts().map((post) => [post.slug, post.title]))
  const fallbackDate = heroData.meta.generatedAt.slice(0, 10)

  const heroes: GalleryItem[] = (heroData.heroes as HeroRow[]).flatMap((hero) => {
    const usePro = Boolean(hero.proImage && sizes[hero.proImage])
    const src = usePro ? (hero.proImage as string) : hero.image
    const size = sizes[src]
    if (!size) return []
    const slug = slugify(hero.id)
    const postSlug = hero.blog?.replace(/^\/blog\//, '') ?? null
    const postTitle = postSlug ? published.get(postSlug) : undefined
    const styleLabel = hero.style ? STYLE_LABELS[hero.style] ?? null : null
    const modelKey = usePro ? hero.proModel ?? 'pro' : hero.model ?? ''
    const score = usePro ? hero.proScore ?? hero.score : hero.score
    return [
      {
        slug,
        collection: 'heroes' as const,
        href: `/gallery/heroes/${slug}`,
        src,
        width: size[0],
        height: size[1],
        title: hero.title,
        alt: `Hero image for ${hero.title}${styleLabel ? `, ${styleLabel} style` : ''}`,
        description: describe(
          hero.prompt,
          `Hero image made for the frankx.ai article ${hero.title}.`,
        ),
        prompt: hero.prompt,
        model: MODEL_LABELS[modelKey] ?? 'Image model',
        style: styleLabel,
        category: hero.category ?? 'Editorial',
        tags: [hero.category, styleLabel].filter((t): t is string => Boolean(t)),
        featured: (score ?? 0) >= 9,
        score: score ?? null,
        createdAt: hero.date ?? fallbackDate,
        relatedPost: postSlug && postTitle ? { href: `/blog/${postSlug}`, title: postTitle } : null,
      },
    ]
  })

  cached = [...originals, ...instruments, ...heroes]
  return cached
}

export function getCollectionItems(collection: GalleryCollectionId): GalleryItem[] {
  return getGalleryItems().filter((item) => item.collection === collection)
}

/** Collections that have at least one published image, so an empty one is never linked or indexed. */
export function getActiveCollections(): GalleryCollection[] {
  const live = new Set(getGalleryItems().map((item) => item.collection))
  return Object.values(galleryCollections).filter((c) => live.has(c.id))
}

export function getGalleryItem(collection: GalleryCollectionId, slug: string): GalleryItem | undefined {
  return getCollectionItems(collection).find((item) => item.slug === slug)
}

export function absoluteUrl(path: string): string {
  return new URL(path, siteConfig.url).toString()
}

/** schema.org ImageObject with the licence fields Google reads for image results. */
export function imageObjectSchema(item: GalleryItem) {
  return {
    '@type': 'ImageObject',
    '@id': `${absoluteUrl(item.href)}#image`,
    name: item.title,
    description: item.description,
    contentUrl: absoluteUrl(item.src),
    url: absoluteUrl(item.href),
    width: item.width,
    height: item.height,
    encodingFormat: item.src.endsWith('.png') ? 'image/png' : 'image/jpeg',
    uploadDate: item.createdAt,
    creator: { '@type': 'Person', name: contentLicense.holder, url: absoluteUrl('/about') },
    creditText: `${contentLicense.holder} / FrankX`,
    copyrightNotice: contentLicense.notice,
    license: contentLicense.url,
    acquireLicensePage: contentLicense.url,
    keywords: item.tags.join(', '),
    isPartOf: { '@type': 'CollectionPage', url: absoluteUrl(galleryCollections[item.collection].href) },
  }
}

/** Page metadata for one image page; the social card is the image itself at its real size. */
export function galleryItemMetadata(item: GalleryItem) {
  return {
    title: `${item.title} | ${galleryCollections[item.collection].title}`,
    description: item.description,
    path: item.href,
    image: item.src,
    imageWidth: item.width,
    imageHeight: item.height,
    imageAlt: item.alt,
  }
}
