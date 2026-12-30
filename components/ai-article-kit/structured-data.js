/**
 * Article, BreadcrumbList and FAQPage JSON-LD.
 *
 * Shapes follow this repo's lib/schema-builders.ts, with the site's own values
 * passed in rather than imported. Only describe what a reader can see on the page.
 */
import { cleanArticleUrl } from './core.js'

const CONTEXT = 'https://schema.org'

/**
 * @param {string} url
 * @param {string} base
 */
function absolute(url, base) {
  return cleanArticleUrl(new URL(url, base).href)
}

/**
 * @param {{
 *   title: string,
 *   description: string,
 *   url: string,
 *   datePublished: string,
 *   dateModified?: string,
 *   author: { name: string, url?: string, type?: 'Person' | 'Organization' },
 *   publisher: { name: string, url?: string, logo?: string },
 *   image?: string,
 *   keywords?: string[],
 * }} data
 */
export function buildArticle(data) {
  const url = cleanArticleUrl(data.url)
  return {
    '@context': CONTEXT,
    '@type': 'Article',
    headline: data.title,
    description: data.description,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    datePublished: data.datePublished,
    dateModified: data.dateModified || data.datePublished,
    author: {
      '@type': data.author.type ?? 'Person',
      name: data.author.name,
      ...(data.author.url && { url: absolute(data.author.url, url) }),
    },
    publisher: {
      '@type': 'Organization',
      name: data.publisher.name,
      ...(data.publisher.url && { url: absolute(data.publisher.url, url) }),
      ...(data.publisher.logo && {
        logo: { '@type': 'ImageObject', url: absolute(data.publisher.logo, url) },
      }),
    },
    ...(data.image && { image: [absolute(data.image, url)] }),
    ...(data.keywords?.length && { keywords: data.keywords.join(', ') }),
  }
}

/**
 * @param {{ name: string, url: string }[]} items Ordered from the home page to the current page.
 * @param {string} siteUrl Base for relative item URLs.
 */
export function buildBreadcrumbList(items, siteUrl) {
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absolute(item.url, siteUrl),
    })),
  }
}

/**
 * Returns null for an empty list so a page never ships an empty FAQPage.
 * @param {{ question: string, answer: string }[]} faqs Must also be visible on the page.
 */
export function buildFaqPage(faqs) {
  if (faqs.length === 0) return null
  return {
    '@context': CONTEXT,
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  }
}

/**
 * JSON safe to place inside a script tag: a title containing "</script>" cannot
 * end the tag early.
 * @param {unknown} data
 */
export function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
