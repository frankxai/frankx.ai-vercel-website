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
  /** Its label on the stack. */
  layer: string
  date: string
  title: string
  build: string
  /** What the member makes, with the values the reference system really has. */
  file: string
  rows: [string, string][]
  /** The published result behind the week, checked at the source on 22 December 2026. */
  finding: { figure: string; text: string; cite: string; href: string }
}

export const WEEKS: Week[] = [
  {
    name: 'Direct',
    layer: 'Specification',
    date: '2 February',
    title: 'The specification',
    build: 'You turn one process into a specification an agent can execute and a program can check: the outcome, the decisions that stay yours, its authority, and the point where it stops.',
    file: 'mission.json',
    rows: [
      ['decisions', '9 rules, in order'],
      ['authority', '5 tools allowed, 1 needs approval'],
      ['acceptance', '3 conditions a program can test'],
      ['budget', '6 model calls, $0.50, 180 s per run'],
      ['stop', 'when an input or a rule cannot be read'],
    ],
    finding: { figure: '2×', text: 'Prompts that leave requirements out are twice as likely to get worse when the model or the prompt changes.', cite: 'Yang et al., What Prompts Don’t Say, 2025', href: 'https://arxiv.org/abs/2505.13360' },
  },
  {
    name: 'Remember',
    layer: 'Memory',
    date: '9 February',
    title: 'Context and memory',
    build: 'You decide what the agent sees on every run and what it looks up. Lasting facts move out of the chat into a memory you can audit, correct and test.',
    file: 'memory.jsonl',
    rows: [
      ['on', 'the day the fact became true'],
      ['about', 'the customer or subject it belongs to'],
      ['says', 'the fact itself'],
      ['source', 'who said it, and where'],
      ['supersedes', 'the older entry it replaces'],
    ],
    finding: { figure: '−39%', text: 'Average drop in performance when a task arrives over several chat turns instead of all at once, in more than 200,000 simulated conversations.', cite: 'Laban et al., LLMs Get Lost In Multi-Turn Conversation, 2025', href: 'https://arxiv.org/abs/2505.06120' },
  },
  {
    name: 'Equip',
    layer: 'Tools',
    date: '16 February',
    title: 'Tools and permissions',
    build: 'You connect one of your own sources through the Model Context Protocol. Permissions are enforced in the server’s code, where no prompt can change them. Then you try to break in.',
    file: 'MCP server',
    rows: [
      ['read_case', 'allow'],
      ['read_source', 'allow'],
      ['draft_reminder', 'allow'],
      ['send_reminder', 'approval, for those exact words'],
      ['anything else', 'deny'],
    ],
    finding: { figure: '>90%', text: 'Success rate of adaptive attacks against most of 12 published defences for language models. So the hard limits have to sit outside the model.', cite: 'Nasr et al., The Attacker Moves Second, 2025', href: 'https://arxiv.org/abs/2510.09023' },
  },
  {
    name: 'Orchestrate',
    layer: 'Agents',
    date: '23 February',
    title: 'One agent or several',
    build: 'You run the same cases with one agent, with a checker, and split over parallel agents. Every agent that adds neither quality, speed nor savings goes.',
    file: 'compare.json',
    rows: [
      ['one agent', '3 of 3 accepted, 26 s, $0.083'],
      ['with a checker', '3 of 3 accepted, 34 s, $0.169'],
      ['split over four', '3 of 3 accepted, 10 s, $0.101'],
      ['decision', 'keep the split, drop the checker'],
    ],
    finding: { figure: '+81% to −70%', text: 'Range of results for multi-agent systems against a single agent, across 260 configurations. The structure of the task decides which one you get.', cite: 'Kim et al., Towards a Science of Scaling Agent Systems, 2026', href: 'https://arxiv.org/abs/2512.08296' },
  },
  {
    name: 'Prove',
    layer: 'Evaluation',
    date: '2 March',
    title: 'Evaluation and release',
    build: 'You build a regression suite from your hardest cases and run each one several times. A release gate says yes or no, and you know what one accepted result costs, your own review time included.',
    file: 'latest.json',
    rows: [
      ['runs', '35, five for each case'],
      ['accepted', '35'],
      ['verdict', 'release'],
      ['model cost', '$0.02 per accepted result'],
      ['with 3 min of review', '$4.52 per accepted result'],
    ],
    finding: { figure: '<25%', text: 'Chance that a GPT-4o agent solved the same retail task in all eight of eight attempts. A single good run says little.', cite: 'Yao et al., τ-bench, 2024', href: 'https://arxiv.org/abs/2406.12045' },
  },
  {
    name: 'Operate',
    layer: 'Operations',
    date: '9 March',
    title: 'Operations and handover',
    build: 'Specification, memory, tools, cases and evidence become one repository. A colleague who has never seen it runs it and gets an accepted result, without asking you anything.',
    file: 'handover check',
    rows: [
      ['cases', 'at least 5 real ones, 2 that may never fail'],
      ['memory', 'every fact has a source and a date'],
      ['control', 'one decision stays with a person'],
      ['evidence', 'belongs to exactly this version'],
      ['second person', 'got an accepted result'],
    ],
    finding: { figure: '97% → 88%', text: 'Agent success before and after the same tasks were reworded without changing their meaning. Your colleague will use other words than you.', cite: 'Gupta, ReliabilityBench, 2026', href: 'https://arxiv.org/abs/2601.06112' },
  },
]

/** Sixty invoices in one run, three runs per setup. */
export const SETUPS = [
  { setup: 'One agent', seconds: 26.4, usd: 0.0829, accepted: 3, runs: 3 },
  { setup: 'One agent and a checker', seconds: 33.8, usd: 0.1692, accepted: 3, runs: 3 },
  { setup: 'Split over four agents', seconds: 10.3, usd: 0.1012, accepted: 3, runs: 3 },
]

/** Six cases, three runs each. */
export const CONTEXT = [
  { setup: 'The request a user would type', accepted: 0, runs: 18 },
  { setup: 'With the specification, without memory', accepted: 9, runs: 18 },
  { setup: 'With the specification and memory', accepted: 18, runs: 18 },
]
