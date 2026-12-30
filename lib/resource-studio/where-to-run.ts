/**
 * Where to run: decides where an AI workload may run, and says which answer ruled out each option.
 *
 * Every rule is a row in OPTIONS. There are no weights and no score, so a reader can disagree with
 * one rule without having to reverse-engineer a number. Prices are the reader's own; none are
 * built in, because a price table here would be wrong within weeks.
 */

export type DataClass = 'public' | 'internal' | 'personal' | 'restricted'
export type Boundary = 'anywhere' | 'region' | 'account' | 'hardware'
export type OpenModel = 'passed' | 'untested' | 'failed'
export type Operator = 'yes' | 'no'

export type Answers = {
  data: DataClass
  boundary: Boundary
  openModel: OpenModel
  operator: Operator
  /** Euros a month. null means the reader has not filled it in. */
  apiBill: number | null
  dedicatedQuote: number | null
  operatingHours: number | null
  hourlyRate: number | null
}

export type OptionId = 'hosted' | 'hosted-terms' | 'cloud' | 'hardware'
export type QuestionId = 'data' | 'boundary' | 'openModel' | 'operator'

export const QUESTIONS: ReadonlyArray<{
  id: QuestionId
  label: string
  help: string
  choices: ReadonlyArray<{ value: string; label: string }>
}> = [
  {
    id: 'data',
    label: 'What is the most sensitive thing in a prompt?',
    help: 'Judge by the worst case you would realistically send.',
    choices: [
      { value: 'public', label: 'Public information' },
      { value: 'internal', label: 'Internal, not secret' },
      { value: 'personal', label: 'Personal or client data' },
      { value: 'restricted', label: 'Data we may not share' },
    ],
  },
  {
    id: 'boundary',
    label: 'Where must it be processed?',
    help: 'Take this from your contracts or your legal team.',
    choices: [
      { value: 'anywhere', label: 'Anywhere' },
      { value: 'region', label: 'A named region, such as the EU' },
      { value: 'account', label: 'A cloud account we control' },
      { value: 'hardware', label: 'Hardware we own' },
    ],
  },
  {
    id: 'openModel',
    label: 'Has an open-weight model passed your own test set?',
    help: 'Real examples of your task, scored by you. A public leaderboard does not count.',
    choices: [
      { value: 'passed', label: 'Yes, it passed' },
      { value: 'untested', label: 'Not tested yet' },
      { value: 'failed', label: 'It failed' },
    ],
  },
  {
    id: 'operator',
    label: 'Can someone run a model server, nights included?',
    help: 'Patching, monitoring and restarts, by a named person or team.',
    choices: [
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'No' },
    ],
  },
]

type Rule = { question: QuestionId; blocks: readonly string[]; because: string }

export const OPTIONS: ReadonlyArray<{ id: OptionId; name: string; short: string; what: string; rules: readonly Rule[] }> = [
  {
    id: 'hosted',
    name: 'Hosted API, standard terms',
    short: 'Hosted API',
    what: 'You call a provider’s model and pay per use.',
    rules: [
      { question: 'data', blocks: ['personal'], because: 'Personal or client data needs processing terms agreed with the provider.' },
      { question: 'data', blocks: ['restricted'], because: 'This data may not be shared with a provider.' },
      { question: 'boundary', blocks: ['region'], because: 'Standard terms may not fix the region.' },
      { question: 'boundary', blocks: ['account', 'hardware'], because: 'Processing would leave the boundary you set.' },
    ],
  },
  {
    id: 'hosted-terms',
    name: 'Hosted API, agreed region and retention',
    short: 'Hosted API with terms',
    what: 'The same kind of service, with a signed data processing agreement, a fixed region and a retention limit.',
    rules: [
      { question: 'data', blocks: ['restricted'], because: 'This data may not be shared with a provider, whatever the terms.' },
      { question: 'boundary', blocks: ['account', 'hardware'], because: 'Processing would leave the boundary you set.' },
    ],
  },
  {
    id: 'cloud',
    name: 'Open model in your cloud account',
    short: 'Your cloud account',
    what: 'You rent the machine and run an open-weight model on it yourself.',
    rules: [
      { question: 'boundary', blocks: ['hardware'], because: 'You need it on hardware you own.' },
      { question: 'openModel', blocks: ['untested'], because: 'No open model has passed your test set yet.' },
      { question: 'openModel', blocks: ['failed'], because: 'The open model you tried failed your test set.' },
      { question: 'operator', blocks: ['no'], because: 'Nobody is named to keep the server running.' },
    ],
  },
  {
    id: 'hardware',
    name: 'Open model on hardware you own',
    short: 'Your own hardware',
    what: 'You buy, house and run the machine.',
    rules: [
      { question: 'openModel', blocks: ['untested'], because: 'No open model has passed your test set yet.' },
      { question: 'openModel', blocks: ['failed'], because: 'The open model you tried failed your test set.' },
      { question: 'operator', blocks: ['no'], because: 'Nobody is named to keep the server running.' },
    ],
  },
]

export const SAMPLE_ANSWERS: Answers = {
  data: 'personal',
  boundary: 'region',
  openModel: 'untested',
  operator: 'no',
  apiBill: 900,
  dedicatedQuote: 1800,
  operatingHours: 12,
  hourlyRate: 90,
}

export type Cost = { api: number; dedicated: number; multiple: number } | null

export type Placement = {
  choice: OptionId | null
  headline: string
  reason: string
  options: Array<{ id: OptionId; name: string; short: string; what: string; allowed: boolean; blockedBy: Array<{ question: QuestionId; because: string }> }>
  cost: Cost
  costNote: string
  next: string
}

const amount = (n: number | null): n is number => typeof n === 'number' && n >= 0 && n <= 1e9
export const euro = (n: number) => `€${Math.round(n).toLocaleString('en-GB')}`

export function compareCost(a: Answers): Cost {
  if (!amount(a.apiBill) || !amount(a.dedicatedQuote) || !amount(a.operatingHours) || !amount(a.hourlyRate)) return null
  if (a.apiBill === 0) return null
  const dedicated = a.dedicatedQuote + a.operatingHours * a.hourlyRate
  return { api: a.apiBill, dedicated, multiple: dedicated / a.apiBill }
}

function noteFor(cost: Cost, a: Answers): string {
  const given = [a.apiBill, a.dedicatedQuote, a.operatingHours, a.hourlyRate]
  if (given.some((n) => n !== null && !amount(n))) return 'Use amounts between 0 and 1 billion.'
  if (given.every(amount) && a.apiBill === 0) return 'Your API bill is zero, so there is nothing to compare yet.'
  if (!cost) return 'Fill in all four amounts to compare the monthly cost.'
  if (euro(cost.dedicated) === euro(cost.api)) return `Both cost ${euro(cost.api)} a month.`
  if (cost.multiple < 1) return `Running it yourself costs ${euro(cost.dedicated)} a month all in, ${euro(cost.api - cost.dedicated)} less than the API.`
  if (cost.multiple < 1.1) return `Running it yourself costs ${euro(cost.dedicated)} a month all in, ${euro(cost.dedicated - cost.api)} more than the API.`
  return `Running it yourself costs ${euro(cost.dedicated)} a month all in. Your API bill would have to reach ${cost.multiple > 1000 ? 'more than 1,000' : cost.multiple.toFixed(1)} times today’s before that pays.`
}

export function decide(a: Answers): Placement {
  const options = OPTIONS.map(({ rules, ...option }) => {
    const blockedBy = rules
      .filter((r) => r.blocks.includes(a[r.question]))
      .map(({ question, because }) => ({ question, because }))
    return { ...option, blockedBy, allowed: blockedBy.length === 0 }
  })
  const allowed = options.filter((o) => o.allowed)
  const cost = compareCost(a)
  const base = { options, cost, costNote: noteFor(cost, a) }

  if (!allowed.length) {
    // Only restricted data or a boundary of your own can rule out both hosted options.
    const steps = [
      a.openModel === 'untested' && 'Test one open-weight model on 30 real examples of the task, scored by the person who does the work today.',
      a.openModel === 'failed' && 'Narrow the task until an open model passes your test set.',
      a.operator === 'no' && 'Name the person who will run the server.',
      a.data === 'restricted' && decide({ ...a, data: 'personal' }).choice && 'Or remove the restricted data before the prompt is built, and answer again.',
    ]
    return {
      ...base,
      choice: null,
      headline: 'Nothing fits yet',
      reason: 'Your answers keep the work inside your own boundary, and you are not ready to run a model there.',
      next: steps.filter(Boolean).join(' '),
    }
  }

  // Options are listed from least to most work. Take the first allowed one, unless running it
  // yourself is allowed and cheaper on the reader's own numbers.
  let pick = allowed[0]
  let reason =
    allowed.length === 1 ? 'It is the only option your answers allow.' : 'It meets every limit you set and leaves you the least to run.'
  const own = allowed.find((o) => o.id === 'cloud' || o.id === 'hardware')
  if (own && own.id !== pick.id && cost && cost.multiple < 1 && euro(cost.dedicated) !== euro(cost.api)) {
    pick = own
    reason = 'It meets every limit you set and costs less a month on your own numbers. If your quote was for hardware you own, that option is allowed too.'
    if (own.id === 'hardware') reason = 'It meets every limit you set and costs less a month on your own numbers.'
  }

  const next: Record<OptionId, string> = {
    hosted: 'Write down what may never go in a prompt, and check a week of real prompts against it.',
    'hosted-terms': 'Get the region, retention period, sub-processors and training use in writing before any real data goes in.',
    cloud: 'Run it beside the hosted option for two weeks on the same examples, then compare quality, cost and incidents.',
    hardware: 'Price a replacement machine and the days without one before you order the first.',
  }
  return { ...base, choice: pick.id, headline: pick.name, reason, next: next[pick.id] }
}

const answerLabel = (id: QuestionId, value: string) =>
  QUESTIONS.find((q) => q.id === id)?.choices.find((c) => c.value === value)?.label ?? value

export function decisionMemo(a: Answers): string {
  const p = decide(a)
  return [
    '# Where this workload runs',
    '',
    `**Decision:** ${p.headline}`,
    `**Why:** ${p.reason}`,
    `**Next step:** ${p.next}`,
    '',
    '## What we told the tool',
    ...QUESTIONS.map((q) => `- ${q.label} ${answerLabel(q.id, a[q.id])}`),
    '',
    '## What was ruled out',
    ...p.options.filter((o) => !o.allowed).flatMap((o) => [`- ${o.name}`, ...o.blockedBy.map((b) => `  - ${b.because}`)]),
    ...(p.options.every((o) => o.allowed) ? ['- Nothing. All four options are allowed.'] : []),
    '',
    '## Monthly cost',
    p.costNote,
    '',
    '## Ask the provider before you sign',
    '- Which region processes and stores prompts and outputs?',
    '- How long are they kept, and can that be zero?',
    '- Are they used for training, by you or a sub-processor?',
    '- Which sub-processors see them?',
    '- What proof of deletion do we get when we leave?',
    '',
    '## Review this when',
    '- the data in the prompt changes',
    '- the API bill doubles',
    '- an open model passes our test set',
    '',
    'Owner:',
    'Review date:',
    '',
    'A working note from fixed rules. Take legal questions to a lawyer.',
    '',
  ].join('\n')
}

/** The result in a few lines, for a request the reader chooses to send. */
export function decisionSummary(a: Answers): string {
  const p = decide(a)
  return [`Where to run it: ${p.headline}. ${p.reason}`, ...QUESTIONS.map((q) => `${q.label} ${answerLabel(q.id, a[q.id])}`), p.costNote].join('\n')
}
