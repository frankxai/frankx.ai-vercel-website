/**
 * Grounding for the FrankX advisor: what it may cite and what it may offer.
 *
 * Pure functions over data passed in, so `node --test` can exercise them
 * without the Next.js module graph. Every answer the advisor gives about a
 * page or a product comes from these functions, never from the model's memory.
 */

export type RouteEntry = {
  href: string
  title: string
  description?: string
  type?: string
  tags?: string[]
}

export type ProductEntry = {
  id: string
  slug: string
  name: string
  badge?: string
  category?: string
  summary?: string
}

export type CheckoutEntry = { status: string }

export type Availability = 'free' | 'enquire' | 'not-for-sale'

export type Offer = {
  id: string
  name: string
  href: string
  category: string
  summary: string
  availability: Availability
}

export type PageHit = {
  href: string
  title: string
  description: string
}

/**
 * Personal, family and internal surfaces. They exist in the route index for
 * sitemap reasons; the advisor must never surface them.
 */
export const EXCLUDED_PREFIXES = [
  '/admin',
  '/account',
  '/alea',
  '/api',
  '/checkout',
  '/dashboard',
  '/design-lab',
  '/familie',
  '/family',
  '/friends',
  '/lebensbaum',
  '/opa-und-oma',
  '/ops',
  '/papa',
  '/prototype',
  '/valentines-day',
] as const

export function isPublicRoute(href: string): boolean {
  return !EXCLUDED_PREFIXES.some((p) => href === p || href.startsWith(`${p}/`))
}

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 2)
}

export function searchRoutes(routes: RouteEntry[], query: string, limit = 5): PageHit[] {
  const terms = Array.from(new Set(tokens(query)))
  if (terms.length === 0) return []

  const scored: Array<{ hit: PageHit; score: number }> = []
  for (const r of routes) {
    if (!isPublicRoute(r.href)) continue
    const title = r.title.toLowerCase()
    const body = `${r.description ?? ''} ${(r.tags ?? []).join(' ')} ${r.href}`.toLowerCase()
    let score = 0
    for (const t of terms) {
      if (title.includes(t)) score += 3
      if (body.includes(t)) score += 1
    }
    if (score === 0) continue
    // Guides and products answer questions; a bare section index rarely does.
    if (r.type === 'guide' || r.type === 'product' || r.type === 'workshop') score += 1
    scored.push({
      hit: { href: r.href, title: r.title, description: r.description ?? '' },
      score,
    })
  }

  return scored
    .sort((a, b) => b.score - a.score || a.hit.href.length - b.hit.href.length)
    .slice(0, Math.max(1, Math.min(limit, 8)))
    .map((s) => s.hit)
}

/**
 * Availability comes from the checkout registry first: a product checkout
 * refuses is never offered as something to buy, whatever its marketing badge
 * says.
 */
export function availabilityOf(
  product: ProductEntry,
  checkout: Record<string, CheckoutEntry>,
  notForSale: string,
): Availability {
  const sale = checkout[product.id]
  if (sale && sale.status === notForSale) return 'not-for-sale'
  const badge = (product.badge ?? '').toLowerCase()
  if (badge.includes('free') || badge.includes('open source')) return 'free'
  if (sale) return 'not-for-sale'
  return 'enquire'
}

export function listOffers(
  products: ProductEntry[],
  checkout: Record<string, CheckoutEntry>,
  notForSale: string,
  need?: string,
): Offer[] {
  const offers = products.map((p) => ({
    id: p.id,
    name: p.name,
    href: `/products/${p.slug}`,
    category: p.category ?? '',
    summary: p.summary ?? '',
    availability: availabilityOf(p, checkout, notForSale),
  }))
  const terms = need ? tokens(need) : []
  if (terms.length === 0) return offers.slice(0, 12)

  return offers
    .map((o) => {
      const hay = `${o.name} ${o.category} ${o.summary}`.toLowerCase()
      return { o, score: terms.filter((t) => hay.includes(t)).length }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((x) => x.o)
}

/** USD per token, from the AI Gateway catalog for the configured model. */
export type ModelPricing = { input: number; output: number }

export function costUsd(
  usage: { inputTokens?: number; outputTokens?: number },
  pricing: ModelPricing,
): number {
  const cost = (usage.inputTokens ?? 0) * pricing.input + (usage.outputTokens ?? 0) * pricing.output
  return Math.round(cost * 1e6) / 1e6
}
