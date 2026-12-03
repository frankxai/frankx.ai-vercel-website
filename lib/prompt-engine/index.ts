/**
 * Prompt engine: turns a plain-language intention into a structured prompt.
 *
 * Deterministic and dependency-free on purpose. It calls no model and no
 * network, so the same module runs in the browser, in a route handler and in a
 * test, and an open endpoint has no per-request model cost to protect.
 *
 * It does not judge whether a prompt is good. It reports which of six parts the
 * writer stated, marks the rest as placeholders with the question that fills
 * them, and lays the result out for a target model family.
 */

export const ENGINE_VERSION = '0.1.0'
export const MAX_INTENTION_CHARS = 4000
export const MAX_FIELD_CHARS = 2000
export const MAX_CONSTRAINTS = 12

export const TARGETS = ['claude', 'gpt', 'gemini', 'open-weights', 'agent'] as const
export type Target = (typeof TARGETS)[number]

export const TARGET_LABELS: Record<Target, string> = {
  claude: 'Claude',
  gpt: 'GPT',
  gemini: 'Gemini',
  'open-weights': 'Open-weights model',
  agent: 'Coding or task agent',
}

/** How each layout differs. Shown to the reader so the choice is inspectable. */
export const TARGET_LAYOUTS: Record<Target, string> = {
  claude: 'Sections wrapped in XML tags.',
  gpt: 'Markdown headings, instructions before material.',
  gemini: 'Material first, the task stated last.',
  'open-weights': 'Plain labelled lines with no markup.',
  agent: 'A work brief: goal, context, limits, done condition, report format.',
}

export type TaskKind =
  | 'write'
  | 'summarize'
  | 'analyze'
  | 'extract'
  | 'plan'
  | 'build'
  | 'decide'
  | 'research'
  | 'general'

export type SlotKey = 'goal' | 'context' | 'audience' | 'format' | 'constraints' | 'done_when'
export type SlotStatus = 'stated' | 'missing'

export interface Slot {
  key: SlotKey
  label: string
  status: SlotStatus
  /** The stated text, or the `{{placeholder}}` that stands in for it. */
  value: string
  /** Present only when the slot is missing: what the writer should answer. */
  question?: string
}

export interface CompileInput {
  intention: string
  target?: Target
  context?: string
  audience?: string
  format?: string
  constraints?: string[]
  doneWhen?: string
}

export interface CompileResult {
  version: string
  target: Target
  task: TaskKind
  slots: Slot[]
  coverage: { stated: number; total: number }
  /** Questions for the missing slots, in slot order. */
  questions: string[]
  /** Placeholder names left in `prompt`, usable with `renderPrompt`. */
  variables: string[]
  prompt: string
}

export type CompileErrorCode = 'intention_required' | 'intention_too_long' | 'field_too_long' | 'unknown_target'

export class CompileError extends Error {
  code: CompileErrorCode
  constructor(code: CompileErrorCode, message: string) {
    super(message)
    this.name = 'CompileError'
    this.code = code
  }
}

const SLOT_LABELS: Record<SlotKey, string> = {
  goal: 'Task',
  context: 'Context',
  audience: 'Audience',
  format: 'Output format',
  constraints: 'Constraints',
  done_when: 'Done when',
}

const SLOT_QUESTIONS: Record<Exclude<SlotKey, 'goal'>, string> = {
  context: 'What does the model need to know that it cannot guess: the situation, the source material, what has been tried?',
  audience: 'Who reads or uses the result, and what do they already know?',
  format: 'What shape should the answer take: length, structure, file type?',
  constraints: 'What must it avoid or always do: tone, scope, sources, things that are off limits?',
  done_when: 'How will you tell a good answer from a bad one?',
}

const TASK_VERBS: Array<[TaskKind, RegExp]> = [
  ['summarize', /\b(summari[sz]e|summary|tl;?dr|condense|recap|shorten)\b/i],
  ['extract', /\b(extract|pull out|list (?:all|every|the)|find (?:all|every)|parse|classify|categori[sz]e|tag)\b/i],
  ['decide', /\b(decide|choose|pick|compare|recommend|which (?:one|option|should)|should (?:i|we)|trade-?offs?)\b/i],
  ['plan', /\b(plan|roadmap|schedule|outline|strategy|steps to|prioriti[sz]e|agenda|curriculum)\b/i],
  ['build', /\b(build|implement|code|script|function|refactor|debug|fix|deploy|migrate|endpoint|component|query|regex)\b/i],
  ['research', /\b(research|investigate|look up|find out|survey|sources? on|literature)\b/i],
  ['analyze', /\b(analy[sz]e|review|audit|evaluate|assess|critique|diagnose|explain why|root cause)\b/i],
  ['write', /\b(write|draft|compose|rewrite|edit|proofread|translate|email|post|article|essay|caption|headline|copy)\b/i],
]

/** What the model should do for each task kind when the writer gave no method. */
const TASK_METHOD: Record<TaskKind, string[]> = {
  write: [
    'Write for the stated audience in the stated format.',
    'Use only facts given here. Mark anything you had to assume.',
  ],
  summarize: [
    'Lead with the single most important point.',
    'Keep the source\'s claims and numbers exact. Do not add outside facts.',
    'Note anything important the source leaves unanswered.',
  ],
  analyze: [
    'State the conclusion first, then the evidence for it.',
    'Separate what the material says from what you infer.',
    'Say what evidence would change the conclusion.',
  ],
  extract: [
    'Return every matching item. Do not sample.',
    'Copy values exactly as they appear. Use an explicit empty value where nothing matches.',
  ],
  plan: [
    'Order the steps and give each one a concrete output.',
    'Name what each step depends on and the first thing that could block it.',
  ],
  build: [
    'State your assumptions about the environment before the solution.',
    'Give the smallest change that meets the goal, then how to verify it.',
  ],
  decide: [
    'Name the options and the criteria before comparing them.',
    'Recommend one option and state what would make you choose another.',
  ],
  research: [
    'Answer the question first, then how you know.',
    'Cite a source for each claim and say which claims you could not confirm.',
  ],
  general: ['Do the task as stated. Mark anything you had to assume.'],
}

const AUDIENCE_NOUNS =
  'team|teams|clients?|customers?|buyers?|prospects?|boss|manager|managers|executives?|leadership|board|investors?|founders?|students?|learners?|beginners?|newcomers?|experts?|developers?|engineers?|designers?|marketers?|recruiters?|readers?|subscribers?|followers?|users?|kids|children|parents|patients?|colleagues?|stakeholders?|cto|ceo|cfo|hr'

const AUDIENCE_PATTERNS = [
  new RegExp(`\\b(?:audience|readers?|reader is|aimed at|targeting|target(?:ed)? at|written for|intended for)\\s*(?:is|are|:)?\\s+([^.;\\n]{3,80})`, 'i'),
  new RegExp(`\\bfor\\s+((?:(?:my|our|the|a|an|new|senior|junior|non-?technical|technical|busy|potential|existing|first-time)\\s+){0,3}(?:${AUDIENCE_NOUNS})\\b(?:\\s+(?:who|that|in|at|with)\\s+[^.;,\\n]{3,50})?)`, 'i'),
  new RegExp(`\\bto\\s+((?:my|our)\\s+(?:${AUDIENCE_NOUNS}))\\b`, 'i'),
]

const FORMAT_NOUNS =
  'email|e-mail|newsletter|blog post|article|essay|tweet|thread|linkedin post|post|caption|headline|tagline|report|memo|brief|one-pager|proposal|press release|cover letter|resume|cv|table|spreadsheet|csv|json|yaml|xml|markdown|bullet(?:ed)? list|bullets|checklist|outline|slide deck|slides|presentation|script|speech|talking points|readme|documentation|docs|function|class|component|sql query|query|regex|diagram|flowchart|faq|lesson plan|quiz|summary'

const FORMAT_NOUN_PATTERN = new RegExp(`\\b(?:an?\\s+|the\\s+)?((?:(?:short|long|brief|detailed|formal|one-page|two-page|cold|follow-?up|weekly|technical)\\s+){0,2}(?:${FORMAT_NOUNS}))\\b`, 'i')
const LENGTH_PATTERN = /\b((?:under|over|at most|at least|no more than|up to|about|around|roughly|exactly)?\s*\d+(?:\s*(?:-|to)\s*\d+)?\s*(?:words?|sentences?|paragraphs?|bullets?|bullet points?|pages?|slides?|lines?|characters?|items?|steps?))\b/i

const CONSTRAINT_PATTERN =
  /\b(must(?: not)?|never|always|do not|don't|avoid|without|only|no more than|at most|at least|under \d|keep it|stay within|exclude|include only|no jargon|plain (?:english|language)|in (?:english|german|spanish|french|dutch|italian|portuguese|croatian|japanese)\b|tone\b|formal|casual|friendly|professional|neutral)\b/i

const DONE_PATTERNS = [
  /\b(?:so that|in order to|so (?:i|we|they|he|she) can)\s+([^.;\n]{5,160})/i,
  /\b(?:success (?:is|means|looks like)|done when|good (?:answer|result|output) (?:is|means)|the goal is(?: to)?|i (?:want|need) (?:them|it|the reader) to)\s+([^.;\n]{5,160})/i,
]

const CONTEXT_PATTERN =
  /\b(i am|i'm|we are|we're|i have|we have|i work|we work|i run|we run|my (?:company|team|business|product|project|client|app|site|store)|our (?:company|team|business|product|project|client|app|site|store)|currently|background|because|so far|last (?:week|month|quarter|year)|we tried|i tried|here is|here's|below is|attached)\b/i

function clean(value: string | undefined): string {
  return (value ?? '').replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim()
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean)
}

function tidy(fragment: string): string {
  return fragment.trim().replace(/[\s,;:]+$/, '')
}

export function detectTask(intention: string): TaskKind {
  // The earliest verb in the text decides, since writers lead with the job.
  let best: { kind: TaskKind; index: number } | undefined
  for (const [kind, pattern] of TASK_VERBS) {
    const match = pattern.exec(intention)
    if (match && (!best || match.index < best.index)) best = { kind, index: match.index }
  }
  return best?.kind ?? 'general'
}

function detectAudience(text: string): string {
  for (const pattern of AUDIENCE_PATTERNS) {
    const match = pattern.exec(text)
    if (match?.[1]) return tidy(match[1])
  }
  return ''
}

function detectFormat(text: string): string {
  const noun = FORMAT_NOUN_PATTERN.exec(text)?.[1]
  const length = LENGTH_PATTERN.exec(text)?.[1]
  return [noun, length].filter(Boolean).map((part) => tidy(part as string)).join(', ')
}

function detectDoneWhen(text: string): string {
  for (const pattern of DONE_PATTERNS) {
    const match = pattern.exec(text)
    if (match?.[1]) return tidy(match[1])
  }
  return ''
}

function placeholder(key: SlotKey): string {
  return `{{${key}}}`
}

function assertWithin(value: string, limit: number, name: string) {
  if (value.length > limit) {
    throw new CompileError('field_too_long', `${name} is ${value.length} characters. The limit is ${limit}.`)
  }
}

export function isTarget(value: unknown): value is Target {
  return typeof value === 'string' && (TARGETS as readonly string[]).includes(value)
}

export function compilePrompt(input: CompileInput): CompileResult {
  const intention = clean(input.intention)
  if (!intention) throw new CompileError('intention_required', 'Describe what you want done.')
  if (intention.length > MAX_INTENTION_CHARS) {
    throw new CompileError(
      'intention_too_long',
      `The intention is ${intention.length} characters. The limit is ${MAX_INTENTION_CHARS}.`,
    )
  }
  if (input.target !== undefined && !isTarget(input.target)) {
    throw new CompileError('unknown_target', `Target must be one of: ${TARGETS.join(', ')}.`)
  }
  const target: Target = input.target ?? 'claude'

  const given = {
    context: clean(input.context),
    audience: clean(input.audience),
    format: clean(input.format),
    doneWhen: clean(input.doneWhen),
    constraints: (input.constraints ?? []).map(clean).filter(Boolean).slice(0, MAX_CONSTRAINTS),
  }
  assertWithin(given.context, MAX_FIELD_CHARS, 'Context')
  assertWithin(given.audience, MAX_FIELD_CHARS, 'Audience')
  assertWithin(given.format, MAX_FIELD_CHARS, 'Output format')
  assertWithin(given.doneWhen, MAX_FIELD_CHARS, 'Done when')
  for (const constraint of given.constraints) assertWithin(constraint, MAX_FIELD_CHARS, 'A constraint')

  const task = detectTask(intention)
  const sentences = splitSentences(intention)

  // Sentences that carry a rule or background are lifted out of the task so each
  // part appears once. A lone sentence always stays the task.
  const taskSentences: string[] = []
  const foundConstraints: string[] = []
  const foundContext: string[] = []
  sentences.forEach((sentence, index) => {
    const carriesVerb = TASK_VERBS.some(([, pattern]) => pattern.test(sentence))
    if (index === 0 || sentences.length === 1) taskSentences.push(sentence)
    else if (CONSTRAINT_PATTERN.test(sentence) && !carriesVerb) foundConstraints.push(tidy(sentence))
    else if (CONTEXT_PATTERN.test(sentence) && !carriesVerb) foundContext.push(sentence)
    else taskSentences.push(sentence)
  })

  const values: Record<SlotKey, string> = {
    goal: taskSentences.join(' '),
    context: given.context || foundContext.join(' '),
    audience: given.audience || detectAudience(intention),
    format: given.format || detectFormat(intention),
    constraints: [...given.constraints, ...foundConstraints].map((line) => `- ${line}`).join('\n'),
    done_when: given.doneWhen || detectDoneWhen(intention),
  }

  const slots: Slot[] = (Object.keys(SLOT_LABELS) as SlotKey[]).map((key) => {
    if (values[key]) return { key, label: SLOT_LABELS[key], status: 'stated', value: values[key] }
    return {
      key,
      label: SLOT_LABELS[key],
      status: 'missing',
      value: placeholder(key),
      question: SLOT_QUESTIONS[key as Exclude<SlotKey, 'goal'>],
    }
  })

  const missing = slots.filter((slot) => slot.status === 'missing')
  return {
    version: ENGINE_VERSION,
    target,
    task,
    slots,
    coverage: { stated: slots.length - missing.length, total: slots.length },
    questions: missing.map((slot) => slot.question as string),
    variables: missing.map((slot) => slot.key),
    prompt: render(target, task, slots),
  }
}

const ASK_FIRST = 'If something you need is missing or ambiguous, ask one question before you start instead of guessing.'

function render(target: Target, task: TaskKind, slots: Slot[]): string {
  const slot = Object.fromEntries(slots.map((entry) => [entry.key, entry.value])) as Record<SlotKey, string>
  const method = TASK_METHOD[task].map((line) => `- ${line}`).join('\n')

  switch (target) {
    case 'claude':
      return [
        `<task>\n${slot.goal}\n</task>`,
        `<context>\n${slot.context}\n</context>`,
        `<audience>\n${slot.audience}\n</audience>`,
        `<approach>\n${method}\n</approach>`,
        `<constraints>\n${slot.constraints}\n</constraints>`,
        `<output_format>\n${slot.format}\n</output_format>`,
        `<done_when>\n${slot.done_when}\n</done_when>`,
        ASK_FIRST,
      ].join('\n\n')
    case 'gpt':
      return [
        `# Task\n${slot.goal}`,
        `## Approach\n${method}`,
        `## Constraints\n${slot.constraints}`,
        `## Output format\n${slot.format}`,
        `## Done when\n${slot.done_when}`,
        `## Audience\n${slot.audience}`,
        `## Context\n${slot.context}`,
        ASK_FIRST,
      ].join('\n\n')
    case 'gemini':
      return [
        `Context:\n${slot.context}`,
        `Audience:\n${slot.audience}`,
        `Constraints:\n${slot.constraints}`,
        `Output format:\n${slot.format}`,
        `Done when:\n${slot.done_when}`,
        `Approach:\n${method}`,
        ASK_FIRST,
        `Based on everything above, do this task:\n${slot.goal}`,
      ].join('\n\n')
    case 'open-weights':
      return [
        `TASK: ${slot.goal}`,
        `CONTEXT: ${slot.context}`,
        `AUDIENCE: ${slot.audience}`,
        `RULES:\n${method}\n${slot.constraints}`,
        `OUTPUT FORMAT: ${slot.format}`,
        `DONE WHEN: ${slot.done_when}`,
      ].join('\n\n')
    case 'agent':
      return [
        `## Goal\n${slot.goal}`,
        `## Context\n${slot.context}`,
        `## Who it is for\n${slot.audience}`,
        `## Limits\n${slot.constraints}`,
        `## Deliverable\n${slot.format}`,
        `## Done when\n${slot.done_when}`,
        `## How to work\n${method}\n- Stop and report if a limit above conflicts with the goal.`,
        '## Report back with\n- What you changed or produced.\n- How you verified it, with the command or evidence.\n- What you assumed and what is still open.',
      ].join('\n\n')
  }
}
