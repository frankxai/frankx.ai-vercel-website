import { OFFERS, labIsOpen, type Offer, type OfferId } from '../../data/offers.ts'

/**
 * Two answers choose one next step. Fixed rules, so the visitor, their agent and the tests all get the
 * same result, and a free answer stays free when that is the honest one.
 */
export type Builder = 'me' | 'team' | 'for-me' | 'undecided'

export const BUILDERS: readonly { id: Builder; label: string; detail: string }[] = [
  { id: 'me', label: 'I build it', detail: 'You write the prompts, the code or both.' },
  { id: 'team', label: 'My team builds it', detail: 'You have people who can build from a good design.' },
  { id: 'for-me', label: 'Someone sets it up for me', detail: 'You want to use it and own it.' },
  { id: 'undecided', label: 'I have to decide something first', detail: 'You are not ready to build yet.' },
]

export type Detail =
  | 'only-me' | 'others'
  | 'new' | 'running'
  | 'one-system' | 'whole-business'
  | 'one-decision' | 'every-month'

export const DETAILS: Record<Builder, { question: string; options: readonly { id: Detail; label: string }[] }> = {
  me: {
    question: 'Who notices when it gets something wrong?',
    options: [
      { id: 'only-me', label: 'Only me' },
      { id: 'others', label: 'My team or my customers' },
    ],
  },
  team: {
    question: 'Is something running already?',
    options: [
      { id: 'new', label: 'No, we start from here' },
      { id: 'running', label: 'Yes, and it needs a review' },
    ],
  },
  'for-me': {
    question: 'How much should be set up?',
    options: [
      { id: 'one-system', label: 'One system for one job' },
      { id: 'whole-business', label: 'The setup for my whole business' },
    ],
  },
  undecided: {
    question: 'How often do these decisions come up?',
    options: [
      { id: 'one-decision', label: 'This is one decision' },
      { id: 'every-month', label: 'There is another one every month' },
    ],
  },
}

type Rule = { offer: OfferId; title: string; because: string; later?: OfferId; laterWhen?: string }

const RULES: Record<Detail, Rule> = {
  'only-me': {
    offer: 'guide',
    title: 'Build it yourself. You do not need me for this',
    because: 'You are the only one affected when it is wrong, so the cheapest way to learn is to run it this week.',
    later: 'lab',
    laterWhen: 'When other people start to depend on it',
  },
  others: {
    offer: 'lab',
    title: 'Build it with a review every week',
    because: 'Other people will rely on what you build, so you want tests and a second reader before they do.',
    later: 'circle',
    laterWhen: 'When the system works and the decisions around it get harder',
  },
  new: {
    offer: 'sprint',
    title: 'Get the design before your team builds',
    because: 'Your team can build. A design they agree on first is cheaper to change than a system they have finished.',
    later: 'partner',
    laterWhen: 'When your team wants a review every month',
  },
  running: {
    offer: 'assessment',
    title: 'Find the gaps in what you already run',
    because: 'Something works already, so start by finding out what to keep and what to fix first.',
    later: 'sprint',
    laterWhen: 'When the review shows one part that needs a new design',
  },
  'one-system': {
    offer: 'sprint',
    title: 'Have the system designed, ready to build',
    because: 'One job needs one clear design. You get the plan and the running costs, and any developer can build from them. If you have nobody to build it, say so when you write.',
    later: 'partner',
    laterWhen: 'When you want someone to look after the design',
  },
  'whole-business': {
    offer: 'foundry',
    title: 'Have the whole setup installed',
    because: 'You want the business to run on it, so the rules, the checks and the site have to fit together.',
    later: 'circle',
    laterWhen: 'When it runs and you want to think ahead each quarter',
  },
  'one-decision': {
    offer: 'question',
    title: 'Ask me the question first',
    because: 'One decision rarely needs a project. Write down what you have to choose and what depends on it.',
    later: 'circle',
    laterWhen: 'When the next hard decision is already waiting',
  },
  'every-month': {
    offer: 'circle',
    title: 'Think it through with me for a quarter',
    because: 'The decisions keep coming, so you want someone who already knows your company when the next one arrives.',
  },
}

export type Recommendation = {
  title: string
  because: string
  offer: Offer
  later: { offer: Offer; when: string } | null
}

export const DETAIL_IDS = Object.keys(RULES) as [Detail, ...Detail[]]

export function recommend(detail: Detail, now = new Date()): Recommendation {
  const open = labIsOpen(now)
  const rule = RULES[detail]
  const closed = rule.offer === 'lab' && !open
  // Once the class has started, the honest next step is the free guide and a question.
  const offer = OFFERS[closed ? 'guide' : rule.offer]
  const laterId = closed ? 'question' : rule.later === 'lab' && !open ? 'question' : rule.later
  return {
    title: closed ? 'Build it yourself, then ask me about the hard part' : rule.title,
    because: rule.because,
    offer,
    later: laterId ? { offer: OFFERS[laterId], when: closed ? 'When one decision is expensive to get wrong' : rule.laterWhen ?? '' } : null,
  }
}

/** What is on offer right now, in order of commitment. */
export function openOffers(now = new Date()): Offer[] {
  return Object.values(OFFERS).filter((offer) => offer.id !== 'lab' || labIsOpen(now))
}

/** The page to open, with the engagement already chosen where the form supports it. */
export const offerPath = (offer: Offer) => (offer.form ? `${offer.href}?offer=${offer.form}#contact` : offer.href)
