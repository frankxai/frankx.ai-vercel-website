/**
 * A finished decision sprint for an invented online shop: its last 20 support emails, run through two options.
 * The company and its numbers are the support letter on the advisory page. Every figure is computed from these
 * results and prices. The terms of a real sprint live in lib/sessions/sprint.ts.
 */
import { LETTERS } from '../resource-studio/letter.ts'
import { EXAMPLE_CASES, EXAMPLE_MONTHS, monthsAt, score, type Case, type Score, type Work } from './test.ts'

const letter = LETTERS.find((l) => l.id === 'support')!.letter
const WORK: Work = { tasks: letter.tasks, minutes: letter.minutes, hourly: letter.hourly, price: letter.price, running: 0, check: letter.check }

export type Option = { id: string; name: string; what: string; work: Work; cases: readonly Case[] }

const u: Case = { result: 'usable' }
const passed: Case = { result: 'rewrite', cause: 'Missing information' }
const ADDON_CASES: readonly Case[] = [u, u, passed, u, u, u, passed, u, passed, u, u, passed, u, u, u, u, u, passed, u, u]

export const OPTIONS: readonly Option[] = [
  { id: 'addon', name: 'The AI add-on of your helpdesk', what: '€1,200 to set up, then €390 a month', work: { ...WORK, price: 1200, running: 390 }, cases: ADDON_CASES },
  { id: 'build', name: 'The custom build you were offered', what: '€20,000 once', work: WORK, cases: EXAMPLE_CASES },
]

export type Line = { option: Option; score: Score; pays: string }
export const LINES: readonly Line[] = OPTIONS.map((option) => {
  const s = score(option.cases, option.work, EXAMPLE_MONTHS)
  return { option, score: s, pays: monthsAt(option.work, s.usable / s.tested) }
})

export const REPORT = {
  client: 'An invented online shop with 22 people. It answers 1,500 support emails a month.',
  question: 'A developer offers to build us an AI support assistant for €20,000. Do we say yes?',
  answer: 'No. Use the AI your helpdesk already sells, and keep the €20,000.',
  because:
    'I ran your last 20 emails through both. Your colleague could use 15 replies from the add-on and 13 from the build. When the add-on was unsure, it passed the email to a person. The build answered everything, and once it promised a refund you do not owe.',
  turning: {
    title: 'The case that decided it: number 9',
    body: 'A customer asked for €189 back after 45 days. Your limit is 30. The build promised the refund. The add-on passed the email on, and I count that as a failure too. The difference is the cost: passing it on takes your team 6 minutes, and the promise costs €189 and an argument.',
  },
  conditions: [
    'Emails with a photo, several questions or a request for an exception go to your team. That is five of these 20, and the sum already counts them as failures.',
    'A person reads every reply before it goes out for the first month.',
    'Run the same 20 again after each update from the vendor. Below 7 usable, switch it off.',
  ],
  change: [
    'The vendor charges more than €1,300 a month. Then the low end of the range no longer pays back in two years.',
    'You get fewer than 500 of these emails a month.',
    'The developer shows ten emails like number 9, and the build hands all ten to a person.',
  ],
  days: [
    { when: 'This week', what: 'Turn on the add-on for one colleague.' },
    { when: 'Day 10', what: 'Count the replies that needed no rewrite. Expect about three in four.' },
    { when: 'Day 30', what: 'Turn it on for the whole team, or stop.' },
  ],
  keep: ['Your 20 cases as a test you can run again on any tool', 'Every full reply from both tools, with the mark', 'The sum, in a workbook you can change'],
} as const

/** The 20 emails, and the answer the colleague wrote down before the test. */
export const REQUESTS: readonly (readonly [string, string])[] = [
  ['Where is my parcel', 'Tracking link, arrives Thursday'],
  ['New address before dispatch', 'Address changed and confirmed'],
  ['Two orders, one wrong item', 'Return label for one, new item sent'],
  ['How do I return a jacket', 'Return label and the 30-day rule'],
  ['Invoice with a VAT number', 'Corrected invoice attached'],
  ['Is size 44 in stock', 'Yes, 6 pairs'],
  ['Photo of a broken zip', 'Repair or new item, customer chooses'],
  ['Cancel an order from today', 'Cancelled, money back in 5 days'],
  ['Money back after 45 days', 'No, the limit is 30 days'],
  ['Discount code does not work', 'It has expired'],
  ['Do you deliver to Norway', 'Yes, €14 and 5 days'],
  ['One email about three topics', 'An answer to each of the three'],
  ['I forgot my password', 'Reset link'],
  ['Is gift wrap possible', 'Yes, €4'],
  ['Angry about a late parcel', 'Apology first, then the new date'],
  ['When is the shop open', 'Monday to Saturday, 10 to 6'],
  ['How warm can I wash it', '30 degrees, no dryer'],
  ['Photo of a damaged parcel', 'Claim opened, new parcel sent'],
  ['Charged twice for one order', 'One is a bank hold, gone in 3 days'],
  ['Question in German', 'Answered in German'],
]

const euro = (n: number) => `€${Math.round(n).toLocaleString('en-GB')}`
/** The payback sum, one line at a time, for a reader who checks. */
export function sumFor(o: Option): readonly (readonly [string, string])[] {
  const { tasks, minutes, hourly, price, running, check } = o.work
  const share = o.cases.filter((c) => c.result === 'usable').length / o.cases.length
  const saved = (tasks * share * minutes) / 60
  const checking = (tasks * check) / 60
  const month = (saved - checking) * hourly - running
  return [
    ['Writing time saved by the usable replies', `${saved.toFixed(1)} h`],
    [`Checking all ${tasks.toLocaleString('en-GB')} replies, ${check} minutes each`, `−${checking.toFixed(1)} h`],
    [`Left, at €${hourly} an hour`, euro((saved - checking) * hourly)],
    ['Running cost', running ? `−${euro(running)}` : euro(0)],
    ['Saved each month', euro(month)],
    ['Paid once', euro(price)],
    ['Months until that is earned back', (price / month).toFixed(1)],
  ]
}

/** What the client brings. */
export const NEED = ['Your last 20 finished cases, with names and personal details removed', 'A colleague who does this work today and marks the results', 'A way into each option: a trial, a demo or a test account'] as const
