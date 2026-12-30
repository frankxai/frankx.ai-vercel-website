/**
 * Does an AI build pay for itself? The same sum as the founder pack in lib/sessions/sample-packs.ts
 * and the payback sheet in public/downloads/advisory/ai-decision-workbook.xlsx. Tests compare all three.
 */
export type PaybackField = 'tasks' | 'minutes' | 'hourly' | 'price' | 'running' | 'usable' | 'check'
export type PaybackInput = Record<PaybackField, number>
export type PaybackResult = { hours: number; money: number; /** Null when it never pays back. */ months: number | null }

/** The invented company from the founder pack. */
export const PAYBACK_EXAMPLE: PaybackInput = { tasks: 120, minutes: 25, hourly: 45, price: 15000, running: 0, usable: 60, check: 8 }

/** Every result gets checked, because that is how you find the usable ones. Only those save the work. */
export function payback(i: PaybackInput): PaybackResult {
  const hours = (i.tasks * ((i.usable / 100) * i.minutes - i.check)) / 60
  const money = hours * i.hourly - i.running
  return { hours, money, months: money > 0 ? i.price / money : null }
}

/** Twenty points fewer usable results, and half as long again to check each one. */
export const weaker = (i: PaybackInput): PaybackInput => ({ ...i, usable: Math.max(i.usable - 20, 0), check: i.check * 1.5 })

export const MAX_INPUT = 10_000_000
/** Whole numbers take 15,000 and 15.000 alike. Minutes and hours take a decimal, with a point or a comma. */
export function readNumber(text: string, whole: boolean): number | null {
  const clean = whole ? text.replace(/\D/g, '') : text.replace(',', '.')
  return clean === '' || !Number.isFinite(Number(clean)) ? null : Number(clean)
}

/** A running cost, a share or a checking time may be zero. A task, its length, its cost and a price may not. */
export const complete = (d: Record<PaybackField, number | null>): d is PaybackInput =>
  Object.values(d).every((v) => v !== null) && [d.tasks, d.minutes, d.hourly, d.price].every((v) => v !== null && v > 0)

export function monthsLabel(months: number | null): string {
  if (months === null) return 'Never'
  if (months > 60) return 'Over 5 years'
  const n = Math.round(months)
  return n < 1 ? 'Under a month' : `${n} month${n === 1 ? '' : 's'}`
}

export type Verdict = { headline: string; reason: string; clear: boolean }

export function verdict(i: PaybackInput): Verdict {
  const base = payback(i)
  const low = payback(weaker(i)).months
  const no = (reason: string): Verdict => ({ clear: false, headline: 'Do not build this', reason })
  if (base.hours <= 0) return no('Checking every result takes at least as long as the work it saves.')
  if (base.months === null) return no('Running it costs more than the time it saves.')
  if (base.months > 60) return no('It takes more than five years to pay for itself, and that is the good case.')
  if (low !== null && low <= 12)
    return { clear: true, headline: 'It pays back within a year', reason: 'That holds even when the results are weaker. Compare it with what your current software already sells before you sign.' }
  const gap = low === null ? 'it never pays for itself' : low > 60 ? 'it takes more than five years' : `payback moves from ${monthsLabel(base.months)} to ${monthsLabel(low)}`
  return { clear: false, headline: 'Test it before you sign', reason: `If the results are weaker, ${gap}. Find out how many are usable on 20 real cases first.` }
}

const euro = (n: number) => `€${Math.round(n).toLocaleString('en-GB')}`

/** What travels to the request form, and only when the reader keeps it there. */
export function paybackSummary(i: PaybackInput): string {
  const base = payback(i)
  const v = verdict(i)
  return [
    `Payback: ${v.headline}. ${v.reason}`,
    `${i.tasks} tasks a month at ${i.minutes} minutes and ${euro(i.hourly)} an hour. Price ${euro(i.price)}, running cost ${euro(i.running)} a month.`,
    `Assumed: ${i.usable}% usable, ${i.check} minutes to check each. Pays back in: ${monthsLabel(base.months)}. If weaker: ${monthsLabel(payback(weaker(i)).months)}.`,
  ].join('\n')
}
