import type { BookConfig } from '@/app/books/types'
import type { HomepageFeaturedRelease } from '@/data/homepage-featured-release'

export type StudioTrack = HomepageFeaturedRelease

export type StudioBook = BookConfig

export type StudioPost = { slug: string; title: string; description?: string; readingTime?: string }

export type StudioFaq = { question: string; answer: string }
