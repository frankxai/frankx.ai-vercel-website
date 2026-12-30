/**
 * The decision sprint: I run 20 of the client's own finished cases and answer in writing.
 * Like the sessions, it has no checkout. Frank agrees the scope by email and sends the invoice.
 */
import { SESSION_OFFERS, type Approval } from './offers.ts'

export const SPRINT = {
  name: 'Decision sprint',
  priceEur: 2900,
  priceNote: 'excluding VAT',
  workingDays: 10,
  cases: 20,
  /** A strategy session on the same decision comes off the price. */
  creditEur: SESSION_OFFERS.strategy.priceEur,
} as const

export const sprintPrice = () => `€${SPRINT.priceEur.toLocaleString('en-GB')}`

/**
 * Its own record, so the sprint can stay closed while the sessions open. `offer` is what Frank said yes
 * to: the price, 20 cases on the client's data, a verdict in ten working days and the session credited.
 * `terms` is what he has not answered yet: the VAT basis, companies only, one second run after a fix, and
 * using the cases only for this test and deleting them afterwards.
 */
export const SPRINT_APPROVALS: Record<'offer' | 'terms', Approval | null> = {
  offer: { by: 'Frank Riemer', on: '2026-12-30', record: 'Claude Code session for pull request 1575: "add the €2,900 sprint"' },
  terms: null,
}

/** Previews and local builds show it. Production needs both approvals and SPRINT_OPEN=true. */
export function sprintOpen(env: Record<string, string | undefined> = process.env, approvals = SPRINT_APPROVALS): boolean {
  const production = env.VERCEL_ENV ? env.VERCEL_ENV === 'production' : env.NODE_ENV === 'production'
  if (!production) return true
  return env.SPRINT_OPEN === 'true' && Object.values(approvals).every((a) => Boolean(a?.by && a.on && a.record))
}

export const SPRINT_DAYS: ReadonlyArray<{ days: string; title: string; body: string }> = [
  { days: 'Day 1', title: 'We agree what counts', body: 'You and I write down what “usable” means and the score at which you stop. Neither changes afterwards.' },
  { days: 'Days 2 and 3', title: 'You send 20 finished cases', body: 'The last 20 in the order they came, with names and personal details removed.' },
  { days: 'Days 4 to 7', title: 'I run all 20', body: 'Through the tool you are considering, or a simple version I set up when nothing exists yet.' },
  { days: 'Days 8 and 9', title: 'Your colleague marks them', body: 'The person who does this work today decides what is usable. I sort the failures by cause. When one fixable cause explains most of them, I run those cases again, once.' },
  { days: 'Day 10', title: 'You get the verdict', body: 'Yes, no or fix this first, with all 20 results, the payback worked out again and the test to reuse on any other tool.' },
]

/** An invented sprint on the quoting example. Six failures share one cause, so one fix changes the answer. */
export type Outcome = 'usable' | 'price' | 'date' | 'part'
export const CAUSES: Record<Exclude<Outcome, 'usable'>, string> = {
  price: 'old price',
  date: 'no delivery date',
  part: 'wrong part',
}
export const SPRINT_SAMPLE: readonly Outcome[] = [
  'usable', 'price', 'usable', 'usable', 'date', 'price', 'usable', 'part', 'price', 'usable',
  'usable', 'price', 'date', 'usable', 'price', 'usable', 'part', 'usable', 'price', 'date',
]
export const afterFix = (o: Outcome): Outcome => (o === 'price' ? 'usable' : o)
export const usableIn = (list: readonly Outcome[]) => list.filter((o) => o === 'usable').length
