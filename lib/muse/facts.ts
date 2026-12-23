/**
 * Every product fact on /muse, with the page it came from. Meta changes these often:
 * re-read the sources before moving `CHECKED_ON`.
 */
export const CHECKED_ON = '2026-12-23'
export const CHECKED_ON_LABEL = '23 December 2026'

export const SOURCES = {
  data: {
    label: 'Meta Help Centre: how to manage your Muse data',
    href: 'https://www.meta.com/en-gb/help/superintelligence/2225571704857152/',
  },
  connectors: {
    label: 'Meta Help Centre: how Muse works with connectors',
    href: 'https://www.meta.com/en-gb/help/superintelligence/1687253048996149/',
  },
  launch: {
    label: 'Meta newsroom: Muse in the EU, 7 December 2026',
    href: 'https://about.fb.com/news/2026/12/meet-muse-your-personal-ai-agent-now-in-the-eu/',
  },
} as const

export const SWITCHES = [
  {
    name: 'Help improve our AI models',
    state: 'On at first use with a secure virtual machine',
    where: 'Settings, then Data controls',
    what: 'While it is on, Meta may use your interactions with Muse to train its models. Meta says it does not use interactions with a Confidential VM for this.',
    source: SOURCES.data,
  },
  {
    name: 'Interests Connector',
    state: 'Connected for sign-ups from 22 December 2026',
    where: 'Settings, then Connectors',
    what: 'It shares a summary of your interests with your other Meta accounts in the same Accounts Centre. Meta says ads will not use it before 31 March 2027.',
    source: SOURCES.connectors,
  },
] as const

export const ROLES = [
  {
    id: 'errands',
    job: 'Errands and follow-ups',
    holder: 'Muse',
    alone: 'Find options, compare, draft',
    asks: 'Sending, booking, buying',
    rule: 'Show me the exact final version and wait for my yes. My yes covers that one version.',
  },
  {
    id: 'thinking',
    job: 'Thinking and planning',
    holder: 'ChatGPT',
    alone: 'Read what I paste, outline, question my plan',
    asks: 'Saving or sharing anything about other people',
    rule: 'Say which parts are confirmed, which are your proposal and which you do not know.',
  },
  {
    id: 'building',
    job: 'Building',
    holder: 'Claude or Claude Code',
    alone: 'Work on a branch, run tests, return proof',
    asks: 'Merging, deploying, deleting',
    rule: 'Return the result with proof for every done-when check. Do not mark it accepted.',
  },
  {
    id: 'research',
    job: 'A second view',
    holder: 'Grok',
    alone: 'Collect public posts and sources with links',
    asks: 'Replying, posting, contacting anyone',
    rule: 'Give the link and the date for every item. Leave out what you cannot link.',
  },
] as const

/** What the hub hands to the AI Architect, through lib/architect/intake. */
export const TEAM_WORKING_STYLE =
  'As a small team of AI assistants. Say which job each one holds (for example Muse, ChatGPT, Claude or Claude Code), what it may do alone, what needs my yes, and how work is handed back.'

export const WEEK_STARTERS = [
  'Following up with clients after calls takes me most of Friday.',
  'I publish weekly and repurposing one piece takes two days.',
  'Bookings, invoices and replies interrupt every deep work block.',
] as const

export const STARTER_KIT_PATH = '/muse/ai-team-starter-kit.md'
