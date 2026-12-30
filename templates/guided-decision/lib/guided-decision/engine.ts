/** The machinery behind config.ts. You should not need to change it. */
export type Choice = { id: string; label: string }
export type Question = { id: string; ask: string; picture?: string } & (
  | { kind: 'choice'; options: readonly Choice[] }
  | { kind: 'number'; unit: string; start: number; min: number; max: number; /** What the reader learns from this answer. */ after?: (a: Read) => string }
)
export type Answers = Record<string, string | number>
/** Safe reading: `n` for a number, `s` for the id of a choice. */
export type Read = { n: (id: string) => number; s: (id: string) => string }
export type Result = {
  headline: string
  why: string
  lit?: { count: number; of: number; label: string }
  steps: string[]
  ask: string[]
  stop: string
  /** The id of the one offer that fits. */
  offer: string
  because: string
}
export type Offer = { id: string; name: string; line: string; gets: string[]; price: string; note: string; action: string; /** A page to open. Without it the request form opens. */ href?: string }
export type Config = {
  service: string
  owner: string
  site: string
  path: string
  email: string
  endpoint: string
  title: string
  promise: string
  picture?: string
  questions: readonly Question[]
  decide: (a: Read) => Result
  offers: readonly Offer[]
}

export const reader = (a: Answers): Read => ({
  n: (id) => (typeof a[id] === 'number' ? (a[id] as number) : 0),
  s: (id) => (typeof a[id] === 'string' ? (a[id] as string) : ''),
})

export const startAnswers = (c: Config): Answers => Object.fromEntries(c.questions.filter((q) => q.kind === 'number').map((q) => [q.id, (q as { start: number }).start]))

/** Null unless every question has an answer that exists and is within its limits. */
export function check(c: Config, given: Record<string, unknown>): Answers | null {
  const out: Answers = {}
  for (const q of c.questions) {
    const v = given[q.id]
    if (q.kind === 'choice') {
      const o = q.options.find((x) => x.id === v)
      if (!o) return null
      out[q.id] = o.id
    } else {
      const n = typeof v === 'number' ? v : Number(v === '' || v == null ? NaN : v)
      if (!Number.isFinite(n) || n < q.min || n > q.max) return null
      out[q.id] = n
    }
  }
  return out
}

/** Answers travel behind the #, so they never reach the server or its logs. */
export const toHash = (a: Answers) => `#${new URLSearchParams(Object.entries(a).map(([k, v]) => [k, String(v)]))}`
export function fromHash(c: Config, hash: string): { answers: Answers; ask: string | null } | null {
  const q = new URLSearchParams(hash.replace(/^#/, ''))
  const answers = check(c, Object.fromEntries(q))
  return answers && { answers, ask: c.offers.some((o) => o.id === q.get('ask')) ? q.get('ask') : null }
}

export const answerText = (q: Question, a: Answers) => (q.kind === 'choice' ? (q.options.find((o) => o.id === a[q.id])?.label ?? '') : `${a[q.id]} ${q.unit}`)

export function toMarkdown(c: Config, a: Answers): string {
  const r = c.decide(reader(a))
  return [
    `# ${r.headline}`, '', r.why, '',
    '## Your answers', ...c.questions.map((q) => `- ${q.ask} ${answerText(q, a)}`), '',
    '## Do this first', ...r.steps.map((s, i) => `${i + 1}. ${s}`), '',
    ...(r.ask.length ? ['## Ask before you sign', ...r.ask.map((s) => `- ${s}`), ''] : []),
    '## When to stop', r.stop, '', `Made with ${c.site}${c.path}`,
  ].join('\n')
}
