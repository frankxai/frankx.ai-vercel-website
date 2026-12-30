/**
 * Finds the dates, times, amounts and numbers in a sentence and gives each one a comparable key.
 *
 * Comparing keys instead of characters is what keeps "€30" from matching "€30,000", and lets
 * "€30k" match "€30,000". English, with German day and month names.
 */

export type Detail = { text: string; key: string; time: boolean; start: number; end: number }

const DAY_NAMES = [
  ['Monday', 'Mon', 'Montag'],
  ['Tuesday', 'Tues', 'Tue', 'Dienstag'],
  ['Wednesday', 'Wed', 'Mittwoch'],
  ['Thursday', 'Thurs', 'Thur', 'Thu', 'Donnerstag'],
  ['Friday', 'Fri', 'Freitag'],
  ['Saturday', 'Sat', 'Samstag'],
  ['Sunday', 'Sun', 'Sonntag'],
]
const MONTH_NAMES = [
  ['January', 'Jan', 'Januar'],
  ['February', 'Feb', 'Februar'],
  ['March', 'Mar', 'März'],
  ['April', 'Apr'],
  ['May', 'Mai'],
  ['June', 'Jun', 'Juni'],
  ['July', 'Jul', 'Juli'],
  ['August', 'Aug'],
  ['September', 'Sept', 'Sep'],
  ['October', 'Oct', 'Oktober'],
  ['November', 'Nov'],
  ['December', 'Dec', 'Dezember'],
]

const byName = (table: string[][]) => new Map(table.flatMap((names, i) => names.map((n) => [n.toLowerCase(), i + 1] as const)))
const DAYS = byName(DAY_NAMES)
const MONTHS = byName(MONTH_NAMES)
/** Capitalised or upper case, and lower case too when the word means nothing else. */
const spellings = (table: string[][]) =>
  table
    .flat()
    .flatMap((n) => [n, n.toUpperCase(), ...(n.length > 5 ? [n.toLowerCase()] : [])])
    .sort((a, b) => b.length - a.length)
    .join('|')
const DAY = spellings(DAY_NAMES)
const MONTH = spellings(MONTH_NAMES)

const CURRENCY: Record<string, string> = { '€': 'eur', eur: 'eur', euro: 'eur', euros: 'eur', $: 'usd', usd: 'usd', dollar: 'usd', dollars: 'usd', '£': 'gbp', gbp: 'gbp', pound: 'gbp', pounds: 'gbp', chf: 'chf' }
const TIMES: Record<string, number> = { k: 1e3, thousand: 1e3, m: 1e6, mn: 1e6, million: 1e6, bn: 1e9, billion: 1e9, hundred: 100 }
const SMALL = 'zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen'.split('|')
const TENS = 'twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety'.split('|')
const NUMBER_WORD = [...SMALL, ...TENS, 'hundred', 'thousand', 'million', 'billion'].join('|')

const NUM = String.raw`\d+(?:[.,]\d+)*`
const MULT = 'k|mn|m|bn|million|billion|thousand|hundred'
const UNIT = String.raw`(?:€|\$|£|(?:euros?|eur|usd|dollars?|gbp|pounds?|chf)(?![\p{L}]))`
const OPEN = String.raw`(?<![\p{L}\p{N}.,])`
const CLOSE = String.raw`(?![\p{L}\p{N}]|[.,]\d)`

export function readNumber(raw: string): number {
  const last = Math.max(raw.lastIndexOf('.'), raw.lastIndexOf(','))
  if (last === -1) return Number(raw)
  const mixed = raw.includes('.') && raw.includes(',')
  const grouped = /^\d{1,3}([.,])\d{3}(?:\1\d{3})*$/.test(raw)
  if (grouped && !mixed) return Number(raw.replace(/[.,]/g, ''))
  return Number(`${raw.slice(0, last).replace(/[.,]/g, '')}.${raw.slice(last + 1)}`)
}

function readWords(raw: string): number {
  let total = 0
  let part = 0
  for (const w of raw.toLowerCase().split(/[\s-]+/)) {
    if (SMALL.includes(w)) part += SMALL.indexOf(w)
    else if (TENS.includes(w)) part += (TENS.indexOf(w) + 2) * 10
    else if (w === 'hundred') part = (part || 1) * 100
    else if (TIMES[w]) {
      total += (part || 1) * TIMES[w]
      part = 0
    }
  }
  return total + part
}

const tidy = (n: number) => String(Number(n.toPrecision(12)))
const scaled = (num: string, mult?: string) => tidy(readNumber(num) * (mult ? TIMES[mult.toLowerCase()] : 1))
const two = (n: number | string) => String(n).padStart(2, '0')
const dateKeys = (month: number, day: string, year?: string) => [`date:${two(month)}-${two(day)}`, ...(year ? [`year:${year}`] : [])]

type Rule = { re: RegExp; time: boolean; keys: (m: RegExpMatchArray) => string[] | null }

/** In order: a longer reading claims its characters before a shorter one can. */
const RULES: readonly Rule[] = [
  { re: /(?<!\d)(\d{4})-(\d{1,2})-(\d{1,2})(?!\d)/g, time: true, keys: (m) => dateKeys(Number(m[2]), m[3], m[1]) },
  { re: /(?<!\d)\d{1,2}[./]\d{1,2}[./]\d{2,4}(?!\d)/g, time: true, keys: (m) => [`date:${m[0].replace(/\./g, '/')}`] },
  {
    re: new RegExp(String.raw`(?<![\d.,])(\d{1,2})(?:st|nd|rd|th|\.)?\s+(?:of\s+)?(${MONTH})(?![\p{L}])(?:\.?,?\s+(\d{4})(?!\d))?`, 'gu'),
    time: true,
    keys: (m) => dateKeys(MONTHS.get(m[2].toLowerCase())!, m[1], m[3]),
  },
  {
    re: new RegExp(String.raw`(?<![\p{L}])(${MONTH})\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?![\p{L}\d]|[.,:]\d)(?:,?\s+(\d{4})(?!\d))?`, 'gu'),
    time: true,
    keys: (m) => dateKeys(MONTHS.get(m[1].toLowerCase())!, m[2], m[3]),
  },
  {
    re: new RegExp(String.raw`(€|\$|£|(?<![\p{L}])(?:EUR|USD|GBP|CHF))\s?(${NUM})(?:\s?(${MULT})(?![\p{L}]))?`, 'giu'),
    time: false,
    keys: (m) => [`${CURRENCY[m[1].toLowerCase()]}:${scaled(m[2], m[3])}`],
  },
  {
    re: new RegExp(String.raw`${OPEN}(${NUM})(?:\s?(${MULT})(?![\p{L}]))?\s?(${UNIT})`, 'giu'),
    time: false,
    keys: (m) => [`${CURRENCY[m[3].toLowerCase()]}:${scaled(m[1], m[2])}`],
  },
  { re: new RegExp(String.raw`${OPEN}(${NUM})\s?(?:%|per\s?cent(?![\p{L}]))`, 'giu'), time: false, keys: (m) => [`pct:${scaled(m[1])}`] },
  {
    re: /(?<![\p{L}\p{N}.,])(\d{1,2})(?:[:.](\d{2}))?\s?([ap])\.?m\b/giu,
    time: true,
    keys: (m) => [`time:${two((Number(m[1]) % 12) + (m[3].toLowerCase() === 'p' ? 12 : 0))}:${m[2] ?? '00'}`],
  },
  { re: /(?<![\p{N}:])([01]?\d|2[0-3]):([0-5]\d)(?![\p{N}:])/gu, time: true, keys: (m) => [`time:${two(m[1])}:${m[2]}`] },
  { re: /\b(?:noon|midday|midnight)\b/gi, time: true, keys: (m) => [`time:${/midnight/i.test(m[0]) ? '00' : '12'}:00`] },
  { re: /\b(?:Q[1-4]|H[12])\b/g, time: true, keys: (m) => [`part:${m[0]}`] },
  { re: new RegExp(String.raw`(?<![\p{L}])(${DAY})(?![\p{L}])`, 'gu'), time: true, keys: (m) => [`day:${DAYS.get(m[1].toLowerCase())}`] },
  {
    // "May I call you" is not a month.
    re: new RegExp(String.raw`(?<![\p{L}])(${MONTH})(?![\p{L}])(?!\s+(?:I|we|you|they|he|she|it)\b)`, 'gu'),
    time: true,
    keys: (m) => [`month:${two(MONTHS.get(m[1].toLowerCase())!)}`],
  },
  {
    re: /\b(?:today|tonight|tomorrow|(?:(?:by|at)\s+)?(?:the\s+)?end\s+of\s+(?:the\s+|this\s+|next\s+)?(?:day|week|month|quarter|year)|(?:this|next)\s+(?:morning|afternoon|evening|week|weekend|month|quarter|year|spring|summer|autumn|fall|winter)|eod|eow|eom|cob|asap|christmas|easter|new year)\b/gi,
    time: true,
    keys: (m) => [`when:${m[0].toLowerCase().replace(/^(?:by|at)\s+/, '').replace(/\bthe\s+/g, '').replace(/\s+/g, ' ')}`],
  },
  {
    re: new RegExp(String.raw`(?<![\p{L}-])((?:${NUMBER_WORD})(?:[\s-]+(?:${NUMBER_WORD}))*)(?![\p{L}])(?:\s+(${UNIT}))?`, 'giu'),
    time: false,
    // "One" alone is rarely a quantity.
    keys: (m) => (/^one$/i.test(m[1]) && !m[2] ? null : [`${m[2] ? CURRENCY[m[2].toLowerCase()] : 'num'}:${tidy(readWords(m[1]))}`]),
  },
  { re: new RegExp(String.raw`${OPEN}(${NUM})(?:\s?(${MULT})|st|nd|rd|th)?${CLOSE}`, 'giu'), time: false, keys: (m) => [`num:${scaled(m[1], m[2])}`] },
]

export function findDetails(text: string): Detail[] {
  const found: Detail[] = []
  let rest = text
  for (const rule of RULES) {
    for (const m of rest.matchAll(rule.re)) {
      const keys = rule.keys(m)
      if (!keys) continue
      const start = m.index
      const end = start + m[0].length
      for (const key of keys) found.push({ text: m[0].trim(), key, time: rule.time, start, end })
      rest = rest.slice(0, start) + '\u0000'.repeat(m[0].length) + rest.slice(end)
    }
  }
  return found.sort((a, b) => a.start - b.start)
}
