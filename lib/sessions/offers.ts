/**
 * The two paid 45-minute sessions. One record feeds the pages, the request
 * form, the acknowledgement email and the tests, so a price can only be wrong
 * in one place.
 *
 * There is no checkout here. A request reaches Frank, he confirms a time and
 * sends the invoice himself.
 */

export type SessionKey = 'mentorship' | 'strategy'

export interface SessionOffer {
  key: SessionKey
  path: '/mentorship' | '/advisory'
  name: string
  minutes: number
  /** What the client pays. Dutch consumer prices must include VAT. */
  priceEur: number
  priceNote: string
}

export const SESSION_OFFERS: Record<SessionKey, SessionOffer> = {
  mentorship: {
    key: 'mentorship',
    path: '/mentorship',
    name: 'Applied AI mentorship',
    minutes: 45,
    priceEur: 200,
    priceNote: 'including VAT',
  },
  strategy: {
    key: 'strategy',
    path: '/advisory',
    name: 'Private AI strategy session',
    minutes: 45,
    priceEur: 300,
    priceNote: 'including VAT',
  },
}

/** Frank answers within this many working days; the pack follows the session in the same window. */
export const REPLY_WORKING_DAYS = 2

export function isSessionKey(value: string): value is SessionKey {
  return Object.prototype.hasOwnProperty.call(SESSION_OFFERS, value)
}

export function formatSessionPrice(offer: SessionOffer): string {
  return `€${offer.priceEur} ${offer.priceNote}`
}

/**
 * Frank's approval of the prices, terms, headlines and photo. Opening the sessions is a reviewed
 * edit of this record, never only an environment change (the rule in lib/checkout-gate.ts).
 * Example: { by: 'Frank Riemer', on: '2027-01-08', record: 'link to where he said so' }
 */
export type SessionApproval = { by: string; on: string; record: string }
export const SESSION_APPROVAL: SessionApproval | null = null

/**
 * Production needs both the approval record and SESSION_OFFERS_OPEN=true. Previews and local
 * builds are open so the pages can be reviewed.
 */
export function sessionOffersOpen(
  env: Record<string, string | undefined> = process.env,
  approval: SessionApproval | null = SESSION_APPROVAL,
): boolean {
  const production = env.VERCEL_ENV ? env.VERCEL_ENV === 'production' : env.NODE_ENV === 'production'
  if (!production) return true
  return env.SESSION_OFFERS_OPEN === 'true' && Boolean(approval?.by && approval.on && approval.record)
}
