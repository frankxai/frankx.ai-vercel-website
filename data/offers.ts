/**
 * Paid work that /start lists. Each page listed here stays the authority on its own terms:
 * scripts/tests/offers.test.mjs fails when a price below differs from the page it links to.
 * Leave out anything a visitor cannot ask for today.
 */
export interface Offer {
  id: string
  /** What the reader wants, in their words. */
  need: string
  name: string
  /** What they leave with. */
  gets: string
  price: string
  action: string
  href: string
  /** The file that owns the price. */
  source: string
}

export const OFFERS: readonly Offer[] = [
  {
    id: 'studio',
    need: 'Have your architecture reviewed or designed',
    name: 'AI Architecture Studio',
    gets: 'I review the system you have, or design the one you need, with a cost model and a plan your team can build from.',
    price: 'From €3,000',
    action: 'See the engagements',
    href: '/work-with-me',
    source: 'app/work-with-me/StudioClient.tsx',
  },
  {
    id: 'foundry',
    need: 'Have the whole setup installed in your business',
    name: 'The Foundry',
    gets: 'Your site, the written rules your AI works by, a check on every claim before it is published, and a record of decisions. You own all of it.',
    price: 'Priced after a call',
    action: 'Read the criteria and apply',
    href: '/foundry',
    source: 'app/foundry/page.tsx',
  },
  {
    id: 'circle',
    need: 'Think through hard decisions with me all quarter',
    name: 'Founder’s Circle',
    gets: 'Four hours of calls, a written brief for the quarter, and a reply to your email within 48 hours on weekdays.',
    price: '€2,997 a quarter',
    action: 'See what a quarter includes',
    href: '/founders-circle',
    source: 'app/founders-circle/page.tsx',
  },
]

/** The dated class. It leaves the site’s entry pages by itself on the day it starts. */
export const LAB_OFFER = {
  name: 'Orchestrator Lab',
  price: '€1,490 plus VAT',
  /** Midnight in Amsterdam on the first day. */
  starts: '2027-02-01T00:00:00+01:00',
  href: '/orchestrator-lab',
} as const

export const labIsOpen = (now = new Date()) => now.getTime() < Date.parse(LAB_OFFER.starts)
