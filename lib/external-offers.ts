/**
 * Offers sold through a hosted checkout outside this site (Polar today).
 *
 * Every entry ships closed. A closed offer renders nothing, so merging this
 * file changes no live page. Opening one is a status edit in a reviewed PR,
 * the same rule `lib/checkout-gate.ts` applies to Stripe. Each href points at
 * a checkout link that already exists on the merchant side; nothing here
 * creates a product or a price.
 */

import { NOT_FOR_SALE } from './checkout-products.ts'
import { PURCHASABLE_STATUS_PREFIX } from './checkout-gate.ts'

export type ExternalOffer = {
  name: string
  rail: 'polar'
  href: string
  priceDisplay: string
  /** One sentence on what the buyer receives. Facts only. */
  summary: string
  status: string
}

export const EXTERNAL_OFFERS: Record<string, ExternalOffer> = {
  'agentic-architecture-field-guide-founding': {
    name: 'Agentic Architecture Field Guide, founding edition',
    rail: 'polar',
    href: 'https://buy.polar.sh/polar_cl_QoRzEFccSm9AcExZLcC7UPoSWPgkLmrD6truf0N7xnR',
    priceDisplay: '€79',
    summary:
      'The paid edition of the field guide: the playbook chapters with their worked decision records and the runnable reference kit. The free guide above stays free.',
    status: NOT_FOR_SALE,
  },
}

const ALLOWED_HOSTS = new Set(['buy.polar.sh'])

/** Returns the offer only when it is open for sale and its link is a known checkout host. */
export function openExternalOffer(slug: string): ExternalOffer | null {
  const offer = EXTERNAL_OFFERS[slug]
  if (!offer) return null
  if (!offer.status.trim().toLowerCase().startsWith(PURCHASABLE_STATUS_PREFIX)) return null
  let url: URL
  try {
    url = new URL(offer.href)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' || !ALLOWED_HOSTS.has(url.hostname)) return null
  return offer
}
