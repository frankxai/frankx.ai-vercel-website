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
  /** Three things the buyer has afterwards, for cards. */
  leaveWith: readonly string[]
  includes: ReadonlyArray<{ when: string; items: readonly string[] }>
  /** What a reader can do alone with the free tool and workbook, and what the session does with it. */
  ladder: ReadonlyArray<{ part: string; free: string; paid: string }>
  workbook: WorkbookId
  limits: readonly string[]
  request: { title: string; label: string; hint: string; send: string }
  questions: ReadonlyArray<{ q: string; a: string }>
  /** For readers who are not ready to write. The tool's own page leads back here. */
  free: { path: (typeof FRANKX_TOOLS)[number]['path']; label: string; line: string }
  /** Something of mine on this subject that a reader can open and run. */
  code: { href: string; label: string }
}

/** Free files, no email. Built by scripts/build-advisory-workbooks.py. */
export type WorkbookId = 'decision' | 'career'
export const WORKBOOKS: Record<WorkbookId, { name: string; file: string; line: string }> = {
  decision: { name: 'AI decision workbook', file: '/downloads/advisory/ai-decision-workbook.xlsx', line: 'Test a tool on 20 real cases, see when it pays for itself and write the decision on one page. A finished example is inside.' },
  career: { name: '30-day project workbook', file: '/downloads/advisory/applied-ai-30-day-workbook.xlsx', line: 'Four weeks with a finish line each, a sheet for 20 test cases and the one page an interviewer reads.' },
}

/** What a session adds to the result a reader already has. One list for each tool. */
export const ADDS = {
  'commitment-check': ['A written answer on one decision about this workflow', 'The weakest assumption in it, named', 'What to test first, and when to stop'],
  'where-to-run': ['Which of your four answers decides it, and what changes if it is wrong', 'What to ask the provider before you sign', 'A recommendation you can forward to whoever signs'],
  'architecture-review': ['Which gap to close first, and which can wait', 'The options for closing it, and what each costs to find out', 'A recommendation you can forward to whoever signs'],
  'career-navigator': ['A plan written from your background and your hours', 'One project to finish, chosen for your case', 'One written reply on what you finished'],
} as const

export const OFFERS: Record<SessionKey, OfferCopy> = {
  strategy: {
    key: 'strategy',
    name: 'Private AI Strategy',
    promise: 'Get a written recommendation on one AI decision.',
    headline: 'Build, buy or stop: get the answer in writing',
    intro: `For founders and technology leads: build or buy, one agent or several, continue or stop. I read what you have, we talk for ${SESSION_OFFERS.strategy.minutes} minutes, and ${DAYS} working days later you have a recommendation you can forward, with your own numbers worked out.`,
    action: 'Describe your decision',
    exchange: [
      { bring: '120 quote requests a month, 25 minutes each', back: '14 hours a month saved, if six in ten drafts are usable' },
      { bring: 'A developer’s offer to build it for €15,000', back: 'Two years to pay back on that guess, before running costs' },
      { bring: 'An ERP system that already holds stock and prices', back: 'Test its quoting add-on first, on your last 20 requests' },
    ],
    leaveWith: ['The answer in writing, with the options I ruled out', 'Your numbers worked out in the workbook', 'One written reply after you run the test'],
    ladder: [
      { part: 'The numbers', free: 'You fill in the workbook', paid: 'I fill it in from what you send, and you keep the file' },
      { part: 'The weakest assumption', free: 'You look for it yourself', paid: 'I name it and show what happens if it is wrong' },
      { part: 'The options', free: 'You list them', paid: 'I rule options out and tell you why' },
      { part: 'The test', free: '20 of your own cases', paid: 'The same 20, with the score at which you stop' },
      { part: 'After the test', free: 'You read the result', paid: 'Send it to me. I tell you in writing whether my answer changes' },
    ],
    workbook: 'decision',
    includes: [
      { when: 'Before', items: ['I read what you send and prepare the open questions.'] },
      { when: 'In the session', items: ['We compare your options and what each one costs you.', 'I name the weakest assumption in the plan.'] },
      { when: 'In writing', items: ['The direction I recommend, and what would change it.', 'The options ruled out, with the reasons.', 'Next steps in order, and the workbook filled in with your numbers.'] },
      { when: 'Afterwards', items: ['Run the test and send me the result within 60 days. I reply once, in writing, and say whether my answer changes.'] },
    ],
    limits: ['Building, configuring or testing your system', 'Research beyond the one decision you bring', 'Legal, security-certification or compliance sign-off', 'A guaranteed saving or return'],
    request: {
      title: 'Describe your decision',
      label: 'The decision, and what you know so far',
      hint: 'A few sentences and rough numbers. Describe a quote or contract in general terms for now. If there is a deadline, say when.',
      send: 'Send it to me',
    },
    questions: [
      { q: 'My quote is confidential', a: 'Leave it out of this form, with client names and confidential figures. Once we agree a time you can send the file by email. If you want a confidentiality agreement first, say so in your message.' },
      { q: 'What if one session is not enough?', a: 'The recommendation says whether more work is worth paying for, and you can take it to anyone.' },
    ],
    free: { path: '/resources/architecture-review', label: 'Architecture review', line: 'checks nine areas of an agent design and lists the gaps in order' },
    code: { href: 'https://github.com/frankxai/ai-architect-academy/tree/main/labs/05-tool-authority-gate', label: 'a lab on limiting what an agent may do' },
  },
  mentorship: {
    key: 'mentorship',
    name: 'Applied AI Mentorship',
    promise: 'Get a 30-day plan for your move into applied AI.',
    headline: 'Get a 30-day plan that ends in a project you can show',
    intro: `For cloud architects, solution engineers, consultants and developers moving into applied AI. I read your background, we talk for ${SESSION_OFFERS.mentorship.minutes} minutes, and ${DAYS} working days later you have one project to finish and a goal for each week.`,
    action: 'Send me your question',
    exchange: [
      { bring: 'Two chat demos that nobody uses', back: 'Stop building demos. Measure the better one' },
      { bring: 'Hundreds of migration questionnaires, already read', back: 'Write 20 fictional ones with answers. That is your test set' },
      { bring: 'Six hours a week', back: 'A four-week plan with a finish line each week' },
    ],
    leaveWith: ['A 30-day plan written from your background', 'One project to finish, chosen for your case', 'One written reply on what you finished'],
    ladder: [
      { part: 'The plan', free: 'Seven answers and a standard order', paid: 'Written from your background, your hours and your target' },
      { part: 'The project', free: 'Picked for the role', paid: 'Chosen for your case, with a finish line each week' },
      { part: 'What to skip', free: 'You decide', paid: 'I name it and tell you why' },
      { part: 'The material', free: 'Links for the role', paid: 'Three to five for your case, and one exercise I have run myself' },
      { part: 'Day 30', free: 'You tick the boxes', paid: 'Send me what you finished. I reply once, in writing' },
    ],
    workbook: 'career',
    includes: [
      { when: 'Before', items: ['I read your background and come prepared on your question.'] },
      { when: 'In the session', items: ['We agree what you should do first.', 'I tell you what to skip.'] },
      { when: 'In writing', items: ['A 30-day plan in priority order.', 'Three to five resources, each chosen for your case.', 'One exercise or workflow I have run myself.'] },
      { when: 'Afterwards', items: ['Send me what you finished within 60 days. I reply once, in writing, with the first thing I would change.'] },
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
