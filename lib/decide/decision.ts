/**
 * Five answers in, one decision brief out. No model call: every sentence follows from the reader's own numbers,
 * so the page, the MCP tool and the downloaded brief can never disagree.
 * The pass mark is the same sum as the 20-case test in lib/twenty-cases/test.ts.
 */
import { CASES, passMark, type Work } from '../twenty-cases/test.ts'
import { EXPECTED, HARM, MONTHS, SMALL, WORK, type Harm, type HarmId, type WorkId, type WorkType } from './config.ts'

export { CASES }
export type Answers = {
  work: WorkId
  tasks: number
  minutes: number
  hourly: number
  /** Paid once. Null when there is no quote yet. */
  price: number | null
  /** Paid every month. */
  running: number
  harm: HarmId
  /** Minutes to check one result. Null uses the guess that belongs to the risk. */
  check?: number | null
}
export type Kind = 'small' | 'no' | 'hard' | 'maybe' | 'likely' | 'budget'
export type Brief = {
  kind: Kind
  headline: string
  why: string
  /** Usable results needed out of 20. Null when 20 are not enough, or when there is no quote. */
  need: number | null
  /** The score from which chance is no longer a good explanation. Null when 20 cases cannot settle it. */
  clear: number | null
  /** The most to pay once, at `expected` usable results. */
  most: number
  expected: number
  hours: number
  value: number
  check: number
  steps: [string, string, string]
  ask: string[]
  stop: string
}

export const workOf = (id: WorkId): WorkType => WORK.find((w) => w.id === id) ?? WORK[WORK.length - 1]
export const harmOf = (id: HarmId): Harm => HARM.find((h) => h.id === id) ?? HARM[1]
export const euro = (n: number) => `€${Math.round(n).toLocaleString('en-GB')}`
const num = (n: number) => (n < 10 && n % 1 ? n.toFixed(1) : Math.round(n).toLocaleString('en-GB'))

/** Whole minutes for longer work, half minutes for short work. */
export const guessCheck = (minutes: number, harm: HarmId) => {
  const m = minutes * harmOf(harm).check
  return m >= 5 ? Math.round(m) : Math.max(Math.round(m * 2) / 2, 0.5)
}
const checkOf = (a: Answers) => a.check ?? guessCheck(a.minutes, a.harm)

const toWork = (a: Answers, price: number): Work => ({ tasks: a.tasks, minutes: a.minutes, hourly: a.hourly, price, running: a.running, check: checkOf(a) })
/** Usable results needed at a price, or null when all 20 would not be enough. */
export const needAt = (a: Answers, price: number) => passMark(toWork(a, price), MONTHS).need

/** What the tool saves in a month at a score, after checking every result and paying the running cost. */
export const savesAt = (a: Answers, usable: number) => (a.tasks * ((usable / CASES) * a.minutes - checkOf(a)) * a.hourly) / 60 - a.running
/** Two digits are honest here. More would pretend to know. */
const round2 = (n: number) => {
  if (n <= 0) return 0
  const step = 10 ** Math.max(Math.floor(Math.log10(n)) - 1, 0)
  return Math.floor(n / step) * step
}
export const mostAt = (a: Answers, usable: number) => round2(savesAt(a, usable) * MONTHS)

export function brief(a: Answers, expected = EXPECTED): Brief {
  const work = workOf(a.work)
  const harm = harmOf(a.harm)
  const hours = (a.tasks * a.minutes) / 60
  const value = hours * a.hourly
  const mark20 = a.price === null ? null : passMark(toWork(a, a.price), MONTHS)
  const need = mark20?.need ?? null
  const most = mostAt(a, expected)
  const quoted = a.price !== null
  const tiny = value < SMALL && (!quoted || need === null || need > 10)
  const kind: Kind = tiny ? 'small' : !quoted ? (most > 0 ? 'budget' : 'no') : need === null ? 'no' : need >= 17 ? 'hard' : need >= 8 ? 'maybe' : 'likely'
  const paid = !quoted ? '' : a.price! > 0 && a.running > 0 ? `${euro(a.price!)} and ${euro(a.running)} a month` : a.price! > 0 ? euro(a.price!) : `${euro(a.running)} a month`
  const rented = a.running * MONTHS > (a.price ?? 0)
  const today = `This work costs you ${euro(value)} of time a month.`

  const [headline, why] = {
    small: ['Leave it. This is too small to buy AI for.', `${today} ${most > 0 ? `Even an AI that gets ${expected} of ${CASES} right would be worth only about ${euro(most)} to you over two years.` : 'Checking the results would take back what the AI saves.'} A good template costs nothing.`],
    no: quoted
      ? ['No. It costs too much for what it saves.', `${today} Even if all ${CASES} of ${CASES} results were right, ${paid} would not come back in two years.`]
      : ['No. Checking the results eats what you save.', `${today} At ${expected} right out of ${CASES}, there is nothing left to pay a supplier with.`],
    hard: ['Only if it gets almost everything right.', `${today} At ${paid}, it has to get ${need} of ${CASES} right to earn its price back in two years. Few tools do that on real work.`],
    maybe: ['It can pay off. Test it before you sign.', `${today} At ${paid}, it has to get ${need} of ${CASES} right to earn its price back in two years.`],
    likely: ['Good odds. Test it, then start small.', `${today} At ${paid}, ${need} right out of ${CASES} ${need === 1 ? 'is' : 'are'} enough to earn its price back in two years.`],
    budget: [`Worth it, up to about ${euro(most)}.`, `${today} If the AI gets ${expected} of ${CASES} right, you can pay that much once and still have it back in two years.`],
  }[kind]

  const mark = need ?? expected
  const steps: Brief['steps'] =
    kind === 'small'
      ? ['Write one good template for the version you do most often.', `Use it for a month and count the ${work.noun} where it saved time.`, 'Look at AI again when the volume is five times higher.']
      : [work.first, `Take your last ${CASES} ${work.noun}, in the order they came. Run them through the tool and count the ones you would use unchanged.`, harm.rule]
  const ask = [
    `Will you run our last ${CASES} ${work.noun} before we sign, and let us do the counting?`,
    work.ask,
    'What does it do when it is not sure? Show us a real example.',
    ...(need === null ? [] : [rented ? `Can we leave after the first month when fewer than ${need} of ${CASES} cases are usable?` : `Can the last payment wait until ${need} of ${CASES} new cases are usable?`]),
  ]
  return {
    kind, headline, why, need, clear: mark20?.clear ?? null, most, expected, hours, value, check: checkOf(a), steps, ask,
    stop: kind === 'small' ? 'Stop when making the template takes longer than the work.' : `Stop below ${mark} of ${CASES}. A result that needs a rewrite is only a miss. One that would have ${harm.would} without anyone noticing ends the test at once.`,
  }
}

/** What the reader learns after each answer, before the end. */
export const insight = {
  volume: (a: Answers) => {
    const day = a.tasks / 21
    return day >= 1 ? `About ${Math.round(day).toLocaleString('en-GB')} every working day.` : Math.round(21 / Math.max(a.tasks, 1)) <= 1 ? 'About one every working day.' : `About one every ${Math.round(21 / Math.max(a.tasks, 1))} working days.`
  },
  time: (a: Answers) => {
    const hours = (a.tasks * a.minutes) / 60
    return `That is ${num(hours)} hours a month, or ${euro(hours * a.hourly)} of time.`
  },
  cost: (a: Answers) => {
    if (a.price === null) return 'No problem. Then I will work out the most you should pay.'
    const hours = (a.price / MONTHS + a.running) / a.hourly
    return `It has to save you ${num(hours)} hours a month, just to earn that back in two years.`
  },
}

const LIMITS = { tasks: 1_000_000, minutes: 10_000, hourly: 10_000, price: 100_000_000, running: 10_000_000 } as const

/** The answers as a link. They sit behind the #, so they never reach the server or its logs. */
export function toHash(a: Answers): string {
  const q = new URLSearchParams({ work: a.work, tasks: `${a.tasks}`, minutes: `${a.minutes}`, hourly: `${a.hourly}`, price: a.price === null ? 'none' : `${a.price}`, running: `${a.running}`, harm: a.harm })
  if (a.check != null) q.set('check', `${a.check}`)
  return `#${q}`
}

export function fromHash(hash: string): Answers | null {
  const q = new URLSearchParams(hash.replace(/^#/, ''))
  const n = (key: keyof typeof LIMITS, zero = false) => {
    const v = Number(q.get(key) ?? (zero ? '0' : 'x'))
    return Number.isFinite(v) && (zero ? v >= 0 : v > 0) ? Math.min(v, LIMITS[key]) : null
  }
  const work = WORK.find((w) => w.id === q.get('work'))
  const harm = HARM.find((h) => h.id === q.get('harm'))
  const [tasks, minutes, hourly, running] = [n('tasks'), n('minutes'), n('hourly'), n('running', true)]
  const price = q.get('price') === 'none' ? null : n('price', true)
  if (!work || !harm || tasks === null || minutes === null || hourly === null || running === null) return null
  if (q.get('price') !== 'none' && price === null) return null
  const c = Number(q.get('check'))
  return { work: work.id, tasks, minutes, hourly, price, running, harm: harm.id, check: q.has('check') && Number.isFinite(c) && c >= 0 ? Math.min(c, minutes) : null }
}

/** A request prepared by an agent: which offer, and the times it chose. The person still checks and sends it. */
export function askFromHash(hash: string): { offer: string; at: string[] } | null {
  const q = new URLSearchParams(hash.replace(/^#/, ''))
  const offer = q.get('ask')
  return offer ? { offer, at: (q.get('at') ?? '').split(',').filter(Boolean).slice(0, 3) } : null
}

const given = (a: Answers) => {
  const w = workOf(a.work)
  return [
    `- Work: ${w.label.toLowerCase()}, ${num(a.tasks)} a month`,
    `- Time: ${num(a.minutes)} minutes each, ${euro(a.hourly)} an hour`,
    `- Price: ${a.price === null ? 'no quote yet' : `${euro(a.price)} once, ${euro(a.running)} a month`}`,
    `- If it gets one wrong: ${harmOf(a.harm).label.toLowerCase()}`,
  ]
}

/** The brief as a document to keep or forward. */
export function toMarkdown(a: Answers, b: Brief = brief(a)): string {
  return [
    `# ${b.headline}`, '', b.why, '',
    '## The numbers', ...given(a),
    ...(b.need !== null ? [`- It has to get ${b.need} of ${CASES} right to pay for itself in two years${b.clear && b.clear > b.need ? `. From ${b.clear} you can be fairly sure` : ''}`] : []),
    ...(b.kind !== 'small' ? [`- The most to pay once${a.running > 0 ? `, on top of ${euro(a.running)} a month` : ''}: ${euro(b.most)}, if ${b.expected} of ${CASES} are right`] : []),
    `- Assumed: ${num(b.check)} minutes to check each result, for the full two years`, '',
    '## Do this first', ...b.steps.map((s, i) => `${i + 1}. ${s}`), '',
    ...(b.kind === 'small' ? [] : ['## Ask the supplier', ...b.ask.map((q) => `- ${q}`), '']),
    '## When to stop', b.stop, '',
    'Made with frankx.ai/decide',
  ].join('\n')
}

/** Short enough to travel with a request. */
export const toSummary = (a: Answers, b: Brief = brief(a)) => [`Decision brief: ${b.headline}`, b.why, ...given(a), `Stop rule: ${b.stop}`].join('\n').slice(0, 1400)

/** Hands the brief to the reader's own AI assistant. */
export const toPrompt = (a: Answers, b: Brief = brief(a)) =>
  `I am deciding whether to pay for an AI tool. Below is a decision brief with my numbers. Help me carry it out: ask me for my last ${CASES} cases, set up a simple table to mark each result as usable, needs a rewrite or harmful, and tell me when I have reached the stop rule. Do not change the pass mark after we start.\n\n${toMarkdown(a, b)}`
