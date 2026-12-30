/**
 * The 20-case test. Before anyone pays for an AI tool: what score does it need, and did it get there?
 *
 * The pass mark comes from the buyer's own sum in lib/resource-studio/payback.ts, solved the other way
 * round. The spread comes from the Wilson interval, because 20 cases are a small sample and a score of
 * 12 out of 20 does not prove 60 percent.
 */
import { monthsLabel, payback, type PaybackInput } from '../resource-studio/payback.ts'

export const CASES = 20
export type Result = 'usable' | 'rewrite' | 'damage'
export const CAUSES = ['Missing information', 'Wrong fact or number', 'Ignored a rule', 'Wrong tone or format', 'Something else'] as const
export type Cause = (typeof CAUSES)[number]
export type Case = { result: Result; cause?: Cause }

/** What the work costs today and what the tool costs. The share that is usable is what the test finds out. */
export type Work = Omit<PaybackInput, 'usable'>
export const MONTHS = [12, 24, 36] as const

export type Mark = {
  /** The share of results that has to be usable, 0 to 1 and above. */
  share: number
  /** Out of 20. Null when even 20 would not be enough. */
  need: number | null
  /** The score out of 20 at which chance is no longer a good explanation. Null when 20 is not enough. */
  clear: number | null
}

/** 90 percent Wilson interval for a share. */
const Z = 1.645
export function spread(usable: number, tested: number): [number, number] {
  if (tested === 0) return [0, 1]
  const p = usable / tested
  const d = 1 + (Z * Z) / tested
  const mid = (p + (Z * Z) / (2 * tested)) / d
  const half = (Z / d) * Math.sqrt((p * (1 - p)) / tested + (Z * Z) / (4 * tested * tested))
  return [Math.max(mid - half, 0), Math.min(mid + half, 1)]
}

export function passMark(work: Work, months: number): Mark {
  const hours = (work.price / months + work.running) / work.hourly
  const share = ((hours * 60) / work.tasks + work.check) / work.minutes
  const need = Math.ceil(share * CASES - 1e-9)
  let clear: number | null = null
  for (let n = 1; n <= CASES && clear === null; n++) if (spread(n, CASES)[0] >= share) clear = n
  return { share, need: need > CASES ? null : Math.max(need, 1), clear }
}

export type Verdict = 'impossible' | 'open' | 'stop' | 'damage' | 'close' | 'pass'
export type Score = {
  verdict: Verdict
  tested: number
  left: number
  usable: number
  rewrite: number
  damage: number
  mark: Mark
  low: number
  high: number
  /** Numbers of the harmful cases, counted from 1. */
  harmful: number[]
  /** Causes of the failures, most common first. */
  causes: { cause: Cause; count: number }[]
}

export function score(cases: readonly Case[], work: Work, months: number): Score {
  const mark = passMark(work, months)
  const count = (r: Result) => cases.filter((c) => c.result === r).length
  const usable = count('usable')
  const tested = cases.length
  const left = Math.max(CASES - tested, 0)
  const [low, high] = spread(usable, tested)
  const causes = CAUSES.map((cause) => ({ cause, count: cases.filter((c) => c.result !== 'usable' && c.cause === cause).length }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count)
  const verdict: Verdict =
    mark.need === null ? 'impossible'
    : usable + left < mark.need ? 'stop'
    : left > 0 ? 'open'
    : count('damage') > 0 ? 'damage'
    : low >= mark.share ? 'pass'
    : 'close'
  return { verdict, tested, left, usable, rewrite: count('rewrite'), damage: count('damage'), mark, low, high, harmful: cases.flatMap((c, i) => (c.result === 'damage' ? [i + 1] : [])), causes }
}

const pct = (n: number) => `${Math.round(n * 100)}%`
const cases = (n: number) => `${n} ${n === 1 ? 'case' : 'cases'}`
const list = (n: readonly number[]) => (n.length < 2 ? n.join('') : `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}`)
export const yearsLabel = (months: number) => (months === 12 ? 'one year' : months === 24 ? 'two years' : 'three years')
export const monthsAt = (work: Work, share: number) => monthsLabel(payback({ ...work, usable: share * 100 }).months)

export type Reading = { headline: string; why: string; next: string[]; terms: string[] }

/** The answer in words. Every line follows from the score, so the page and the printed sheet cannot disagree. */
export function read(s: Score, work: Work, months: number): Reading {
  const { need, clear } = s.mark
  const top = s.causes[0]
  const fix = top && `${top.count} of the ${s.rewrite + s.damage} failures have the same cause: ${top.cause.toLowerCase()}. Have that fixed first.`
  const retest = (n: number) => `Before the last payment, run ${CASES} new cases that the maker has not seen. The tool needs ${n} of ${CASES} usable and none harmful.`
  switch (s.verdict) {
    case 'impossible':
      return {
        headline: 'No score is high enough',
        why: `Even with all ${CASES} usable, it does not pay for itself in ${yearsLabel(months)}. The price, the checking time or the number of tasks has to change.`,
        next: ['Ask what a smaller version costs.', 'Look for a task you do more often.', 'Give it more time to pay back, if you can defend that.'],
        terms: [],
      }
    case 'open':
      return {
        headline: s.tested === 0 ? `It needs ${need} of ${CASES}` : `${s.usable} usable, ${cases(s.left)} to go`,
        why:
          s.usable >= need!
            ? 'It has reached the mark already. Finish the test, because the last cases show what still goes wrong.'
            : `It needs ${need! - s.usable} more usable ${need! - s.usable === 1 ? 'result' : 'results'} to pay for itself in ${yearsLabel(months)}.`,
        next: [],
        terms: [],
      }
    case 'stop':
      return {
        headline: 'Stop here',
        why:
          s.left > 0
            ? `Even if the last ${s.left === 1 ? 'one is' : `${s.left} are`} usable, it ends below the ${need} it needs. You can stop testing now.`
            : `It got ${s.usable} of ${CASES} and needed ${need}. At that rate it pays for itself in: ${monthsAt(work, s.usable / s.tested).toLowerCase()}.`,
        next: [fix ?? 'Write down why each one failed. The most common cause tells you if a fix is realistic.', `Test again after the fix, with ${CASES} new cases.`, 'If it misses twice, keep the way you work today.'],
        terms: [],
      }
    case 'damage':
      return {
        headline: 'Do not switch it on yet',
        why: `${s.usable} usable is enough to pay for itself, but ${s.damage === 1 ? `case ${s.harmful[0]}` : `cases ${list(s.harmful)}`} would have done damage if nobody had checked. The good results do not make up for that.`,
        next: [
          s.damage === 1 ? `Find out what made case ${s.harmful[0]} go wrong, and send that kind to a person.` : 'Find out what the harmful cases have in common, and send that kind to a person.',
          ...(fix ? [fix] : []),
          'Run the harmful kind again, ten times. It has to be stopped every time.',
        ],
        terms: [retest(need!), 'Name the kind of case the tool must refuse, and test that it does.', 'A person approves every result until you decide otherwise.'],
      }
    case 'close':
      return {
        headline: 'It passes, but not by enough',
        why: `${s.usable} of ${CASES} reaches the ${need} it needs. With only ${CASES} cases the true share could be anywhere from ${pct(s.low)} to ${pct(s.high)}.${clear ? ` ${clear} would have settled it.` : ''}`,
        next: [`Run ${CASES} more before you pay in full.`, ...(fix ? [fix] : []), `At the low end it pays for itself in: ${monthsAt(work, s.low).toLowerCase()}. Decide if you can live with that.`],
        terms: [retest(need!), 'Pay part now and the rest when it passes.', 'You keep the test cases and the results.'],
      }
    case 'pass':
      return {
        headline: 'It earns its price',
        why: `${s.usable} of ${CASES} is clearly above the ${need} it needs. Even at the low end of what ${CASES} cases can show, it pays for itself within ${yearsLabel(months)}.`,
        next: ['Compare it with what your current software already sells.', ...(fix ? [fix] : []), 'Run the same 20 again after every change to the tool.'],
        terms: [retest(need!), 'You keep the test cases and the results.', 'A person approves every result for the first month.'],
      }
  }
}

/** The invented parts company from the founder pack, with the test finished. Its drawings are where the tool goes wrong. */
export const EXAMPLE_WORK: Work = { tasks: 120, minutes: 25, hourly: 45, price: 15000, running: 0, check: 8 }
export const EXAMPLE_MONTHS = 24
const u: Case = { result: 'usable' }
const r = (cause: Cause): Case => ({ result: 'rewrite', cause })
export const EXAMPLE_CASES: readonly Case[] = [
  u, u, r('Missing information'), u, u, u, r('Missing information'), u, { result: 'damage', cause: 'Wrong fact or number' }, u,
  u, r('Missing information'), u, u, r('Ignored a rule'), u, u, r('Missing information'), u, r('Wrong tone or format'),
]

/** Plain text for the clipboard, the request form and a colleague. Under the 1,400 characters the form accepts. */
export function summary(cases: readonly Case[], work: Work, months: number): string {
  const s = score(cases, work, months)
  const a = read(s, work, months)
  return [
    `20-case test: ${a.headline}. ${a.why}`,
    `Score: ${s.usable} usable, ${s.rewrite} to rewrite, ${s.damage} harmful, out of ${s.tested}. It needs ${s.mark.need ?? 'more than 20'} of ${CASES} to pay back in ${months} months.`,
    `The sum: ${work.tasks} tasks a month, ${work.minutes} minutes each, €${work.hourly} an hour, price €${work.price}, €${work.running} a month to run, ${work.check} minutes to check one.`,
    s.causes.length ? `Why it failed: ${s.causes.map((c) => `${c.cause.toLowerCase()} ${c.count}`).join(', ')}.` : '',
    ...(a.next.length ? ['Next:', ...a.next.map((n) => `- ${n}`)] : []),
    ...(a.terms.length ? ['Ask for this in the contract:', ...a.terms.map((n) => `- ${n}`)] : []),
  ].filter(Boolean).join('\n')
}
