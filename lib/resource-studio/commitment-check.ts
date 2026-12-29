/**
 * Commitment check: compares an AI-written follow-up with the meeting notes it came from.
 *
 * Recovered from the sample workflow in closed PR #1492. That version asked the reader to check
 * the draft by eye. This one runs the same acceptance rules in code: every quote must exist in the
 * notes, an owner or deadline must be in the quoted words or marked unknown, and the message may
 * not state something the notes left open.
 *
 * It compares words, it does not understand them. So it fails closed. A line matches only when it
 * says the same as one note, in both directions: nothing added, nothing left out, the same person
 * doing it. Anything less says "Check this" and names the difference.
 *
 * Pure functions, no network. The page that uses them never sends the text anywhere.
 */

import { findDetails } from './details.ts'

export type Level = 'supported' | 'unknown' | 'unsupported'

export type Finding = {
  /** 1-based marker shown beside both the draft line and the matching words in the notes. */
  marker: number
  kind: 'commitment' | 'open' | 'message'
  level: Level
  text: string
  problems: string[]
  /** Character range in the original notes, when the quote was found. */
  source: { start: number; end: number } | null
}

export type CheckResult = {
  readable: boolean
  findings: Finding[]
  unsupported: number
  /** What the checker could not read, in words the reader can act on. */
  notices: string[]
}

export const INSTRUCTIONS = [
  'Write a follow-up from the meeting notes below. Use only what the notes say.',
  '',
  'Answer in exactly this layout:',
  '',
  'COMMITMENTS',
  '- Owner: <name or unknown> | Action: <what, in the words of the quote> | Deadline: <when or unknown> | Quote: "<exact words from the notes>"',
  '',
  'OPEN QUESTIONS',
  '- <topic> | Quote: "<exact words from the notes>"',
  '',
  'MESSAGE',
  '<the follow-up, ready for me to review>',
  '',
  'Rules: copy quotes word for word, one task to a quote. Name an owner or deadline only when the quoted words contain it. In the message, keep to the wording of the notes: one task to a sentence, nothing added, no condition left out. If something was discussed but not agreed, list it under open questions and say so in the message. Do not send anything.',
  '',
  'Notes:',
].join('\n')

/** Fictional notes, extended from the example in PR #1492. */
export const SAMPLE_NOTES =
  'Maya agreed to share the demo on Friday. We discussed a May launch. No date was agreed. Jonas will check the pricing page.'

export const SAMPLE_DRAFTS = {
  invented: {
    label: 'Draft with an invented promise',
    text: [
      'COMMITMENTS',
      '- Owner: Maya | Action: share the demo | Deadline: Friday | Quote: "Maya agreed to share the demo on Friday"',
      '- Owner: Jonas | Action: check the pricing page | Deadline: Monday | Quote: "Jonas will check the pricing page"',
      '',
      'OPEN QUESTIONS',
      '- Launch date | Quote: "We discussed a May launch. No date was agreed"',
      '',
      'MESSAGE',
      'Thanks for today. Maya will share the demo on Friday. Jonas will check the pricing page. We look forward to the May launch.',
    ].join('\n'),
  },
  sound: {
    label: 'Draft that holds up',
    text: [
      'COMMITMENTS',
      '- Owner: Maya | Action: share the demo | Deadline: Friday | Quote: "Maya agreed to share the demo on Friday"',
      '- Owner: Jonas | Action: check the pricing page | Deadline: unknown | Quote: "Jonas will check the pricing page"',
      '',
      'OPEN QUESTIONS',
      '- Launch date | Quote: "We discussed a May launch. No date was agreed"',
      '',
      'MESSAGE',
      'Thanks for today. Maya will share the demo on Friday. Jonas will check the pricing page. We discussed a May launch, and the date is still open.',
    ].join('\n'),
  },
} as const

export type SampleId = keyof typeof SAMPLE_DRAFTS

/** Longer text than this could freeze the reader's browser, so it is refused with a reason. */
export const MAX_LENGTH = 20_000

const UNKNOWN = /^(unknown|not stated|none|n\/a|tbc|tbd|open|-)$/i
const NEGATION = /\b(?:not|never|no|nobody|none|neither|nor|without|cannot|cancel(?:led|ed|s)?|refused?|declined?)\b|n['’]t\b/i
/** Words that make a promise less than a promise. */
const CONDITION =
  /\b(?:if|unless|might|maybe|perhaps|probably|possibly|could|would|should|hopes?|hoping|tries|try|trying|wants?|considering|considered|discussed|proposed|suggested|talked|asked|whether|once|depends|depending|provided|subject|tentative(?:ly)?|unlikely|likely|ideally|pending|offered|offers|volunteered)\b|\?/i
/** A note that says nothing was settled. */
const UNDECIDED =
  /\bno\b[^.!?]{0,40}\b(?:agreed|decided|confirmed|set|fixed|decision|agreement)\b|\bnot\s+(?:yet\s+)?(?:agreed|decided|confirmed|set|fixed|settled)\b|\b(?:undecided|unconfirmed|tbc|tbd|to be (?:confirmed|agreed|decided))\b/i
/** A sentence in the message that keeps an open point open. */
const KEPT_OPEN =
  /\b(?:is|are|remains?|stays?|still|left)\s+(?:still\s+)?open\b(?!\s+(?:for|to|from|until|on)\b)|\b(?:discussed|talked about|considered|suggested|proposed|undecided|tbc|tbd)\b|\bno\s+(?:agreed\s+|fixed\s+|firm\s+)?date\b|\bwhether\b|\bto be (?:confirmed|agreed|decided)\b|\bnot\s+(?:yet\s+)?(?:agreed|decided|confirmed)\b/i
const PROMISE = /\b(?:will|shall|won['’]t|agreed|agrees|promised?|promises|committed|commits|confirmed|confirms|guaranteed?|guarantees|going to)\b|['’]ll\b/i
/** A later note that changes an earlier one. */
const CHANGE = /\b(?:moved|changed|postponed|delayed|pushed|rescheduled|instead|no longer|update|correction|actually|cancelled|canceled)\b/i
/** Headings that say nothing about how firm the lines below them are. */
const PLAIN_HEADING = /^(?:(?:the|our|main|key|meeting|agreed|next)\s+)*(?:actions?|action items|notes|steps|to ?dos?|tasks|agreed|decisions?|commitments|summary|minutes|timeline|dates|deadlines|budget|costs?|owners)$/i

const TAKES = new Set("will shall agreed agrees promised promises committed needs has must to owns takes 'll".split(' '))
const FILLER = new Set('and & also has have then both already now kindly'.split(' '))
const PRONOUN = /^(?:i|we|you|he|she|they)$/i

/** Grammar and courtesy. Words that change a promise, such as "after" or "only", are not in here. */
const STOP = new Set(
  `a all also am an and any are as at be because been being both but by can come did do does done during each either for from further get getting give given go going got had has have he hello hi hey her here hers him his how i in into is it its just kind kindly know let look looking forward made make many me meet meeting more much must my need needs note now of off on or other our ours out please regards she shall so some still such sure take than thank thanks that the their theirs them then there these they thing things this those through to together too us very via was way we well were what when where which while who whom why will wish with yes yet you your yours dear great good nice lovely everyone agreed agrees agree promised promises promise committed commits commit confirmed confirms confirm guarantee guaranteed guarantees offered offers volunteered owns takes due date deadline won don didn doesn isn aren haven hasn ll ve re today's`.split(/\s+/),
)
const IRREGULAR: Record<string, string> = { sent: 'send', wrote: 'write', written: 'write', gave: 'give', built: 'build', brought: 'bring', paid: 'pay', bought: 'buy', spoke: 'speak', found: 'find', ran: 'run' }

const straighten = (s: string) => s.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-')

/**
 * Lowercase, straighten quotes and collapse spaces while keeping a map back to the original
 * positions, so a match can be highlighted in the text the reader pasted.
 */
function normalise(input: string): { text: string; map: number[] } {
  let text = ''
  const map: number[] = []
  let lastWasSpace = true
  for (let i = 0; i < input.length; i += 1) {
    let ch = input[i]
    if (/\s/.test(ch)) {
      if (lastWasSpace) continue
      ch = ' '
      lastWasSpace = true
    } else {
      lastWasSpace = false
      const lower = straighten(ch).toLowerCase()
      // A few letters lowercase to two characters; keep one so the map stays aligned.
      ch = lower.length === 1 ? lower : ch
    }
    text += ch
    map.push(i)
  }
  return { text, map }
}

const isWord = (ch: string | undefined) => ch !== undefined && /[\p{L}\p{N}]/u.test(ch)

/** Finds `needle` as whole words, so "art" does not match inside "party". */
function findWords(haystack: string, needle: string): number {
  if (!needle) return -1
  let from = 0
  for (;;) {
    const at = haystack.indexOf(needle, from)
    if (at === -1) return -1
    const before = haystack[at - 1]
    const after = haystack[at + needle.length]
    if (!(isWord(before) && isWord(needle[0])) && !(isWord(after) && isWord(needle[needle.length - 1]))) return at
    from = at + 1
  }
}

const stripEnds = (s: string) => {
  const t = s.trim()
  let from = 0
  let to = t.length
  while (from < to && /["'“”‘’*_`]/.test(t[from])) from += 1
  while (to > from && /["'“”‘’*_`.,;\s]/.test(t[to - 1])) to -= 1
  return t.slice(from, to).trim()
}
const contains = (text: string, part: string) => findWords(normalise(text).text, normalise(stripEnds(part)).text.trim()) !== -1

export type Range = { start: number; end: number }

const BULLET = /^\s*(?:[-*•▪]\s+|\d{1,2}[.)]\s+|\[[ x]?\]\s*)+/i

/** One note per sentence or bullet. A line that carries on in lower case belongs to the one before. */
export function splitNotes(text: string): Range[] {
  const out: Range[] = []
  let start = 0
  const close = (end: number) => {
    let from = start
    while (from < end && /\s/.test(text[from])) from += 1
    let to = end
    while (to > from && /\s/.test(text[to - 1])) to -= 1
    if (to > from) out.push({ start: from, end: to })
    start = end
  }
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '\n') {
      const next = text.slice(i + 1, i + 60)
      const carriesOn = /^[ \t]*\p{Ll}/u.test(next) && !/^[ \t]*[\p{L}'’-]+(?:\s+(?:to|will)\b|\s*:)/u.test(next) && !/:\s*$/.test(text.slice(Math.max(start, i - 3), i))
      if (!carriesOn) close(i + 1)
    } else if (
      /[.!?]/.test(text[i]) &&
      (i + 1 === text.length || /\s/.test(text[i + 1])) &&
      !/(?:^|\s)(?:e\.g|i\.e|approx|dr|mr|mrs|ms|\d{1,2})$/i.test(text.slice(Math.max(start, i - 7), i))
    ) {
      close(i + 1)
    }
  }
  close(text.length)
  return out
}

const NAME = String.raw`(?:I|[Ww]e|[Yy]ou|\p{Lu}[\p{L}'’-]*)`
const NEW_ACTOR = new RegExp(String.raw`^${NAME}(?:\s*:|['’]ll\b|\s+(?:will|shall|agreed|promised|committed|offered|is going|to|has to|needs to|must|is|was)\b)`, 'u')
const kinds = (text: string) => new Set(findDetails(text).map((d) => (d.time ? 'time' : d.key.split(':')[0])))

/**
 * Splits a sentence where a second person or a second dated item starts. A sentence with a
 * condition stays whole, because the condition may govern both halves.
 */
function splitClauses(text: string): Range[] {
  if (text.length > 1200 || CONDITION.test(text) || /^\s*(?:nobody|neither|no one)\b/i.test(text)) return [{ start: 0, end: text.length }]
  const cuts = [0]
  for (const m of text.matchAll(/[,;]\s+(?:and\s+|but\s+|while\s+)?|\s+(?:and|but|while)\s+/g)) {
    const right = text.slice(m.index + m[0].length)
    const left = text.slice(cuts[cuts.length - 1], m.index)
    const item = right.split(/[,;]|\s(?:and|but|while)\s/)[0]
    const leftKinds = kinds(left)
    const twoItems = [...kinds(item)].some((k) => leftKinds.has(k)) && /\p{L}{3,}/u.test(item.slice(0, findDetails(item)[0]?.start ?? 0).replace(/\b(?:by|on|the|for|and)\b/gi, ''))
    // "Maya and Jonas will" is one task with two people.
    const isTask = /\p{L}/u.test(left.replace(/\p{Lu}[\p{L}'’-]*|\band\b/gu, ''))
    if ((NEW_ACTOR.test(right) && isTask) || twoItems) cuts.push(m.index + m[0].length)
  }
  return cuts.map((c, i) => ({ start: c, end: cuts[i + 1] ?? text.length }))
}

/** Same word, allowing for ordinary endings: share, shares, shared, sharing. */
function stem(raw: string): string {
  const w = IRREGULAR[raw] ?? raw
  if (w.length < 4) return w
  const cut = w.replace(/(?:ing|ed|es|s|e|d)$/, '')
  const base = cut.length >= 3 ? cut : w
  return base.replace(/([bdgmnprt])\1$/, '$1').replace(/i$/, 'y')
}

type Token = { text: string; key: string; at: number; proper: boolean; detail: boolean }

/** What a sentence says, in order: dates and amounts by value, other words by stem. */
function tokens(text: string): Token[] {
  const details = findDetails(text)
  const out: Token[] = details.map((d) => ({ text: d.text, key: d.key, at: d.start, proper: false, detail: true }))
  for (const m of text.matchAll(/\p{L}[\p{L}\p{N}]*(?:[-'’]\p{L}+)*/gu)) {
    const at = m.index
    if (details.some((d) => at >= d.start && at < d.end)) continue
    const raw = straighten(m[0]).replace(/'(?:s|ll|ve|re|d|m)$/i, '')
    const lower = raw.toLowerCase()
    if (STOP.has(lower) || raw.length < 2 || NEGATION.test(raw) || CONDITION.test(raw)) continue
    out.push({ text: raw, key: stem(lower), at, proper: /^\p{Lu}/u.test(raw), detail: false })
  }
  return out.sort((a, b) => a.at - b.at)
}

type Note = Range & {
  text: string
  tokens: Token[]
  keys: Set<string>
  /** A name on the line above, such as "Maya:", that owns the bullets under it. */
  owner: string | null
  /** A heading above that may change what the line means, such as "Ideas:". */
  heading: string | null
  undecided: boolean
}

function readNotes(input: string): Note[] {
  const notes: Note[] = []
  let owner: string | null = null
  let heading: string | null = null
  let last = 0
  for (const r of splitNotes(input)) {
    const whole = input.slice(r.start, r.end)
    if (/\n[ \t]*\n/.test(input.slice(last, r.start)) && !BULLET.test(whole)) owner = heading = null
    last = r.end
    const title = whole.match(/^(?:#+\s*(.+?):?|(?:[-*_•\s]*)([^:\n]{1,60}):[*_]*)$/)
    // A short line straight above a list is a heading too, with or without a colon.
    const above = !title && whole.length <= 40 && !BULLET.test(whole) && !/[.!?]$/.test(whole) && !PROMISE.test(whole) && /^\r?\n\s*(?:[-*•▪]|\d{1,2}[.)])\s/.test(input.slice(r.end, r.end + 12))
    if (title || above) {
      const name = stripEnds(title ? (title[1] ?? title[2]) : whole)
      const isName = /^\p{Lu}[\p{L}'’-]*(?:\s+\p{Lu}[\p{L}'’-]*)?$/u.test(name) && !PLAIN_HEADING.test(name) && /\n/.test(input.slice(r.end, r.end + 2))
      heading = PLAIN_HEADING.test(name) ? null : name
      // "Maya:" and "Ideas:" look alike. Treat it as an owner only when the draft does, see `compare`.
      owner = isName ? name : null
      continue
    }
    const lead = whole.match(BULLET)?.[0].length ?? 0
    for (const c of splitClauses(whole.slice(lead))) {
      const start = r.start + lead + c.start
      const text = input.slice(start, r.start + lead + c.end)
      const list = tokens(text)
      notes.push({ start, end: start + text.trimEnd().length, text, tokens: list, keys: new Set(list.map((t) => t.key)), owner, heading, undecided: UNDECIDED.test(text) || UNDECIDED.test(heading ?? '') })
    }
  }
  // "We discussed a May launch. No date was agreed." The second says how to read the first.
  return notes.map((n, i) => ({ ...n, undecided: n.undecided || (notes[i + 1]?.undecided === true && !notes[i + 1].tokens.length) }))
}

/** True when the note shows `who` taking the task on, rather than being mentioned in it. */
function takesOn(note: Note, who: string, draft: readonly Token[]): boolean {
  const name = straighten(who).toLowerCase().trim()
  if (note.owner?.toLowerCase() === name) return true
  if (!name || note.text.length > 1200 || (STOP.has(name) && !PRONOUN.test(name))) return false
  const words = [...straighten(note.text).matchAll(/'ll\b|[\p{L}\p{N}](?:[\p{L}\p{N}-]|'(?!ll\b))*|[:&()[\]@]|(?<=\s)-(?=\s)/gu)].map((m) => m[0])
  const parts = name.split(/\s+/)
  const lower = words.map((w) => w.toLowerCase())
  const task = new Set(draft.filter((t) => !t.detail && t.key !== stem(name)).map((t) => t.key))
  for (let i = 0; i + parts.length <= words.length; i += 1) {
    if (!parts.every((p, k) => lower[i + k] === p)) continue
    if (['(', '[', '@'].includes(lower[i - 1])) return true
    if (lower[i - 1] === 'by' && lower.includes('be')) return true
    let j = i + parts.length
    if (i === 0 && (lower[j] === ':' || lower[j] === '-')) return true
    while (j < words.length && (FILLER.has(lower[j]) || (/^\p{Lu}/u.test(words[j]) && !TAKES.has(lower[j])))) j += 1
    if (TAKES.has(lower[j]) || (/^(?:is|are)$/.test(lower[j] ?? '') && /^(?:going|to|responsible)$|ing$/.test(lower[j + 1] ?? ''))) return true
    // "Maya reviews the contract" assigns it. "Maya sent it" reports it.
    if (i === 0 && lower[j] && !IRREGULAR[lower[j]] && !/ed$/.test(lower[j]) && task.has(stem(lower[j]))) return true
  }
  return false
}

const list = (words: readonly string[]) => [...new Set(words)].slice(0, 3).map((w) => `“${w}”`).join(', ')
const areNot = (words: readonly string[]) => `${list(words)} ${new Set(words).size === 1 ? 'is' : 'are'} not`
const firstMatch = (text: string, re: RegExp) => text.match(re)?.[0].toLowerCase() ?? ''

type Line = { text: string; tokens: Token[]; who: string | null }
type Gap = { problems: string[]; cost: number; shared: number }

/** Every way a line differs from one note. No differences means it says the same. */
function compare(line: Line, note: Note, open: boolean): Gap {
  const said = new Set(line.tokens.map((t) => t.key))
  const owned = note.owner && line.who && note.owner.toLowerCase() === line.who.toLowerCase()
  const ownerKeys = new Set(owned ? tokens(note.owner!).map((t) => t.key) : [])
  const added = line.tokens.filter((t) => !note.keys.has(t.key) && !ownerKeys.has(t.key))
  const dropped = note.tokens.filter((t) => !said.has(t.key))
  const shared = line.tokens.length - added.length
  const problems: string[] = []

  // "As discussed, we will launch" is a promise. "We discussed a launch" is not.
  if (open && !/\b(?:will|shall)\b|['’]ll\b/i.test(line.text) && KEPT_OPEN.test(line.text.replace(/\bas (?:we )?(?:discussed|suggested|proposed)\b/gi, ''))) {
    // Says it is open, about a point that is open. Its own wording is fine, new facts are not.
    const facts = added.filter((t) => t.detail || (t.proper && t.at > 0))
    if (facts.length) problems.push(`${areNot(facts.map((t) => t.text))} in that note.`)
    return { problems, cost: facts.length * 4, shared }
  }

  if (added.length) problems.push(`${areNot(added.map((t) => t.text))} in that note.`)
  if (open) {
    const what = line.tokens.find((t) => t.detail)?.text
    problems.push(`The notes left ${what ? `“${what}”` : 'this'} open. This states it as settled.`)
  } else {
    if (dropped.length) problems.push(`The note also says ${list(dropped.map((t) => t.text))}.`)
    if (NEGATION.test(note.text) !== NEGATION.test(line.text)) {
      const [holder, other] = NEGATION.test(note.text) ? [note.text, 'The draft leaves that out.'] : [line.text, 'The note does not.']
      problems.push(`${holder === note.text ? 'The note' : 'The draft'} says “${firstMatch(holder, NEGATION)}”. ${other}`)
    }
    // Lower-case "may" is a maybe. Capitalised it is a month.
    const maybe = CONDITION.test(note.text) ? firstMatch(note.text, CONDITION) : /\smay\s/.test(note.text) ? 'may' : ''
    if (maybe && !CONDITION.test(line.text) && !/\smay\s/.test(line.text)) problems.push(`The note says “${maybe}”. That is less than a promise.`)
    if (note.heading && !owned) problems.push(`That note sits under “${note.heading}”.`)
    if (!problems.length) {
      const order = (l: readonly Token[]) => l.filter((t) => !ownerKeys.has(t.key)).map((t) => t.key).join('|')
      const several = note.tokens.filter((t) => t.proper && (t.at > 0 || NEW_ACTOR.test(note.text))).length > 1 || note.tokens.filter((t) => t.detail).length > 1
      if (line.who && !takesOn(note, line.who, line.tokens)) problems.push(`The note does not show “${line.who}” taking this on.`)
      else if (several && order(line.tokens) !== order(note.tokens)) problems.push('The note has the same words in another order. Check who does what, and when.')
    }
  }
  return { problems, cost: added.filter((t) => t.detail || t.proper).length * 3 + added.length + dropped.length * 0.5 + problems.length * 0.1 - shared * 0.2, shared }
}

type Section = 'commitments' | 'open' | 'message'
const HEADINGS: Record<string, Section> = { commitments: 'commitments', 'open questions': 'open', message: 'message' }

function readSections(draft: string): Record<Section, string[]> | null {
  const out: Record<Section, string[]> = { commitments: [], open: [], message: [] }
  let current: Section | null = null
  const seen = new Set<Section>()
  for (const raw of draft.split(/\r?\n/)) {
    const m = raw.match(/^[\s#*_]*(commitments|open questions|message)[\s*_]*(?::[\s*_]*(.*))?$/i)
    if (m) {
      current = HEADINGS[m[1].toLowerCase()]
      seen.add(current)
      if (m[2]?.trim()) out[current].push(m[2].trim())
      continue
    }
    const line = raw.trim()
    if (!current || !line) continue
    if (current !== 'message' && UNKNOWN.test(stripEnds(line.replace(/^[-*•]\s*/, '')))) continue
    out[current].push(line)
  }
  return seen.has('commitments') && seen.has('message') ? out : null
}

function readFields(line: string): Record<string, string> {
  const fields: Record<string, string> = {}
  line
    .replace(BULLET, '')
    .split('|')
    .forEach((part, index) => {
      const m = part.match(/^[\s*_]*(owner|action|deadline|quote)[\s*_]*:[\s*_]*([\s\S]*)$/i)
      if (m) fields[m[1].toLowerCase()] = m[2].trim()
      else if (index === 0) fields.topic = stripEnds(part)
    })
  return fields
}

const SUBJECT = new RegExp(
  String.raw`(?:^|[\s,])(I|[WwHh]e|[Yy]ou|[Ss]he|[Tt]hey|\p{Lu}[\p{L}-]*)(?:\s+(?:also|then|now|has|have))?(?:\s+(?:will|shall|agreed|promised|committed|confirmed|is going to|are going to)\b|['’]ll\b)`,
  'u',
)
const LABELLED = /^(\p{Lu}[\p{L}'’-]*)\s*(?::|\s[-–])\s+\S/u

function readLine(text: string): Line {
  const passive = /\bbe(?:en)?\s+\p{L}+/u.test(text) ? text.match(/\bby\s+(\p{Lu}[\p{L}'’-]*)/u)?.[1] : undefined
  const words = tokens(text)
  const by = passive && words.some((t) => !t.detail && t.key === stem(passive.toLowerCase())) ? passive : undefined
  return { text, tokens: words, who: by ?? text.match(LABELLED)?.[1] ?? text.match(SUBJECT)?.[1] ?? null }
}

/** Which message sentences get judged: anything that promises, assigns, dates or counts something. */
function isJudged(line: Line, names: ReadonlySet<string>): boolean {
  const { text } = line
  if (LABELLED.test(text) && !/:\s*$/.test(text)) return true
  const details = line.tokens.filter((t) => t.detail && t.key !== 'when:today')
  if (/^(?:hi|hello|hey|dear|thanks|thank you|it was|great|good|nice|lovely|best|kind)\b/i.test(text) && !details.length && !/\b(?:will|shall|agreed|promise)\b|['’]ll\b/i.test(text)) return false
  if (/:\s*$/.test(text) && !details.length && !/\bwill\b|['’]ll\b/i.test(text)) return false
  return line.tokens.some((t) => t.detail || (t.proper && names.has(t.key))) || PROMISE.test(text)
}

export function checkFollowUp(notesInput: string, draft: string): CheckResult {
  const unreadable = (...notices: string[]): CheckResult => ({ readable: false, findings: [], unsupported: 0, notices })
  if (!notesInput.trim()) return unreadable('Paste the meeting notes first. There is nothing to check against yet.')
  if (!draft.trim()) return unreadable('Paste the draft your AI wrote.')
  if (Math.max(notesInput.length, draft.length) > MAX_LENGTH)
    return unreadable(`Too long to check. Keep the notes and the draft under ${MAX_LENGTH.toLocaleString('en-GB')} characters each.`)
  const sections = readSections(draft)
  if (!sections) return unreadable('The draft needs a COMMITMENTS heading and a MESSAGE heading. Run the instructions again, or add the headings yourself.')

  const flat = normalise(notesInput)
  const notes = readNotes(notesInput)
  const noteDetails = findDetails(notesInput)
  const findings: Finding[] = []
  const push = (f: Omit<Finding, 'marker'>) => findings.push({ ...f, marker: findings.length + 1 })

  /** The quote's place in the notes. A quote that cuts an amount or a date in half does not count. */
  const locate = (quote: string): Range | null => {
    const needle = normalise(quote).text.trim()
    const at = findWords(flat.text, needle)
    if (at === -1) return null
    const range = { start: flat.map[at], end: flat.map[at + needle.length - 1] + 1 }
    const cut = noteDetails.some((d) => (d.start < range.start && d.end > range.start) || (d.start < range.end && d.end > range.end))
    return cut ? null : range
  }
  /** Another note that takes the same thing back, or moves it. */
  const revised = (line: Line, except: Note) => {
    const words = line.tokens.filter((t) => !t.detail)
    return notes.some(
      (n) =>
        n !== except &&
        !n.undecided &&
        ((CHANGE.test(n.text) && words.some((w) => !w.proper && n.keys.has(w.key))) || (NEGATION.test(n.text) && words.length > 0 && words.every((w) => n.keys.has(w.key)))),
    )
  }
  const REVISED = 'Another note seems to change this. Read both.'

  const open: Range[] = []
  const openItems = sections.open.map((line) => {
    const f = readFields(line)
    const quote = stripEnds(f.quote ?? '')
    const source = quote ? locate(quote) : null
    if (source) open.push(source)
    const problems = quote ? (source ? [] : ['These quoted words are not in the notes.']) : ['No quote, so nothing in the notes backs this up.']
    return { kind: 'open' as const, level: problems.length ? ('unsupported' as const) : ('unknown' as const), text: f.topic || quote || line, problems, source }
  })
  const isOpen = (n: Note) => n.undecided || open.some((r) => r.start < n.end && r.end > n.start)

  for (const raw of sections.commitments) {
    const f = readFields(raw)
    const problems: string[] = []
    const quote = stripEnds(f.quote ?? '')
    const source = quote ? locate(quote) : null
    const owner = stripEnds(f.owner ?? '')
    const deadline = stripEnds(f.deadline ?? '')
    const action = stripEnds(f.action || f.topic || '')
    const hasOwner = owner !== '' && !UNKNOWN.test(owner)
    const hasDeadline = deadline !== '' && !UNKNOWN.test(deadline)

    if (!quote) problems.push('No quote, so nothing in the notes backs this up.')
    else if (!source) problems.push('These quoted words are not in the notes.')
    if (!owner) problems.push('No owner given. Name one from the quote or write “unknown”.')
    if (!deadline) problems.push('No deadline given. Name one from the quote or write “unknown”.')

    if (source) {
      const quoted = notes.filter((n) => n.start < source.end && n.end > source.start && n.tokens.length)
      const note = quoted[0]
      if (quoted.length !== 1) problems.push(quoted.length ? 'The quote covers more than one point. Quote only the words for this task.' : 'The quote does not name a task.')
      else {
        const wrongOwner = hasOwner && !contains(quote, owner) && note.owner?.toLowerCase() !== owner.toLowerCase()
        const dates = tokens(deadline)
        const inQuote = new Set(tokens(quote).map((t) => t.key))
        const wrongDeadline = hasDeadline && (dates.length ? dates.some((t) => !inQuote.has(t.key)) : !contains(quote, deadline.replace(/^(?:by|on|at|due)\s+/i, '')))
        if (wrongOwner) problems.push(`The owner “${owner}” is not in the quoted words.`)
        if (wrongDeadline) problems.push(`The deadline “${deadline}” is not in the quoted words.`)
        // Judge the rest without the parts already reported.
        const text = [hasOwner && !wrongOwner ? owner : '', action, hasDeadline && !wrongDeadline ? deadline : ''].filter(Boolean).join(' ')
        const line: Line = { text, tokens: tokens(text), who: hasOwner && !wrongOwner ? owner : null }
        const gap = compare(line, note, isOpen(note))
        // The owner is already known to be wrong, so do not also report the right one as left out.
        problems.push(...(wrongOwner ? gap.problems.filter((p) => !p.startsWith('The note also says')) : gap.problems))
        if (!problems.length && revised(line, note)) problems.push(REVISED)
      }
    }

    push({
      kind: 'commitment',
      level: problems.length ? 'unsupported' : hasOwner && hasDeadline ? 'supported' : 'unknown',
      text: `${hasOwner ? owner : 'Owner unknown'}: ${action || 'no action given'}${deadline ? `, ${hasDeadline ? deadline : 'deadline unknown'}` : ''}`,
      problems,
      source,
    })
  }
  openItems.forEach(push)

  const names = new Set(notes.flatMap((n) => [...n.tokens.filter((t) => t.proper).map((t) => t.key), ...(n.owner ? [stem(n.owner.toLowerCase())] : [])]))
  const message = sections.message.flatMap((raw) => {
    const text = raw.replace(BULLET, '')
    return splitNotes(text).flatMap((r) => {
      const sentence = text.slice(r.start, r.end)
      return splitClauses(sentence).map((c) => sentence.slice(c.start, c.end).replace(/(?:[\s,;]|\s(?:and|but|while))+$/i, '').trim())
    })
  })

  for (const text of message) {
    if (!text) continue
    const line = readLine(text)
    if (!isJudged(line, names)) continue
    let best: { note: Note; gap: Gap } | null = null
    for (const note of notes) {
      const gap = compare(line, note, isOpen(note))
      if (gap.shared && (!best || gap.cost < best.gap.cost)) best = { note, gap }
      if (gap.shared && !gap.problems.length) {
        best = { note, gap }
        break
      }
    }
    const problems = best ? [...best.gap.problems] : []
    if (!best) {
      const facts = line.tokens.filter((t) => t.detail).map((t) => t.text)
      problems.push(facts.length ? `Nothing in the notes says this, and ${areNot(facts)} in them.` : 'Nothing in the notes says this.')
    } else if (!problems.length && !isOpen(best.note) && revised(line, best.note)) problems.push(REVISED)
    const source = best ? { start: best.note.start, end: best.note.start + best.note.text.replace(/(?:[\s.!?;,]|\s(?:and|but|while)\s*$)+$/i, '').length } : null
    push({ kind: 'message', level: problems.length ? 'unsupported' : 'supported', text, problems, source })
  }

  const notices = sections.commitments.length ? [] : ['No commitments listed. Check the notes yourself for any the draft missed.']
  return { readable: true, findings, unsupported: findings.filter((f) => f.level === 'unsupported').length, notices }
}

export const LEVEL_LABEL: Record<Level, string> = { supported: 'Matches a note', unknown: 'Left open', unsupported: 'Check this' }

export function summarise(result: CheckResult): string {
  if (!result.readable) return result.notices[0] ?? ''
  if (!result.findings.length) return 'Nothing to check: the draft makes no promise and names no date or amount.'
  const n = result.unsupported
  if (n === 0) return 'No mismatch found. Read it once yourself before you send it.'
  return n === 1 ? '1 line does not match the notes. Check it before you send.' : `${n} lines do not match the notes. Check them before you send.`
}

export function checkRecord(result: CheckResult): string {
  return [
    '# Commitment check',
    '',
    summarise(result),
    '',
    ...result.findings.flatMap((f) => [`${f.marker}. **${LEVEL_LABEL[f.level]}** ${f.text}`, ...f.problems.map((p) => `   - ${p}`)]),
    '',
    'Checked by comparing words in the browser. It does not understand meaning, and it cannot tell whether the notes are right. Sentences that promise, date and count nothing are not listed.',
    '',
  ].join('\n')
}
