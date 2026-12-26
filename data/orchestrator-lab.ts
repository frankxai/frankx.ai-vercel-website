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
  { id: 'you', name: 'You', spec: 'goal, approval, exceptions' },
  { id: 'mission', name: 'Specification', spec: '9 rules, 1 stop condition' },
  { id: 'memory', name: 'Memory', spec: '5 dated facts, 3 files' },
  { id: 'tools', name: 'Tools', spec: '5 allowed, 1 needs approval' },
  { id: 'agents', name: 'Orchestration', spec: '1 agent, or 4 in parallel' },
  { id: 'evaluation', name: 'Evaluation', spec: '6 test cases, 3 runs each' },
]

export interface Week {
  part: PartId
  name: string
  date: string
  /** What the member does that week, with the technique named. */
  build: string
  /** The component it adds to the member's own system. */
  yours: string
  /** The published result behind the week, checked at the source on 22 December 2026. */
  finding: { figure: string; text: string; cite: string; href: string }
}

export const WEEKS: Week[] = [
  {
    part: 'mission',
    name: 'Mission specification',
    date: '2 February',
    build: 'You define the outcome, the decision rules, the agent’s authority, the acceptance criteria and the stop condition. Rules you leave out are decided by the model, so week one makes them explicit.',
    yours: 'A versioned mission specification',
    finding: { figure: '2×', text: 'Prompts that leave requirements out are twice as likely to get worse when the model or the prompt changes.', cite: 'Yang et al., What Prompts Don’t Say, 2025', href: 'https://arxiv.org/abs/2505.13360' },
  },
  {
    part: 'memory',
    name: 'Context engineering and memory',
    date: '9 February',
    build: 'You select the information each case needs and store it as facts with a source and a date. An ablation study shows which of it changes the result.',
    yours: 'A searchable memory with a source for every fact',
    finding: { figure: '−39%', text: 'Average drop in performance when a task arrives over several chat turns instead of all at once.', cite: 'Laban et al., LLMs Get Lost In Multi-Turn Conversation, 2025', href: 'https://arxiv.org/abs/2505.06120' },
  },
  {
    part: 'tools',
    name: 'Tools and containment',
    date: '16 February',
    build: 'You connect your data through the Model Context Protocol, the open standard for giving models access to tools. The server enforces permissions in code, an approval covers only the exact text you approved, and we test the system with prompt injection attacks.',
    yours: 'A tool server with enforced permissions',
    finding: { figure: '>90%', text: 'Success rate of attacks against most of 12 published defences. Hard limits therefore belong outside the model.', cite: 'Nasr et al., The Attacker Moves Second, 2025', href: 'https://arxiv.org/abs/2510.09023' },
  },
  {
    part: 'agents',
    name: 'Orchestration',
    date: '23 February',
    build: 'You compare one agent with established multi-agent patterns on quality, latency and cost. In our batch of sixty invoices, four parallel agents took 10.3 seconds and $0.10 per run. One agent took 26.4 seconds and $0.08. Both passed all three runs.',
    yours: 'An architecture chosen on measurements',
    finding: { figure: '+81% to −70%', text: 'Change in performance when several agents replace one, across 260 configurations. The task decides which.', cite: 'Kim et al., Towards a Science of Scaling Agent Systems, 2026', href: 'https://arxiv.org/abs/2512.08296' },
  },
  {
    part: 'evaluation',
    name: 'Evaluation',
    date: '2 March',
    build: 'Your hardest real cases become a test set. The system runs each case repeatedly, graders score every run, and a release threshold decides whether a version goes into use.',
    yours: 'An evaluation suite with a release gate',
    finding: { figure: '<25%', text: 'Chance that a GPT-4o agent solved the same retail task in all eight of eight attempts. A single successful run is weak evidence.', cite: 'Yao et al., τ-bench, 2024', href: 'https://arxiv.org/abs/2406.12045' },
  },
  {
    part: 'you',
    name: 'Operations and handover',
    date: '9 March',
    build: 'A second person runs the system from its repository without your help. Every point where they get stuck is a gap in the documentation, and you close it.',
    yours: 'A system your team can operate',
    finding: { figure: '97% → 88%', text: 'Success before and after the same tasks were reworded. A second operator will phrase requests differently.', cite: 'Gupta, ReliabilityBench, 2026', href: 'https://arxiv.org/abs/2601.06112' },
  },
]

/** Published engineering practice the six weeks apply. Every statement was checked at its source on 25 December 2026. */
export const PRACTICE = [
  { who: 'Anthropic', topic: 'Orchestration patterns', text: 'Its guide to building agents documents prompt chaining, routing, parallelization, orchestrator-workers and evaluator-optimizer. Week four tests the ones that fit your process.', cite: 'Building effective agents', href: 'https://www.anthropic.com/research/building-effective-agents' },
  { who: 'Google Research, Google DeepMind and MIT', topic: 'Scaling agent systems', text: 'Across 260 configurations, moving from one agent to several changed performance by between +80.8% and −70.0%, depending on the task. The Lab therefore measures an architecture before adopting it.', cite: 'Towards a Science of Scaling Agent Systems', href: 'https://arxiv.org/abs/2512.08296' },
  { who: 'OpenAI', topic: 'One agent first', text: 'Its agent track recommends several agents only where tasks are separate and their instructions or tools are complex. The Lab uses the same starting point.', cite: 'Building agents', href: 'https://developers.openai.com/tracks/building-agents' },
  { who: 'Anthropic', topic: 'Containment', text: 'Its users approved roughly 93% of permission prompts, and attention fell as prompts increased. The Lab puts limits in the tool server and reserves approval for the action that leaves your company.', cite: 'How we contain Claude', href: 'https://www.anthropic.com/research/how-we-contain-claude' },
  { who: 'Model Context Protocol', topic: 'Tool access', text: 'The reference server is built with the official open-source SDK, so it can connect to any compatible client.', cite: 'Protocol documentation', href: 'https://modelcontextprotocol.io' },
]

/** Where the three kinds of work go. */
export const ROLES = [
  { who: 'Software', text: 'Handles everything with one right answer: dates, sums, permissions and limits. It gives the same result every time, and nobody can talk it into an exception.' },
  { who: 'AI', text: 'Handles what is worded differently every time: reading a message, comparing two texts, writing a reply. Its answer is a proposal until it passes the checks.' },
  { who: 'You', text: 'Write the rules, settle the exceptions and approve what leaves the company. Your attention goes to the few cases that need it.' },
] as const

export const REVIEW_URL = 'https://www.agenticincome.ai/workbench/site-review'

/** The same five steps in two systems we built. Review: agenticincome lib/site-review. Invoices: case 02 of the reference system. */
export const DIVISION: { who: (typeof ROLES)[number]['who']; review: string; invoices: string }[] = [
  { who: 'You', review: 'The owner gives the address and confirms the check is allowed. What counts as urgent is fixed beforehand: anything that stops a customer comes first.', invoices: 'The owner writes nine decision rules. One of them: if a customer promised a payment date, wait until that date has passed.' },
  { who: 'Software', review: 'Opens up to three pages at phone and computer size, tries the forms and presses the buttons. Anything that would really be sent is blocked.', invoices: 'Looks up what was known on that Monday. Brightwater Accountants promised by phone to pay invoice 1187 on 12 February.' },
  { who: 'AI', review: 'Reads the pages as a customer would and finds two that disagree: “Join the waitlist” and “The waitlist is closed right now.”', invoices: 'Reads the invoice, the rules and the promise. The invoice is 66 days late, and the answer is still to wait.' },
  { who: 'Software', review: 'Looks up both quotations on the page. A finding that quotes words which are not there is dropped. The rest are put in the fixed order.', invoices: 'Checks that every invoice has exactly one action, and that every email names the right amount and sets no deadline.' },
  { who: 'You', review: 'The owner sees three fixes, each with a picture of the place, and decides what to change.', invoices: 'The owner approves each email. The approval covers those exact words. If one word changes, the system asks again.' },
]

/** Processes a member could bring, divided the same way. */
export const JOBS = [
  { name: 'Quotations', does: 'Reads the request and drafts the offer', checks: 'every price and total against your list', keep: 'prices above your limit' },
  { name: 'Follow-ups', does: 'Reads the conversation and drafts the next message', checks: 'who is due, and that nobody hears twice', keep: 'what is sent under your name' },
  { name: 'Accounts receivable', does: 'Reads the replies and drafts the right reminder', checks: 'amounts, due dates and payments received', keep: 'disputes and exceptions' },
  { name: 'Weekly reporting', does: 'Explains what changed and drafts the report', checks: 'every figure against its source', keep: 'the response' },
  { name: 'Customer questions', does: 'Finds the answer in your documents and writes it', checks: 'that every quoted passage exists', keep: 'refunds and complaints' },
  { name: 'Market research', does: 'Compares the sources and drafts a decision brief', checks: 'that every quotation is in its source', keep: 'the direction you take' },
]

export interface Trial {
  id: string
  name: string
  /** Parts that were missing in this run. */
  out: PartId[]
  accepted: number
  runs: number
  /** The result in words, then what happened. */
  says: string
  text: string
}

/** The ablation study. Every configuration a reader can switch to was measured. None is calculated. */
export const TRIALS: Trial[] = [
  { id: 'all', name: 'Complete system', out: [], accepted: 18, runs: 18, says: '18 of 18 runs accepted', text: 'The specification supplies the owner’s decision rules, and memory supplies what was agreed with each client.' },
  { id: 'memory', name: 'Memory removed', out: ['memory'], accepted: 9, runs: 18, says: '9 of 18 runs accepted', text: 'One client had agreed by phone to pay on 12 February. The agent had no record of it and scheduled a reminder.' },
  { id: 'request', name: 'Specification and memory removed', out: ['mission', 'memory'], accepted: 0, runs: 18, says: '0 of 18 runs accepted', text: 'Given only a typical one-line request, the agent wrote payment deadlines into 43 emails. The owner’s policy is to set none.' },
]
