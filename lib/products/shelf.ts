export interface ShelfRecord {
  id: string
  slug: string
  name: string
  headline: string
  brand?: string
  offer?: { ctaPrimary?: string; ctaPrimaryHref?: string }
  pricing?: { tiers?: { ctaHref?: string }[] }
}

/** Records a visitor can use today. Everything else stays off the InStock schema. */
const LIVE_PUBLIC_SLUGS = new Set([
  'soulbook',
  'vibe-os',
  'love-and-poetry',
  'spartan-mindset',
  'self-development',
  'imagination',
  'manifestation',
  'golden-age',
  'reality-architect-os',
])

/** Applications with a working form. A record that only says "apply" is still planned. */
const OPEN_APPLICATION_SLUGS = new Set(['founders-circle'])

/** This record's page redirects to /acos, which already leads the shelf. */
const REDIRECTED_SLUG = 'agentic-creator-os'

function isWaitlist(product: ShelfRecord) {
  const tiers = product.pricing?.tiers ?? []
  const allTiersWaitlist =
    tiers.length > 0 && tiers.every((tier) => tier.ctaHref?.startsWith('/waitlist'))
  return (
    allTiersWaitlist ||
    /waitlist|launch list/i.test(product.offer?.ctaPrimary ?? '') ||
    Boolean(product.offer?.ctaPrimaryHref?.startsWith('/waitlist'))
  )
}

/** Splits the catalog into what works today, what takes applications and what is planned. */
export function sortShelf(records: ShelfRecord[]) {
  // The Arcanea record belongs to its own site.
  const catalog = records.filter(
    (product) => product.brand !== 'arcanea' && product.slug !== REDIRECTED_SLUG
  )
  const available = catalog.filter(
    (product) => LIVE_PUBLIC_SLUGS.has(product.slug) && !isWaitlist(product)
  )
  const applications = catalog.filter((product) => OPEN_APPLICATION_SLUGS.has(product.slug))
  const planned = catalog.filter(
    (product) => !available.includes(product) && !applications.includes(product)
  )
  return { available, applications, planned }
}
