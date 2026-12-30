/**
 * The one paid session on /coaching. The page, its form, /pricing and the assistant indexes
 * read this record, so the price is written once.
 *
 * Frank approved €300 for 45 minutes and a written decision on 30 December 2026. There is no
 * checkout: a request reaches Frank, he agrees a time and sends the invoice or payment link.
 */
export const PRIVATE_SESSION = {
  name: 'Private AI strategy session',
  path: '/coaching',
  minutes: 45,
  priceEur: 300,
  price: '€300 including VAT',
  /** Frank replies within this window, and the written decision follows the session within it. */
  within: 'two working days',
  summary: 'Bring one AI decision. 45 minutes with Frank by video, then a written recommendation within two working days.',
} as const

/** Questions a visitor can start from. Choosing one fills the first line of the form. */
export const DECISIONS = [
  { ask: 'Do we pay for this build?', detail: 'You have a quote or a proposal, and nobody has worked out when it pays back.' },
  { ask: 'Do we build the agent or buy one?', detail: 'Your software vendor sells one, and your team wants to make its own.' },
  { ask: 'Which process gets an agent first?', detail: 'You have five candidates and time for one.' },
  { ask: 'What may the agent do without asking?', detail: 'It works in a demo. Now it needs access to email, orders or money.' },
  { ask: 'Do we fix the pilot or stop it?', detail: 'It has run for months, and nobody can say whether it helps.' },
] as const

/** An invented case at the length a client receives. The arithmetic is checked by a test. */
export const EXAMPLE = {
  requests: 120,
  minutesByHand: 25,
  usableShare: 0.6,
  minutesToCheck: 8,
  hourlyEur: 45,
  buildEur: 15000,
} as const

export function examplePayback(e: typeof EXAMPLE = EXAMPLE) {
  const saved = (e.requests * e.usableShare * e.minutesByHand) / 60
  const checking = (e.requests * e.minutesToCheck) / 60
  const hours = saved - checking
  const monthlyEur = hours * e.hourlyEur
  return { saved, checking, hours, monthlyEur, months: Math.round(e.buildEur / monthlyEur) }
}
