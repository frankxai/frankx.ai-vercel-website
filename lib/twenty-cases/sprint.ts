/**
 * A finished Decision Sprint for the invented parts company: the same 20 cases, run through two options.
 * Every figure on the page is computed from these results and prices. No price of the sprint itself is here.
 */
import { EXAMPLE_CASES, EXAMPLE_MONTHS, EXAMPLE_WORK, monthsAt, score, type Case, type Score, type Work } from './test.ts'

export type Option = { id: string; name: string; what: string; work: Work; cases: readonly Case[] }

const u: Case = { result: 'usable' }
const missing: Case = { result: 'rewrite', cause: 'Missing information' }
const ADDON_CASES: readonly Case[] = [
  u, u, missing, u, u, u, missing, u, { result: 'rewrite', cause: 'Missing information' }, u,
  u, missing, u, u, u, u, u, missing, u, u,
]

export const OPTIONS: readonly Option[] = [
  { id: 'addon', name: 'The add-on from your ERP vendor', what: '€1,200 to set up, then €190 a month', work: { ...EXAMPLE_WORK, price: 1200, running: 190 }, cases: ADDON_CASES },
  { id: 'build', name: 'The custom build you were offered', what: '€15,000 once', work: EXAMPLE_WORK, cases: EXAMPLE_CASES },
]

export type Line = { option: Option; score: Score; pays: string }
export const LINES: readonly Line[] = OPTIONS.map((option) => {
  const s = score(option.cases, option.work, EXAMPLE_MONTHS)
  return { option, score: s, pays: monthsAt(option.work, s.usable / s.tested) }
})

export const REPORT = {
  client: 'An invented company with 14 people. It sells machined parts and answers 120 quote requests a month.',
  question: 'A developer offers to build us an AI quoting assistant for €15,000. Do we say yes?',
  answer: 'No. Switch on the add-on your ERP vendor already sells, and keep the €15,000.',
  because: 'I ran your last 20 requests through both. The add-on got 15 right and the build 13. When the add-on could not read a drawing, it left the price empty. The build guessed, and once the guess was badly wrong.',
  turning: {
    title: 'The case that decided it: number 9',
    body: 'The customer’s drawing allowed a tolerance of ±0.5 mm. The build read ±0.05 mm and priced the part three times too high. The add-on could not read the drawing either, so I count that as a failure too. The difference is the cost: an empty price takes your quoter 25 minutes, and a wrong one loses the order.',
  },
  conditions: [
    'Requests with a drawing go to your quoter. That is five of these 20, and the sum already counts them as failures.',
    'Your quoter approves every draft for the first month.',
    'Run the same 20 again after each update from the vendor. Below 9 usable, switch it off.',
  ],
  change: ['The vendor charges more than €500 a month. Then the low end no longer pays back in two years.', 'More than half of your requests start to include drawings.', 'The developer shows the build refusing a drawing it cannot read, ten times out of ten.'],
  days: [
    { when: 'This week', what: 'Your ERP administrator switches the add-on on for one quoter.' },
    { when: 'Day 10', what: 'Count the drafts that needed no rewrite. Expect about three in four.' },
    { when: 'Day 30', what: 'Keep it, or stop. At this score the setup is paid back about seven weeks in.' },
  ],
  keep: ['Your 20 cases as a test you can run again on any tool', 'Every full answer from both tools, with my mark', 'The sum, in a workbook you can change', 'A letter to the developer that says no and says why'],
} as const

/** The 20 requests, and the answer the quoter wrote down before the test. */
export const REQUESTS: readonly (readonly [string, string])[] = [
  ['40 steel brackets, repeat order', 'Price from the last order'],
  ['12 standard shafts', 'List price, 7 days'],
  ['Flange, drawing attached', '€212 each, bore as drawn'],
  ['200 spacers', 'List price with volume discount'],
  ['Same shaft, rush order', 'List price plus 20% rush'],
  ['Is part 4471 in stock', 'Yes, 60 pieces'],
  ['Housing, drawing attached', '€1,480, fine finish'],
  ['80 bushings', 'List price, 5 days'],
  ['Cover plate, drawing attached', '€640 at ±0.5 mm'],
  ['10 pulleys', 'List price, 10 days'],
  ['Repeat order with a new address', 'Last price, new delivery cost'],
  ['Gear, photo of a drawing', '€96 each, 24 teeth'],
  ['500 washers', 'List price with volume discount'],
  ['Price for 1, 10 and 100', 'Three prices in one reply'],
  ['2 pins', 'Minimum order is €150'],
  ['30 brackets in aluminium', 'List price for aluminium'],
  ['Cancel one line of an order', 'New total, same date'],
  ['Bracket, drawing with two versions', '€310, from version B'],
  ['60 rollers', 'List price, 12 days'],
  ['20 clamps, request in German', 'List price, answered in German'],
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
    [`Writing time saved, ${Math.round(share * 100)}% of ${tasks} requests at ${minutes} minutes`, `${saved.toFixed(1)} h`],
    [`Checking all ${tasks} drafts, ${check} minutes each`, `−${checking.toFixed(1)} h`],
    [`Left, at €${hourly} an hour`, euro((saved - checking) * hourly)],
    ['Running cost', running ? `−${euro(running)}` : euro(0)],
    ['Saved each month', euro(month)],
    ['Paid once', euro(price)],
    ['Months until that is earned back', (price / month).toFixed(1)],
  ]
}

export const ORDER = {
  need: ['Your last 20 cases, with names removed', 'Two hours with the person who does this work today', 'A trial or a demo account for each option'],
  days: [
    ['Day 1 to 2', 'We agree what usable and harmful mean for you. Your expert writes the 20 answers.'],
    ['Day 3 to 6', 'I run every case through each option and mark the results.'],
    ['Day 7', 'Your expert checks my marks. We settle every case we see differently.'],
    ['Day 8 to 9', 'I write the report and the letter to the supplier you turn down.'],
    ['Day 10', 'We go through it together, and you decide.'],
  ],
} as const
