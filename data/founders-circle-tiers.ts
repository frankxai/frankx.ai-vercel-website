import { getProductBySlug } from '@/data/products'

/** Lowest published price of the Architecture Sprint on /work-with-me and /pricing. */
export const SPRINT_FROM_EUR = 8000

export const CIRCLE_QUARTER_EUR = getProductBySlug('founders-circle')!.pricing.eur

/** Platinum is the sprint plus one Circle quarter. The price is their sum. */
export const PLATINUM_FROM_EUR = SPRINT_FROM_EUR + CIRCLE_QUARTER_EUR

export const formatEur = (amount: number) => `€${amount.toLocaleString('en-US')}`
