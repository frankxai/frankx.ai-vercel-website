/**
 * The two letters at the top of the offer pages. The reader changes the numbers and my notes follow.
 * The money comes from payback.ts, so the letter, the calculator and the workbook give one answer.
 */
import { SESSION_OFFERS } from '../sessions/offers.ts'
import { SPRINT } from '../sessions/sprint.ts'
import { monthsLabel, payback, type PaybackInput } from './payback.ts'

export const CASES = SPRINT.cases
/** The build has to earn its price back within this time. */
export const HORIZON_MONTHS = 24

export type DecisionLetter = { work: string; tasks: number; minutes: number; hourly: number; price: number; usable: number; check: number }
export type LetterNumber = Exclude<keyof DecisionLetter, 'work'>

/** Invented examples. The first is the company in the founder pack. */
export const LETTERS: ReadonlyArray<{ id: string; label: string; letter: DecisionLetter }> = [
  { id: 'quotes', label: 'Quote requests', letter: { work: 'quote requests', tasks: 120, minutes: 25, hourly: 45, price: 15000, usable: 12, check: 8 } },
  { id: 'support', label: 'Support emails', letter: { work: 'support emails', tasks: 1500, minutes: 6, hourly: 30, price: 20000, usable: 14, check: 1.5 } },
  { id: 'contracts', label: 'Contract reviews', letter: { work: 'contract reviews', tasks: 30, minutes: 90, hourly: 80, price: 40000, usable: 14, check: 25 } },
]

const sum = (l: DecisionLetter, usable = l.usable): PaybackInput => ({ ...l, running: 0, usable: (usable / CASES) * 100 })
export const monthsAt = (l: DecisionLetter, usable: number) => payback(sum(l, usable)).months

/** How many of 20 cases must be usable before the build earns its price back in time. Null when 20 are not enough. */
export function passMark(l: DecisionLetter): number | null {
  for (let n = 0; n <= CASES; n += 1) {
    const months = monthsAt(l, n)
    if (months !== null && months <= HORIZON_MONTHS) return n
  }
  return null
}

export const readyLetter = (l: Record<LetterNumber, number | null>) =>
  (['tasks', 'minutes', 'hourly', 'price'] as const).every((k) => (l[k] ?? 0) > 0) && l.usable !== null && l.check !== null

/** Whole numbers take 15,000 and 15.000 alike. Minutes and hours take a decimal, with a point or a comma. */
export function readNumber(text: string, whole: boolean): number | null {
  const clean = whole ? text.replace(/\D/g, '') : text.replace(',', '.')
  return clean === '' || !Number.isFinite(Number(clean)) ? null : Number(clean)
}

const count = (n: number) => (n < 10 ? Math.round(n * 10) / 10 : Math.round(n)).toLocaleString('en-GB')
export const euro = (n: number) => `€${Math.round(n).toLocaleString('en-GB')}`
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

export type Depth = 'free' | 'session' | 'sprint'
export type LetterReading = {
  notes: [string, string, string]
  answer: string
  next: string
  mark: number | null
  /** What I would do on these numbers, and why. */
  suggests: Depth
  because: string
}

/** A session is worth it from ten times its price, a sprint from four times. My rule, stated on the page. */
export const SESSION_FROM = SESSION_OFFERS.strategy.priceEur * 10
export const SPRINT_FROM = SPRINT.priceEur * 4

export function readLetter(l: DecisionLetter, sprint = true): LetterReading {
  const hours = (l.tasks * l.minutes) / 60
  const mark = passMark(l)
  const work = l.work.trim() || 'cases'
  const fewer = Math.max(l.usable - 2, 0)
  const at = (n: number) => {
    const m = monthsAt(l, n)
    return m === null ? 'it never pays back' : m > 60 ? 'it takes over 5 years' : `it pays back in ${lower(monthsLabel(m))}`
  }
  const months = [monthsAt(l, l.usable), monthsAt(l, fewer)]
  const both = months.every((m) => m !== null && m <= 60 && m >= 1)
  const same = at(fewer) === at(l.usable)
  const notes: LetterReading['notes'] = [
    `That is ${count(hours)} hours a month, or ${euro(hours * l.hourly)}. ${hours < 10 ? 'A good template may be enough.' : 'Worth fixing.'}`,
    mark === null
      ? `Even ${CASES} usable results in ${CASES} do not earn that back in two years.`
      : `To earn that back in two years, ${mark} in ${CASES} must be usable. That is your pass mark.`,
    same ? `A guess until somebody counts. At ${l.usable} ${at(l.usable)}.` : both
        ? `A guess until somebody counts. At ${l.usable} it pays back in ${Math.round(months[0]!)} months, at ${fewer} in ${Math.round(months[1]!)}.`
        : `A guess until somebody counts. At ${l.usable} ${at(l.usable)}. At ${fewer} ${at(fewer)}.`,
  ]
  /** More than two cases short of the pass mark. Closer than that, the guess is too rough to say no. */
  const settled = mark === null || l.usable < mark - 2
  const [answer, next] =
    mark === null
      ? ['No, at this price.', 'Look for a tool you can rent by the month, or ask for a smaller first version.']
      : settled
        ? [`No, on these numbers. You expect ${l.usable} and need ${mark}.`, 'A lower price or a faster check would change that.']
        : l.usable < mark
          ? [`Too close to say. You expect ${l.usable} and need ${mark}.`, `Run your last ${CASES} ${work} and count.`]
        : l.usable - mark <= 3
          ? [`Not yet. Run your last ${CASES} ${work} first.`, `Fewer than ${mark} usable: stop.`]
          : [`Probably. You need ${mark} and expect ${l.usable}.`, `Run your last ${CASES} ${work} before you sign.`]
  const share = Math.round((SPRINT.priceEur / l.price) * 100)
  const [suggests, because]: [Depth, string] = settled
    ? ['free', 'The sum already answers it. You do not need me for this one.']
    : l.price < SESSION_FROM
      ? ['free', 'At this price, test 20 cases yourself. A session would cost more than a tenth of the build.']
      : sprint && l.price >= SPRINT_FROM
        ? ['sprint', `The answer hangs on a number nobody has counted, and counting it costs ${share}% of the build.`]
        : ['session', 'Enough money to have the guess checked before you sign.']
  return { notes, answer, next, mark, suggests, because }
}

/** What travels with the request, and only when the reader keeps it there. */
export function letterSummary(l: DecisionLetter): string {
  const r = readLetter(l)
  return [
    `${count(l.tasks)} ${l.work.trim() || 'cases'} a month at ${l.minutes} minutes and ${euro(l.hourly)} an hour. The build costs ${euro(l.price)}.`,
    `Expected: ${l.usable} in ${CASES} usable, ${l.check} minutes to check each. Pass mark: ${r.mark === null ? 'none, too expensive' : `${r.mark} in ${CASES}`}.`,
    `${r.answer} ${r.next}`,
  ].join('\n')
}

// ---- The mentorship letter ---------------------------------------------------------------------

export type Start = 'demos' | 'nothing' | 'hidden'
export type CareerLetter = { start: Start; know: string; hours: number }
export const CAREER_LETTER: CareerLetter = { start: 'demos', know: 'migration questionnaires', hours: 6 }

export const STARTS: ReadonlyArray<{ id: Start; say: string; note: string; answer: string }> = [
  {
    id: 'demos',
    say: 'I have built demos that nobody uses.',
    note: 'Another demo says the same thing again. Take the better one and measure it.',
    answer: 'Evaluation. You are missing one thing you built, with test results you can show.',
  },
  {
    id: 'nothing',
    say: 'I have not built anything with AI yet.',
    note: 'Pick a task you do every week. You already know what a good result looks like.',
    answer: 'Finishing. Build one small thing you can test in four weeks, and leave the courses for later.',
  },
  {
    id: 'hidden',
    say: 'I build AI at work but cannot show it.',
    note: 'Rebuild one part of it with invented data. That version is yours to show.',
    answer: 'Proof. You are missing one project a stranger can open, run and question.',
  },
]

export function readCareer(c: CareerLetter): { notes: [string, string, string]; answer: string } {
  const start = STARTS.find((s) => s.id === c.start) ?? STARTS[0]
  const total = c.hours * 4
  const fit =
    c.hours < 3
      ? 'Enough to write the test cases and run them once. Leave the build for next month.'
      : c.hours <= 10
        ? 'Enough for one project, with a finish line each week.'
        : 'Enough for one project and one real user. Give the extra hours to the user.'
  return {
    notes: [start.note, 'That is your advantage. Write 20 invented ones with the answers you would accept, and you have a test set.', `${count(total)} hours in four weeks. ${fit}`],
    answer: start.answer,
  }
}

export function careerSummary(c: CareerLetter): string {
  const r = readCareer(c)
  return [`${STARTS.find((s) => s.id === c.start)?.say} I know ${c.know.trim() || 'my field'} well. ${c.hours} hours a week.`, `First gap: ${r.answer}`].join('\n')
}
