/** Everything /orchestrator-lab shows. The benchmark comes from public/data/orchestrator-lab/benchmark-2026-12-22.json. */

export const LAB = {
  price: '€1,490 plus VAT. With Dutch VAT that is €1,802.90. Companies elsewhere in the EU pay €1,490 and account for the VAT themselves.',
  dates: '1 February to 12 March 2027',
}

/** The seven forks of the opening scene. */
export const VOICES = [
  { id: 'plan', name: 'Plan', hz: 659.26 },
  { id: 'write-1', name: 'Write', hz: 554.37 },
  { id: 'write-2', name: 'Write', hz: 493.88 },
  { id: 'write-3', name: 'Write', hz: 440 },
  { id: 'join', name: 'Join', hz: 329.63 },
  { id: 'check', name: 'Check', hz: 277.18 },
  { id: 'you', name: 'You', hz: 220 },
] as const

export interface Week {
  name: string
  date: string
  build: string
  /** What the member takes home that week. */
  yours: string
  /** The published result behind the week, checked at the source on 22 December 2026. */
  finding: { figure: string; text: string; cite: string; href: string }
}

export const WEEKS: Week[] = [
  {
    name: 'Pick the job',
    date: '2 February',
    build: 'You choose one job that keeps landing on your desk. You write down what “done” means, what the agents may do, and when they have to stop.',
    yours: 'A brief with your rules, your limits and the finish line',
    finding: { figure: '2×', text: 'Prompts that leave requirements out are twice as likely to get worse when the model or the prompt changes.', cite: 'Yang et al., What Prompts Don’t Say, 2025', href: 'https://arxiv.org/abs/2505.13360' },
  },
  {
    name: 'Give it a memory',
    date: '9 February',
    build: 'What your company knows goes into one place the agents read every time, with a source and a date on every fact.',
    yours: 'A memory you can read, correct and search',
    finding: { figure: '−39%', text: 'Average drop in performance when a task arrives over several chat turns instead of all at once.', cite: 'Laban et al., LLMs Get Lost In Multi-Turn Conversation, 2025', href: 'https://arxiv.org/abs/2505.06120' },
  },
  {
    name: 'Connect your tools',
    date: '16 February',
    build: 'The agents get your data and your tools, with limits set in code. Then we try to break in.',
    yours: 'A connection to your tools that refuses what you didn’t allow',
    finding: { figure: '>90%', text: 'Success rate of attacks against most of 12 published defences. So the hard limits sit outside the AI.', cite: 'Nasr et al., The Attacker Moves Second, 2025', href: 'https://arxiv.org/abs/2510.09023' },
  },
  {
    name: 'Keep what pays off',
    date: '23 February',
    build: 'You run the same work with one agent and with several, and keep the smallest setup that does it well.',
    yours: 'Your own setups side by side, with time and cost',
    finding: { figure: '+81% to −70%', text: 'What several agents did to results compared with one, across 260 setups. It depends on the job.', cite: 'Kim et al., Towards a Science of Scaling Agent Systems, 2026', href: 'https://arxiv.org/abs/2512.08296' },
  },
  {
    name: 'Stop checking by hand',
    date: '2 March',
    build: 'Your hardest cases become the test. From now on you look only at what fails it.',
    yours: 'A test that says release or hold',
    finding: { figure: '<25%', text: 'Chance that a GPT-4o agent solved the same retail task in all eight of eight attempts. One good run says little.', cite: 'Yao et al., τ-bench, 2024', href: 'https://arxiv.org/abs/2406.12045' },
  },
  {
    name: 'Hand it over',
    date: '9 March',
    build: 'A colleague runs the job without asking you anything. That’s when you’re done.',
    yours: 'A folder a colleague can run alone',
    finding: { figure: '97% → 88%', text: 'Success before and after the same tasks were reworded. Your colleague will use other words than you.', cite: 'Gupta, ReliabilityBench, 2026', href: 'https://arxiv.org/abs/2601.06112' },
  },
]

/** Jobs a member could bring: what the agents do, and what stays with the founder. */
export const JOBS = [
  { name: 'Quotes', does: 'Reads the request, prices it and writes the offer', keep: 'anything above your limit' },
  { name: 'Follow-ups', does: 'Tracks who has gone quiet and drafts the next message', keep: 'what goes out under your name' },
  { name: 'Invoices', does: 'Finds late payers and writes the right reminder', keep: 'disputes and exceptions' },
  { name: 'Weekly numbers', does: 'Collects the figures and flags what moved', keep: 'what to do about it' },
  { name: 'Customer questions', does: 'Answers from your own documents, with the source', keep: 'refunds and complaints' },
  { name: 'Research', does: 'Reads the market and briefs you before a decision', keep: 'the decision' },
]

/** The working example on the first screen. A quote without a delivery date cannot be sent. */
export const QUOTES = [
  { id: 'fit-out', name: 'Office fit-out', discount: 20, dated: true },
  { id: 'repeat', name: 'Repeat customer', discount: 5, dated: true },
  { id: 'rush', name: 'Rush order', discount: 0, dated: true },
  { id: 'new', name: 'New customer', discount: 12, dated: true },
  { id: 'open', name: 'Order without a delivery date', discount: 0, dated: false },
]

export type Verdict = 'ready' | 'ask-customer' | 'needs-you'

/** The rule the example runs on. The agents can propose anything, and this decides what passes. */
export function decide(quote: { discount: number; dated: boolean }, limit: number): Verdict {
  if (!quote.dated) return 'ask-customer'
  return quote.discount > limit ? 'needs-you' : 'ready'
}

/** Sixty invoices in one run, three runs per setup. */
export const SETUPS = [
  { setup: 'One agent', seconds: 26.4, usd: 0.0829, accepted: 3, runs: 3 },
  { setup: 'One agent and a checker', seconds: 33.8, usd: 0.1692, accepted: 3, runs: 3 },
  { setup: 'Split over four agents', seconds: 10.3, usd: 0.1012, accepted: 3, runs: 3 },
]

/** Six cases, three runs each. */
export const CONTEXT = [
  { setup: 'What you’d type', told: '“Every Monday I chase the unpaid invoices … Decide what to do with each invoice and write the emails.”', result: 'It guessed. It put a deadline in 43 emails. The owner never wants one, and had never said so.', accepted: 0, runs: 18 },
  { setup: 'With a proper brief', told: 'The same request, plus nine rules. One of them: “A reminder only asks when they will pay … and sets no deadline.”', result: 'Right in three of the six cases. The other three needed something agreed earlier.', accepted: 9, runs: 18 },
  { setup: 'With a brief and a memory', told: 'Plus what the company knows, such as: “Elif promised by phone to pay invoice 1187 on 12 February.”', result: 'Nothing left to guess. Every case right, three times out of three.', accepted: 18, runs: 18 },
]
