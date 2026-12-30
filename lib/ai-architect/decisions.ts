/**
 * The four review questions. The page asks them, and the result email repeats the answers,
 * so both read this file.
 */
export type Verdict = 'made' | 'open'

export type Option = {
  label: string
  verdict: Verdict
  /** The evidence line that goes into the report, stated as what was found. */
  evidence: string
}

export type Decision = {
  id: 'model' | 'loop' | 'trust' | 'run'
  index: string
  /** Fixed-width name used in the report block, matching the skill's output. */
  reportName: string
  title: string
  question: string
  /** One actionable line shown when the decision comes back open. */
  fix: string
  options: [Option, Option, Option]
}

export const DECISIONS: Decision[] = [
  {
    id: 'model',
    index: '01',
    reportName: 'Model call seam     ',
    title: 'Where does the model call go?',
    question: 'How many modules import a model provider’s SDK?',
    fix: 'Route every call through one seam before the call-site count grows further.',
    options: [
      { label: 'Exactly one', verdict: 'made', evidence: 'one importing module' },
      { label: 'More than one', verdict: 'open', evidence: 'provider SDK imported in more than one module' },
      { label: 'I have not counted', verdict: 'open', evidence: 'importing modules not counted' },
    ],
  },
  {
    id: 'loop',
    index: '02',
    reportName: 'Orchestration shape ',
    title: 'What shape is the loop?',
    question: 'Where does the loop’s exit condition live?',
    fix: 'Move the exit condition into code — a counter, a budget, or a state machine.',
    options: [
      { label: 'In code — counter, budget, or state machine', verdict: 'made', evidence: 'exit condition bounded in code' },
      { label: 'In the prompt', verdict: 'open', evidence: 'exit condition lives in the prompt' },
      { label: 'I have not located it', verdict: 'open', evidence: 'exit condition not located' },
    ],
  },
  {
    id: 'trust',
    index: '03',
    reportName: 'Trust boundary      ',
    title: 'Where does the trust boundary sit?',
    question: 'Can you point to the line where retrieved text becomes labelled data?',
    fix: 'Fence retrieved text into the data position and gate side effects behind approval.',
    options: [
      { label: 'Yes — fenced, and side effects are gated', verdict: 'made', evidence: 'retrieved text fenced as data; side effects gated' },
      { label: 'No — it reaches the window as plain text', verdict: 'open', evidence: 'no line where retrieved text becomes labelled data' },
      { label: 'I have not traced it', verdict: 'open', evidence: 'boundary not traced' },
    ],
  },
  {
    id: 'run',
    index: '04',
    reportName: 'Long-run home       ',
    title: 'Where does a long run live?',
    question: 'Do you know your longest production run, and your platform’s ceiling?',
    fix: 'Measure the longest real run — not the median — then pick the primitive that outlives it.',
    options: [
      { label: 'Both numbers — and the ceiling is higher', verdict: 'made', evidence: 'longest run and platform ceiling both known; ceiling higher' },
      { label: 'Both numbers — and the ceiling is close or lower', verdict: 'open', evidence: 'longest run crowds or exceeds the platform ceiling' },
      { label: 'I do not know one or both', verdict: 'open', evidence: 'longest run or platform ceiling unknown' },
    ],
  },
]

/**
 * Which open decision to fix first. Trust rises in cost fastest (it scales with
 * tools already shipped), then the runtime home, then the loop, then the seam —
 * the seam is the cheapest to defer, so it goes last.
 */
export const FIX_PRIORITY: Decision['id'][] = ['trust', 'run', 'loop', 'model']

export type DecisionId = Decision['id']
export type ReviewAnswers = Record<DecisionId, 0 | 1 | 2>

/** Accepts only a full set of option positions. Anything else, free text included, is dropped. */
export function readAnswers(value: unknown): ReviewAnswers | null {
  if (!value || typeof value !== 'object') return null
  const raw = value as Record<string, unknown>
  const picked = DECISIONS.map((d) => raw[d.id])
  if (!picked.every((v) => v === 0 || v === 1 || v === 2)) return null
  return Object.fromEntries(DECISIONS.map((d, i) => [d.id, picked[i]])) as ReviewAnswers
}

export function firstOpen(answers: ReviewAnswers): Decision | undefined {
  const id = FIX_PRIORITY.find((key) => DECISIONS.find((d) => d.id === key)!.options[answers[key]].verdict === 'open')
  return DECISIONS.find((d) => d.id === id)
}
