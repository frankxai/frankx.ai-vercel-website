/** Everything /orchestrator-lab shows. The email and the numbers come from public/data/orchestrator-lab/invoices-2026-12-22.json. */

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

/** One email from the recorded runs, word for word. `mark` points at the note beside it. */
export const EMAIL: { subject: string; body: { text: string; mark?: 1 | 2 }[][] } = {
  subject: 'Invoice 1187 - EUR 743.20 overdue since 4 December',
  body: [
    [{ text: 'Hi Elif,' }],
    [{ text: 'Invoice 1187 for EUR 743.20 was due on 4 December 2026, and we have not yet received the payment.' }],
    [
      { text: 'I understand there is a new person in your finance team.', mark: 1 },
      { text: ' Could you pass this on to them and ' },
      { text: 'let me know this week', mark: 2 },
      { text: ' on what date it will be paid? If it is easier for me to contact them directly, just send me their name and email address. I can also resend the invoice if they need it.' },
    ],
    [{ text: 'If the payment is already on its way, please ignore this message.' }],
    [{ text: 'Kind regards,' }],
    [{ text: 'Zandpad' }],
  ],
}

export const RESULTS = [
  { setup: 'The request you would type', right: 0 },
  { setup: 'Noor’s rules, written down', right: 9 },
  { setup: 'Her rules, and a memory of what was agreed', right: 18 },
]
export const RUNS = 18

export interface Job {
  id: string
  name: string
  alt: string
  now: string
  build: string
  yours: string
  /** Put into the form when the reader takes this job to the call. */
  brief: string
}

export const JOBS: Job[] = [
  {
    id: 'proposals',
    name: 'Proposals',
    alt: 'An architect corrects a printed proposal by lamplight, a cardboard model beside the page.',
    now: 'You rewrite the last one at night and hope the old client’s name is gone.',
    build: 'A system that drafts from your past proposals, your prices and your call notes, and stops when a number has no source.',
    yours: 'The price, the promise and the send button.',
    brief: 'Proposals. Today I write them myself, and it takes me about',
  },
  {
    id: 'updates',
    name: 'Client updates',
    alt: 'A builder stands in a half finished shop at sunset, phone at the ear, drawings under one arm.',
    now: 'Every client wants to know where things stand, and only you know.',
    build: 'A system that collects the week from your notes and messages, writes the update your way and marks what it isn’t sure about.',
    yours: 'What you would rather say on the phone.',
    brief: 'Client updates. Every week I have to',
  },
  {
    id: 'invoices',
    name: 'Unpaid invoices',
    alt: 'A restaurant owner sorts paper invoices after closing time, chairs up on the tables.',
    now: 'Reminders go out when you find the time, in whatever mood you’re in.',
    build: 'A system that gives every open invoice one next step on Monday, following your rules and what you agreed with that client.',
    yours: 'Every complaint, and every email before it leaves.',
    brief: 'Unpaid invoices. At the moment we chase them by',
  },
  {
    id: 'research',
    name: 'Research',
    alt: 'A consultant with folded arms studies a wall of pinned pages in low afternoon sun.',
    now: 'Forty tabs, three numbers that disagree, and a meeting at nine.',
    build: 'A system that reads your sources on a schedule, keeps each claim next to where it came from and tells you what changed.',
    yours: 'What you conclude from it.',
    brief: 'Research. What I need to know every week or month is',
  },
]

/** The six weeks. `name` is the capability in lab.json, in the Academy repository under curricula/orchestrator-lab. */
export const WEEKS = [
  { name: 'Direct', date: '2 February', title: 'Say what you want.', learn: 'Your AI has been making small decisions for you without telling you. You find them, and write down your own.', leave: 'A brief it can carry out, tested on a job that once went badly' },
  { name: 'Remember', date: '9 February', title: 'Give it a memory.', learn: 'Prices, promises, who is touchy about what. Every fact gets a date and a source, so an old one can be replaced.', leave: 'A system that still knows in March what you agreed in February' },
  { name: 'Equip', date: '16 February', title: 'Connect it, with limits.', learn: 'It reads your real files. What it must never do is blocked in the connection itself, whatever a clever message tells it.', leave: 'One live connection that you tried to break yourself, and half an hour alone with Frank' },
  { name: 'Orchestrate', date: '23 February', title: 'Find the right team.', learn: 'One agent, or several with a checker? You run both on the same work and send home whoever adds nothing.', leave: 'A setup you chose from your own numbers' },
  { name: 'Prove', date: '2 March', title: 'Let it fail in private.', learn: 'You give it the hardest cases from your own work, with answers you wrote beforehand. It goes to work when it passes.', leave: 'A test that can say no, and the price of one good result' },
  { name: 'Operate', date: '9 March', title: 'Leave the room.', learn: 'Someone who has never seen your system runs it, and you answer no questions. Then you start on the next job.', leave: 'A system that works when you’re not there' },
]
