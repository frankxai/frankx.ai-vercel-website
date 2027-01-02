import type { Metadata } from 'next'

import { stripBrandTitleSuffix } from './brand-title-suffix'
import { socialHandles } from './social-links'

export { stripBrandTitleSuffix }

// Vercel serves `www` as the primary production host and redirects the apex.
// Canonicals and structured data should point directly at the primary host.
const siteUrl = 'https://www.frankx.ai'

export const siteConfig = {
  name: 'FrankX — Public Agentic Workspace',
  shortName: 'FrankX',
  description:
    'Frank Riemer’s public agentic workspace for source-led research, book intelligence, AI architecture, partnership systems, guides, products, and field notes.',
  url: siteUrl,
  twitter: socialHandles.twitter,
  // Static fallback. /api/og dynamic route has empty-body issues in Next 16
  // + next/og — using a real file ensures social shares always have an image.
  ogImage: '/images/brand/frankx-public-workspace-og-1200x630.png',
  keywords: [
    'ai architect',
    'public agentic workspace',
    'human-led multi-agent systems',
    'book intelligence',
    'ai music creation',
    'suno ai',
    'ai architecture',
    'agentic workflows',
    'creator tools',
    'enterprise ai',
    'multi-agent systems',
  ],
}

/**
 * Licence for written content on frankx.ai, as stated in the repo LICENSE and
 * on /licensing: all rights reserved; reading is allowed, reuse needs written terms.
 * Used for the Article `license` / `copyrightHolder` fields and `<link rel="license">`.
 */
export const contentLicense = {
  url: `${siteUrl}/licensing`,
  holder: 'Frank Riemer',
  notice: 'All rights reserved. Reading on frankx.ai is permitted; reuse needs written permission.',
}

// Next replaces a parent's openGraph and twitter objects wholesale instead of merging them, so any route or layout
// that sets its own openGraph or twitter must carry its own images or the social card has none.
export const defaultOpenGraphImages = [
  { url: siteConfig.ogImage, width: 1200, height: 630, alt: siteConfig.name },
]
export const defaultTwitterImages = [siteConfig.ogImage]



type CreateMetadataOptions = {
  title: string
  description: string
  path?: string
  keywords?: string[]
  image?: string
  type?: 'website' | 'article'
  publishedTime?: string
  updatedTime?: string
  authors?: string[]
  /**
   * Override the auto-computed canonical URL (defaults to siteConfig.url + path).
   * Use when a post lives at a non-standard URL or syndicates from elsewhere.
   */
  canonical?: string
  /**
   * When true, emits robots: { index: false, follow: robotsFollow }
   * — used for draft pages, unlisted proposals, internal-only surfaces,
   * and archived blog posts that should keep passing internal link equity.
   */
  noindex?: boolean
  robotsFollow?: boolean
}

export function createMetadata({
  title,
  description,
  path = '/',
  keywords = siteConfig.keywords,
  image = siteConfig.ogImage,
  type = 'website',
  publishedTime,
  updatedTime,
  authors,
  canonical,
  noindex = false,
  robotsFollow = false,
}: CreateMetadataOptions): Metadata {
  const url = new URL(path, siteConfig.url).toString()
  const canonicalUrl = canonical ?? url
  const pageTitle = stripBrandTitleSuffix(title)
  const socialTitle = `${pageTitle} | ${siteConfig.shortName}`

  return {
    title: pageTitle,
    description,
    keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    ...(noindex
      ? {
          robots: {
            index: false,
            follow: robotsFollow,
            googleBot: { index: false, follow: robotsFollow },
          },
        }
      : {}),
    openGraph: {
      title: socialTitle,
      description,
      type,
      url: canonicalUrl,
      siteName: siteConfig.shortName,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: pageTitle,
        },
      ],
      ...(publishedTime ? { publishedTime } : {}),
      ...(updatedTime ? { modifiedTime: updatedTime } : {}),
      ...(authors ? { authors } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [image],
      creator: siteConfig.twitter,
    },
  }
}

/** Structured data for a product that is still on the waitlist. */
export function comingSoonProductStructuredData(
  name: string,
  description: string,
  image?: string,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description,
    ...(image ? { image } : {}),
    brand: {
      '@type': 'Brand',
      name: 'FrankX.ai',
    },
  }
}

export const robotsConfig: Metadata['robots'] = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    'max-image-preview': 'large',
    'max-video-preview': -1,
    'max-snippet': -1,
  },
}
