/**
 * How FrankX Advisory presents its two sessions. Price, length and address come from
 * lib/sessions/offers.ts, the only offer record. The examples come from lib/sessions/sample-packs.ts.
 * Nothing here takes money: a request reaches Frank, who confirms a time and sends the invoice.
 */
import { formatSessionPrice, REPLY_WORKING_DAYS, SESSION_OFFERS, type SessionKey } from '../sessions/offers.ts'
import { FRANKX_TOOLS } from './routes.ts'
import { SAMPLE_PACKS } from '../sessions/sample-packs.ts'

export type { SessionKey } from '../sessions/offers.ts'

export const ADVISORY_NAME = 'FrankX Advisory'
export const CONTACT_EMAIL = 'frank@frankx.ai'
const DAYS = ['zero', 'one', 'two', 'three', 'four', 'five'][REPLY_WORKING_DAYS] ?? String(REPLY_WORKING_DAYS)

/** One fact the client brings and what it turns into. */
export type Exchange = { bring: string; back: string }

export type OfferCopy = {
  key: SessionKey
  name: string
  /** One line for menus and cards. */
  promise: string
  headline: string
  intro: string
  action: string
  exchange: readonly Exchange[]
  includes: ReadonlyArray<{ when: string; items: readonly string[] }>
  limits: readonly string[]
  request: { title: string; label: string; hint: string; send: string }
  questions: ReadonlyArray<{ q: string; a: string }>
  /** For readers who are not ready to write. The tool's own page leads back here. */
  free: { path: (typeof FRANKX_TOOLS)[number]['path']; label: string; line: string }
  /** Something of mine on this subject that a reader can open and run. */
  code: { href: string; label: string }
}

export const OFFERS: Record<SessionKey, OfferCopy> = {
  strategy: {
    key: 'strategy',
    name: 'Private AI Strategy',
    promise: 'Get a written recommendation on one AI decision.',
    headline: 'Get a written recommendation on one AI decision',
    intro: `For founders and technology leads: build or buy, one agent or several, continue or stop. I read what you have, we talk for ${SESSION_OFFERS.strategy.minutes} minutes, and ${DAYS} working days later you have an answer you can forward.`,
    action: 'Describe your decision',
    exchange: [
      { bring: '120 quote requests a month, 25 minutes each', back: 'About 20 hours a month saved, if six in ten drafts are usable' },
      { bring: 'A developer’s offer to build it for €15,000', back: '16 months to pay back on that guess, before running costs' },
      { bring: 'An ERP system that already holds stock and prices', back: 'Test its quoting add-on first, on your last 20 requests' },
    ],
    includes: [
      { when: 'Before', items: ['I read what you send and prepare the open questions.'] },
      { when: 'In the session', items: ['We compare your options and what each one costs you.', 'I name the weakest assumption in the plan.'] },
      { when: 'In writing', items: ['The direction I recommend, and what would change it.', 'The options ruled out, with the reasons.', 'Next steps in order, with a blueprint or template that fits.'] },
    ],
    limits: ['Building, configuring or testing your system', 'Research beyond the one decision you bring', 'Legal, security-certification or compliance sign-off', 'A guaranteed saving or return'],
    request: {
      title: 'Describe your decision',
      label: 'The decision, and what you know so far',
      hint: 'A few sentences and any numbers you have. Leave out client names and confidential figures. If there is a deadline, say when.',
      send: 'Send it to me',
    },
    questions: [
      { q: 'Can we sign a confidentiality agreement?', a: 'Ask in your message. Until something is signed, describe the system without client names or confidential figures.' },
      { q: 'What if one session is not enough?', a: 'The recommendation says whether more work is worth paying for, and you can take it to anyone.' },
    ],
    free: { path: '/resources/architecture-review', label: 'Architecture review', line: 'checks nine areas of an agent design and lists the gaps in order' },
    code: { href: 'https://github.com/frankxai/ai-architect-academy/tree/main/labs/05-tool-authority-gate', label: 'a lab on limiting what an agent may do' },
  },
  mentorship: {
    key: 'mentorship',
    name: 'Applied AI Mentorship',
    promise: 'Get a 30-day plan for your move into applied AI.',
    headline: 'Get a 30-day plan for your move into applied AI',
    intro: `For cloud architects, solution engineers, consultants and developers. I read your background, we talk for ${SESSION_OFFERS.mentorship.minutes} minutes, and ${DAYS} working days later you have one project to finish and a goal for each week.`,
    action: 'Send me your question',
    exchange: [
      { bring: 'Two chat demos that nobody uses', back: 'Stop building demos. Measure the better one' },
      { bring: 'Hundreds of migration questionnaires, already read', back: 'Write 20 fictional ones with answers. That is your test set' },
      { bring: 'Six hours a week', back: 'A four-week plan with a finish line each week' },
    ],
    includes: [
      { when: 'Before', items: ['I read your background and come prepared on your question.'] },
      { when: 'In the session', items: ['We agree what you should do first.', 'I tell you what to skip.'] },
      { when: 'In writing', items: ['A 30-day plan in priority order.', 'Three to five resources, each chosen for your case.', 'One exercise or workflow I have run myself.'] },
    ],
    limits: ['Building your project or rewriting your CV', 'Interview questions or inside information from any company', 'A promise of a job, a raise or an interview', 'Accredited coaching. I am an architect who mentors'],
    request: {
      title: 'Send me your question',
      label: 'Where you are, where you want to go, and your one question',
      hint: 'Your role, your years in it and the work you want. A narrow question gets a more useful answer.',
      send: 'Send my question',
    },
    questions: [
      { q: 'Do I need to know how to code?', a: 'You need to be comfortable around software. Most applied AI roles expect some code, and the plan says how much for yours.' },
      { q: 'Can my employer pay?', a: 'Yes. Say so in your message and I make the invoice out to the company.' },
    ],
    free: { path: '/resources/career-navigator', label: 'Career navigator', line: 'turns seven answers into a 30-day plan' },
    code: { href: 'https://github.com/frankxai/ai-architect-academy/tree/main/labs/04-eval-harness', label: 'a lab on tests that can fail' },
  },
}

export const OFFER_LIST = [OFFERS.strategy, OFFERS.mentorship] as const
export const packsFor = (key: SessionKey) => SAMPLE_PACKS.filter((p) => p.offer === key)
export const priceOf = (key: SessionKey) => formatSessionPrice(SESSION_OFFERS[key])
export const minutesOf = (key: SessionKey) => SESSION_OFFERS[key].minutes

export const STEPS: ReadonlyArray<{ title: string; body: string }> = [
  { title: 'You send it', body: 'A few sentences are enough. This part is free.' },
  { title: 'I answer', body: `Within ${DAYS} working days, with a time. If I am the wrong person, I say so.` },
  { title: 'You pay, and we meet', body: 'By invoice, then one to one by video. Tuesday to Thursday, 14:00 to 17:00 Amsterdam time.' },
  { title: 'You get the pack', body: `In writing, within ${DAYS} working days after the session.` },
]
export const MONEY_BACK = 'You can move the session up to 24 hours before it starts. If I cancel, or the pack does not arrive, you get your money back.'

/** The request as an editable email, for the host that has no request endpoint. */
export function requestMail(key: SessionKey, text: string, attached?: string): string {
  const body = ['Hi Frank,', '', text.trim(), ...(attached ? ['', 'From a FrankX resource:', attached] : []), ''].join('\r\n')
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`${OFFERS[key].name}: ${minutesOf(key)}-minute session`)}&body=${encodeURIComponent(body)}`
}
