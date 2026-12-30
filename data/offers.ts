/**
 * Everything a visitor or their agent can be offered, with its price. The proposal on /start and
 * /architect and the MCP tools read this file. Each linked page stays the authority on its own terms:
 * scripts/tests/offers.test.mjs fails when a price below differs from the page it links to.
 * Leave out anything a visitor cannot ask for today.
 */
export type OfferId = 'guide' | 'question' | 'lab' | 'assessment' | 'sprint' | 'partner' | 'foundry' | 'circle'

export interface Offer {
  id: OfferId
  name: string
  price: string
  /** What the person does or receives, in one sentence. */
  gets: string
  includes: readonly string[]
  action: string
  href: string
  /** The file that owns the price. Free offers have none. */
  source?: string
  /** The engagement to preselect in the form on /work-with-me. */
  form?: 'assessment' | 'sprint' | 'partner'
}

export const LAB_OFFER = {
  name: 'Orchestrator Lab',
  price: '€1,490 plus VAT',
  /** Midnight in Amsterdam on the first day. The class then leaves every list by itself. */
  starts: '2027-02-01T00:00:00+01:00',
  href: '/orchestrator-lab',
} as const

export const labIsOpen = (now = new Date()) => now.getTime() < Date.parse(LAB_OFFER.starts)

export const OFFERS: Record<OfferId, Offer> = {
  guide: {
    id: 'guide',
    name: 'First Agent Primer',
    price: 'Free',
    gets: 'Build, test and deploy a first agent from a working TypeScript example.',
    includes: ['The full code', 'Three test cases to copy', 'No email needed'],
    action: 'Read the guide',
    href: '/guides/first-agent-primer',
  },
  question: {
    id: 'question',
    name: 'One question to me',
    price: 'Free to ask',
    gets: 'Write down the decision and what depends on it, and email it to me.',
    includes: ['Nothing is booked or charged', 'I tell you if I am the wrong person for it'],
    action: 'Write to me',
    href: '/connect',
  },
  lab: {
    id: 'lab',
    name: LAB_OFFER.name,
    price: LAB_OFFER.price,
    gets: 'Six live weeks from 1 February. You build one system for a real job in your company, and I review it in writing every week.',
    includes: ['Ten seats, a live session on Tuesday evening', 'Tests that show whether your system works', 'Leave until 3 March and get all your money back'],
    action: 'See the six weeks',
    href: LAB_OFFER.href,
    source: 'data/orchestrator-lab.ts',
  },
  assessment: {
    id: 'assessment',
    name: 'AI Architecture Assessment',
    price: 'From €3,000',
    gets: 'I review the AI you run today and the infrastructure under it. You get the gaps and the order to fix them in.',
    includes: ['Current-state analysis', 'Gap assessment', 'Prioritized roadmap'],
    action: 'Ask for an assessment',
    href: '/work-with-me',
    source: 'app/work-with-me/StudioClient.tsx',
    form: 'assessment',
  },
  sprint: {
    id: 'sprint',
    name: 'Architecture Sprint',
    price: 'From €8,000',
    gets: 'In one to two weeks I design the whole solution for one use case, so your developers can build from it.',
    includes: ['Solution architecture and technology choices', 'What it costs to run', 'An implementation plan'],
    action: 'Ask for a sprint',
    href: '/work-with-me',
    source: 'app/work-with-me/StudioClient.tsx',
    form: 'sprint',
  },
  partner: {
    id: 'partner',
    name: 'Architecture Partner',
    price: 'From €3,000 a month',
    gets: 'Architecture reviews, design sessions and coaching every month.',
    includes: ['Architecture reviews', 'Design sessions', 'Team coaching'],
    action: 'Ask about a partnership',
    href: '/work-with-me',
    source: 'app/work-with-me/StudioClient.tsx',
    form: 'partner',
  },
  foundry: {
    id: 'foundry',
    name: 'The Foundry',
    price: 'Priced after a call',
    gets: 'I install the whole setup in your business: your site, the written rules your AI works by, and a check on every claim before it is published.',
    includes: ['A record of decisions', 'You own all of it', 'You apply first, and I read every application'],
    action: 'Read the criteria and apply',
    href: '/foundry',
    source: 'app/foundry/page.tsx',
  },
  circle: {
    id: 'circle',
    name: 'Founder’s Circle',
    price: '€2,997 a quarter',
    gets: 'We work through your hard decisions together for a quarter.',
    includes: ['Four hours of calls', 'A written brief for the quarter', 'A reply to your email within 48 hours on weekdays'],
    action: 'See what a quarter includes',
    href: '/founders-circle',
    source: 'app/founders-circle/page.tsx',
  },
}
