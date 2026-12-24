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

/** The parts of the system, top to bottom. Each week builds one. */
export type PartId = 'you' | 'mission' | 'memory' | 'tools' | 'agents' | 'evaluation'

export const PARTS: { id: PartId; name: string; spec: string }[] = [
  { id: 'you', name: 'You', spec: 'goal and exceptions' },
  { id: 'mission', name: 'Mission', spec: '9 rules, 1 stopping point' },
  { id: 'memory', name: 'Memory', spec: '5 facts, 3 files' },
  { id: 'tools', name: 'Tools', spec: '5 allowed, 1 needs you' },
  { id: 'agents', name: 'Agents', spec: '1, or 4 side by side' },
  { id: 'evaluation', name: 'Evaluation', spec: '6 cases, 3 runs each' },
]

export interface Week {
  part: PartId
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
    part: 'mission',
    name: 'Mission',
    date: '2 February',
    build: 'What done means, what the agents decide, and where they stop.',
    yours: 'The specification of your system',
    finding: { figure: '2×', text: 'Prompts that leave requirements out are twice as likely to get worse when the model or the prompt changes.', cite: 'Yang et al., What Prompts Don’t Say, 2025', href: 'https://arxiv.org/abs/2505.13360' },
  },
  {
    part: 'memory',
    name: 'Memory',
    date: '9 February',
    build: 'What your company knows and agreed, with a source and a date on every fact.',
    yours: 'A memory you can read, correct and search',
    finding: { figure: '−39%', text: 'Average drop in performance when a task arrives over several chat turns instead of all at once.', cite: 'Laban et al., LLMs Get Lost In Multi-Turn Conversation, 2025', href: 'https://arxiv.org/abs/2505.06120' },
  },
  {
    part: 'tools',
    name: 'Tools',
    date: '16 February',
    build: 'Your data and your software, with permissions enforced in code. Then we attack it.',
    yours: 'A tool server that refuses what you didn’t allow',
    finding: { figure: '>90%', text: 'Success rate of attacks against most of 12 published defences. So the hard limits sit outside the AI.', cite: 'Nasr et al., The Attacker Moves Second, 2025', href: 'https://arxiv.org/abs/2510.09023' },
  },
  {
    part: 'agents',
    name: 'Agents',
    date: '23 February',
    build: 'One agent or several. You run both on the same work and keep the smaller one that holds up.',
    yours: 'A comparison of quality, time and cost',
    finding: { figure: '+81% to −70%', text: 'What several agents did to results compared with one, across 260 setups. It depends on the job.', cite: 'Kim et al., Towards a Science of Scaling Agent Systems, 2026', href: 'https://arxiv.org/abs/2512.08296' },
  },
  {
    part: 'evaluation',
    name: 'Evaluation',
    date: '2 March',
    build: 'Your hardest cases become the test. The system runs them again and again before anything goes live.',
    yours: 'A test suite that says release or hold',
    finding: { figure: '<25%', text: 'Chance that a GPT-4o agent solved the same retail task in all eight of eight attempts. One good run says little.', cite: 'Yao et al., τ-bench, 2024', href: 'https://arxiv.org/abs/2406.12045' },
  },
  {
    part: 'you',
    name: 'Handover',
    date: '9 March',
    build: 'Somebody else runs it from your files, without asking you. Your decisions stay yours.',
    yours: 'A system your team can operate',
    finding: { figure: '97% → 88%', text: 'Success before and after the same tasks were reworded. Your colleague will use other words than you.', cite: 'Gupta, ReliabilityBench, 2026', href: 'https://arxiv.org/abs/2601.06112' },
  },
]

/** Jobs a member could bring: what the agents do, and what stays with the founder. */
export const JOBS = [
  { name: 'Quotes', does: 'Reads the request, prices it and writes the offer', keep: 'prices above your limit' },
  { name: 'Follow-ups', does: 'Tracks who has gone quiet and drafts the next message', keep: 'what goes out under your name' },
  { name: 'Invoices', does: 'Finds late payers and writes the right reminder', keep: 'disputes and exceptions' },
  { name: 'Weekly numbers', does: 'Collects the figures and flags what moved', keep: 'what to do about it' },
  { name: 'Customer questions', does: 'Answers from your own documents, with the source', keep: 'refunds and complaints' },
  { name: 'Research', does: 'Reads the market and briefs you before a decision', keep: 'what happens next' },
]

export interface Trial {
  id: string
  name: string
  /** Parts that were missing in this run. `files` are the three files on the memory plate. */
  out: (PartId | 'files')[]
  agents: 'one' | 'four' | 'checked'
  accepted: number
  runs: number
  text: string
}

/** Every setup a reader can switch to was measured. None is calculated. */
export const TRIALS: Trial[] = [
  { id: 'all', name: 'Everything in place', out: [], agents: 'one', accepted: 18, runs: 18, text: 'Six Mondays of unpaid invoices, three runs each. A program checked every answer.' },
  { id: 'memory', name: 'Without memory', out: ['memory'], agents: 'one', accepted: 9, runs: 18, text: 'A client had promised by phone to pay on 12 February. The agent didn’t know, and decided to send a reminder.' },
  { id: 'files', name: 'Without the files', out: ['files'], agents: 'one', accepted: 18, runs: 18, text: 'The result stayed the same, so this system doesn’t need them.' },
  { id: 'request', name: 'Only the request you’d type', out: ['mission', 'memory'], agents: 'one', accepted: 0, runs: 18, text: 'It set a deadline in 43 emails. The owner never wants one, and had never said so.' },
  { id: 'four', name: 'Four agents side by side', out: [], agents: 'four', accepted: 3, runs: 3, text: 'Sixty invoices at once took 10 seconds and 10 cents. One agent needed 26 seconds and 8 cents.' },
  { id: 'checked', name: 'A second agent that checks', out: [], agents: 'checked', accepted: 3, runs: 3, text: 'The same sixty invoices cost 17 cents where one agent cost 8. It had nothing to correct.' },
]
