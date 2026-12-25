/**
 * JSON-LD (AR-READ-08) built from the same manifest as the visible page.
 *
 * Spec caveat this respects: most agents read page text, not <script> blocks.
 * JSON-LD is therefore the machine copy, never the only copy — `answerBlock()`
 * renders the same facts as visible HTML, and the two must agree.
 */

const ORG = '#organization'
const SITE = '#website'
const PRODUCT = '#product'

function clean(obj) {
  if (Array.isArray(obj)) return obj.map(clean).filter((v) => v !== undefined)
  if (obj && typeof obj === 'object') {
    const out = {}
    for (const [k, v] of Object.entries(obj)) {
      const c = clean(v)
      if (c !== undefined && c !== null && !(Array.isArray(c) && c.length === 0) && c !== '') out[k] = c
    }
    return Object.keys(out).length ? out : undefined
  }
  return obj
}

export function organizationNode(m) {
  const e = m.entity || {}
  return {
    '@type': 'Organization',
    '@id': `${m.canonical}/${ORG}`,
    name: e.legalName || m.brand || m.name,
    alternateName: m.name,
    url: m.canonical,
    description: m.oneLiner,
    founder: e.founder ? { '@type': 'Person', name: e.founder } : undefined,
    address: e.location ? { '@type': 'PostalAddress', addressLocality: e.location } : undefined,
    email: e.email,
    sameAs: e.sameAs,
  }
}

export function websiteNode(m) {
  return {
    '@type': 'WebSite',
    '@id': `${m.canonical}/${SITE}`,
    url: m.canonical,
    name: m.name,
    description: m.oneLiner,
    inLanguage: 'en',
    publisher: { '@id': `${m.canonical}/${ORG}` },
  }
}

// A live site can have a mix of free reading, reservations and sales.
// Only emit Offer nodes for individually verified, fixed, one-time prices.
function verifiedAvailability(m, plan) {
  if (m.status !== 'live' || plan.from || plan.period !== 'once') return undefined
  if (!['InStock', 'PreOrder', 'OutOfStock', 'Discontinued'].includes(plan.availability)) return undefined
  return 'https://schema.org/' + plan.availability
}

export function productNode(m) {
  const p = m.pricing || {}
  const isSellable = p.model === 'paid' || p.model === 'freemium'
  const isApp = Boolean(m.category && /software|app|platform|saas|tool/i.test(m.category))
  const offers = []
  if (Array.isArray(p.plans)) {
    for (const plan of p.plans) {
      const avail = verifiedAvailability(m, plan)
      if (plan.price == null || !avail) continue
      offers.push({
        '@type': 'Offer',
        name: plan.name,
        price: plan.price,
        priceCurrency: plan.currency || p.currency || 'EUR',
        availability: avail,
        url: m.surfaces?.pricing ? abs(m, m.surfaces.pricing) : m.canonical,
        description: plan.limits || plan.includes?.join('; '),
      })
    }
  }

  return {
    '@type': isApp ? 'SoftwareApplication' : 'Product',
    '@id': `${m.canonical}/${PRODUCT}`,
    name: m.name,
    description: m.answer.what,
    applicationCategory: m.category,
    operatingSystem: isApp ? 'Web' : undefined,
    audience: { '@type': 'Audience', audienceType: m.answer.who },
    brand: { '@id': `${m.canonical}/${ORG}` },
    offers: isSellable && offers.length ? offers : undefined,
  }
}

export function faqNode(m) {
  if (!m.faq?.length) return undefined
  return {
    '@type': 'FAQPage',
    '@id': `${m.canonical}/#faq`,
    mainEntity: m.faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
}

export function jsonLdGraph(m) {
  const graph = [organizationNode(m), websiteNode(m), productNode(m), faqNode(m)]
  return { '@context': 'https://schema.org', '@graph': clean(graph) }
}

/** Ready-to-inject script tag. */
export function jsonLdScript(m) {
  return `<script type="application/ld+json">${JSON.stringify(jsonLdGraph(m))}</script>`
}

function abs(m, p) {
  return /^https?:/.test(p) ? p : `${m.canonical}${p.startsWith('/') ? '' : '/'}${p}`
}
