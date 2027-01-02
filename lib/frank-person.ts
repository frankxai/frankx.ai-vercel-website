import { socialLinks } from './social-links.ts'

const FRANK_AUTHOR_ALIASES = new Set([
  'frank',
  'frankx',
  'frank riemer',
  'frank x riemer',
  'frank x. riemer',
])

// Page URLs describe different reader jobs; they all describe the same person.
export function frankPersonId(siteUrl: string) {
  return `${siteUrl}/#frank-riemer`
}

export function isFrankAuthorName(name: string | undefined | null) {
  if (!name) return true
  return FRANK_AUTHOR_ALIASES.has(name.trim().toLowerCase())
}

export function canonicalAuthorName(name: string | undefined | null) {
  return isFrankAuthorName(name) ? 'Frank Riemer' : String(name)
}

/** Article/BlogPosting author: one Person, referenced by the sitewide @id. */
export function articleAuthorJsonLd(siteUrl: string) {
  return {
    '@type': 'Person',
    '@id': frankPersonId(siteUrl),
    name: 'Frank Riemer',
    url: `${siteUrl}/frank-riemer`,
  }
}

export function buildFrankPerson(siteUrl: string) {
  return {
    '@type': 'Person',
    '@id': `${siteUrl}/#frank-riemer`,
    name: 'Frank Riemer',
    alternateName: 'FrankX',
    jobTitle: 'AI Architect',
    url: `${siteUrl}/frank-riemer`,
    image: `${siteUrl}/images/portraits/frank-presenting-oracle-2025.jpg`,
    sameAs: [
      socialLinks.linkedin,
      socialLinks.github,
      socialLinks.x,
      socialLinks.youtube,
      socialLinks.instagram,
      socialLinks.suno,
    ],
    homeLocation: { '@type': 'Place', name: 'Amsterdam, Netherlands' },
    knowsAbout: ['AI architecture', 'Agentic workflows', 'AI music creation'],
  }
}
