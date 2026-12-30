/**
 * Gold and Platinum: the two offers that last a year. The page, its structured data and the form read this file.
 * The Gold price rises by itself at the deadline, and the page is rendered on every visit so that it never shows an expired price.
 */
export const GOLD = {
  yearPrice: 10_000,
  /** The last moment to apply at the year price: 31 December 2026, 23:59 in Amsterdam. */
  applyBy: '2026-12-31T23:59:59+01:00',
  /** Gold can be paid in two halves until this date, when the second half is due. */
  secondHalfDue: '2027-04-01T00:00:00+02:00',
  applyByText: '31 December 2026, 23:59 Amsterdam time',
  /** Four single quarters of Founder's Circle at €2,997. scripts/tests/annual-tiers.test.mjs checks the sum. */
  fullPrice: 11_988,
  places: 6,
} as const

export const PLATINUM = { price: 100_000, places: 1, sponsored: 2 } as const

export const TIERS = ['gold', 'platinum'] as const
export type Tier = (typeof TIERS)[number]

export const yearPriceIsOpen = (now = new Date()): boolean => now.getTime() <= Date.parse(GOLD.applyBy)
export const goldPrice = (now = new Date()): number => (yearPriceIsOpen(now) ? GOLD.yearPrice : GOLD.fullPrice)
export const canSplitGold = (now = new Date()): boolean => now.getTime() < Date.parse(GOLD.secondHalfDue)
export const euro = (amount: number): string => `€${amount.toLocaleString('en-US')}`
