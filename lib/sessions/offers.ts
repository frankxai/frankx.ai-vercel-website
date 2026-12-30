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
 * What Frank has approved, and where he said it. Opening the sessions is a reviewed edit of this
 * record, never only an environment change (the rule in lib/checkout-gate.ts). Record only what he
 * said: a yes to the prices is not a yes to the promises or the photo.
 */
export type Approval = { by: string; on: string; record: string }
export type SessionApprovals = Record<'prices' | 'promises' | 'photo', Approval | null>
export const SESSION_APPROVALS: SessionApprovals = {
  prices: { by: 'Frank Riemer', on: '2026-12-29', record: 'Claude Code session for pull request 1575: "approve €300 and €200"' },
  /** Reply and pack within two working days, the weekly hours, the exercise I have run, and the one written reply afterwards. */
  promises: { by: 'Frank Riemer', on: '2026-12-30', record: 'Claude Code session for pull request 1575: "confirm the promises and photo"' },
  /** Permission to publish the 2025 workshop photo. */
  photo: { by: 'Frank Riemer', on: '2026-12-30', record: 'Claude Code session for pull request 1575: "confirm the promises and photo"' },
}

/**
 * Production needs every approval above and SESSION_OFFERS_OPEN=true. Previews and local
 * builds are open so the pages can be reviewed.
 */
export function sessionOffersOpen(
  env: Record<string, string | undefined> = process.env,
  approvals: SessionApprovals = SESSION_APPROVALS,
): boolean {
  const production = env.VERCEL_ENV ? env.VERCEL_ENV === 'production' : env.NODE_ENV === 'production'
  if (!production) return true
  return env.SESSION_OFFERS_OPEN === 'true' && Object.values(approvals).every((a) => Boolean(a?.by && a.on && a.record))
}
