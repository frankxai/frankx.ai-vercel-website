/**
 * FrankX Advisory offers. One record for every host that shows them.
 *
 * Fail-closed: `checkout` stays null and a price stays `proposed` until Frank approves it. An
 * approval is a dated record in this file, reviewed like any other change. Nothing here takes money.
 */

export type OfferId = 'private-ai-strategy' | 'applied-ai-mentorship'
export type Approval = { by: string; on: string; record: string }

export type Price =
  | { state: 'on-request' }
  | { state: 'proposed'; amountEur: number }
  | { state: 'approved'; amountEur: number; approval: Approval }

export type Offer = {
  id: OfferId
  name: string
  promise: string
  format: string
  price: Price
  checkout: null | { url: string; approval: Approval }
  forWhom: string
  steps: ReadonlyArray<{ when: string; what: string }>
  notIncluded: string
  action: string
  subject: string
  prompts: readonly string[]
}

export const ADVISORY_NAME = 'FrankX Advisory'
export const CONTACT_EMAIL = 'frank@frankx.ai'

export const OFFERS: readonly Offer[] = [
  {
    // Terms carried over from closed PRs #1490 and #1492: 45 minutes, proposed fee €300.
    id: 'private-ai-strategy',
    name: 'Private AI Strategy',
    promise: 'Settle one AI decision with Frank, one to one.',
    format: '45 minutes, one to one, by video',
    price: { state: 'proposed', amountEur: 300 },
    checkout: null,
    forWhom: 'You own the decision and it is holding up the work: what to build first, where it may run, or whether AI belongs in it at all.',
    steps: [
      { when: 'Before', what: 'Send a few lines about the project and the decision. Leave out anything confidential. A file from either tool is a good start.' },
      { when: 'In the session', what: 'We work through the options and their costs, choose one, and design a first test you can run yourself.' },
      { when: 'After', what: 'You get my written recommendation and the test plan by email.' },
    ],
    notIncluded: 'Building it, ongoing support, and legal or investment advice.',
    action: 'Request a strategy session',
    subject: 'Private AI Strategy: 45-minute session',
    prompts: ['What I’m building (nothing confidential):', 'The decision I need to make:', 'Times that suit me, with time zone:'],
  },
  {
    // Shape taken from the live four-week Builder Sprint on /coaching. It has no published price.
    id: 'applied-ai-mentorship',
    name: 'Applied AI Mentorship',
    promise: 'Build one working AI system in four weeks, with Frank reviewing every step.',
    format: 'Four weeks, one session a week, one to one',
    price: { state: 'on-request' },
    checkout: null,
    forWhom: 'You build things yourself and have a real task to work on. You want your design and your tests questioned while you still have time to change them.',
    steps: [
      { when: 'Week 1', what: 'Pick the task, write down what a good result looks like, and collect real examples to test against.' },
      { when: 'Weeks 2 and 3', what: 'You build. We review the design, the failures and the cost in each session.' },
      { when: 'Week 4', what: 'You run it on fresh examples and decide whether it goes live, with the limits written down.' },
    ],
    notIncluded: 'Writing the system for you, team training, and support after week four.',
    action: 'Ask about mentorship',
    subject: 'Applied AI Mentorship: four weeks',
    prompts: ['The task I want to work on (nothing confidential):', 'What I have built so far:', 'When I would like to start, with time zone:'],
  },
]

export const offerById = (id: OfferId): Offer => {
  const offer = OFFERS.find((o) => o.id === id)
  if (!offer) throw new Error(`Unknown offer: ${id}`)
  return offer
}

export function priceLabel(price: Price): string {
  switch (price.state) {
    case 'approved':
      return `€${price.amountEur}`
    case 'proposed':
      return `Proposed fee €${price.amountEur}`
    case 'on-request':
      return 'Fee agreed in writing before we start'
  }
}

/** An offer can be bought only with an approved price and an approved checkout. */
export const canCheckout = (offer: Offer): boolean =>
  offer.price.state === 'approved' && offer.checkout !== null && offer.checkout.url.startsWith('https://')

export const REQUEST_TERMS = 'This opens a draft in your email app. Sending it reserves nothing and charges nothing. We agree the time and the fee first.'

/**
 * The visitor's own email draft. `startedFrom` is written into the text they can see and edit, so
 * the only attribution that reaches Frank is one the visitor chose to send.
 */
export function requestHref(offer: Offer, startedFrom?: string): string {
  const body = [
    'Hi Frank,',
    '',
    ...offer.prompts.flatMap((p) => [p, '']),
    ...(startedFrom ? [`I came from: ${startedFrom}`, ''] : []),
  ].join('\r\n')
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(offer.subject)}&body=${encodeURIComponent(body)}`
}
