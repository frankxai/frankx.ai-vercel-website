/**
 * One suggestion per result. The reader sees a price only here, after the free answer.
 * Prices of the session and the sprint come from their own records. The written second opinion is a proposal:
 * it stays closed in production until Frank approves its price and terms below.
 */
import { SESSION_FROM, SPRINT_FROM } from '../resource-studio/letter.ts'
import { sessionOffersOpen, SESSION_OFFERS, type Approval } from '../sessions/offers.ts'
import { SPRINT, sprintOpen, sprintPrice } from '../sessions/sprint.ts'
import { MONTHS } from './config.ts'
import { euro as eur, type Answers, type Brief } from './decision.ts'

export const OPINION = { name: 'Written second opinion', priceEur: 79, priceNote: 'including VAT', workingDays: 2 } as const
export const OPINION_APPROVALS: Record<'price' | 'terms', Approval | null> = { price: null, terms: null }

const production = (env: Record<string, string | undefined>) => (env.VERCEL_ENV ? env.VERCEL_ENV === 'production' : env.NODE_ENV === 'production')
export function opinionOpen(env: Record<string, string | undefined> = process.env, approvals = OPINION_APPROVALS): boolean {
  if (!production(env)) return true
  return sessionOffersOpen(env) && env.OPINION_OPEN === 'true' && Object.values(approvals).every((a) => Boolean(a?.by && a.on && a.record))
}

export type OfferId = 'test' | 'opinion' | 'session' | 'sprint'
export type Open = Record<Exclude<OfferId, 'test'>, boolean>
export const openOffers = (env: Record<string, string | undefined> = process.env): Open => ({ opinion: opinionOpen(env), session: sessionOffersOpen(env), sprint: sessionOffersOpen(env) && sprintOpen(env) })

export type Offer = { id: OfferId; name: string; line: string; gets: string[]; price: string; note: string; action: string }
export const OFFERS: Record<OfferId, Offer> = {
  test: {
    id: 'test',
    name: 'Run the 20-case test yourself',
    line: 'Take your last 20 cases, mark each result and get a verdict you can defend.',
    gets: ['The pass mark from this brief, already worked out', 'How sure 20 cases can make you', 'Terms to put in the contract'],
    price: 'Free',
    note: 'No email needed',
    action: 'Open the test',
  },
  opinion: {
    id: 'opinion',
    name: OPINION.name,
    line: 'You send me the quote and this brief. I read both and answer on one page: sign, change it or walk away.',
    gets: ['The weakest line in the quote', 'What I would change before signing', 'My answer in writing, to forward'],
    price: `€${OPINION.priceEur}`,
    note: `${OPINION.priceNote}, within ${OPINION.workingDays} working days`,
    action: 'Ask for a second opinion',
  },
  session: {
    id: 'session',
    name: `${SESSION_OFFERS.strategy.minutes} minutes on this decision`,
    line: 'We go through your options on video, starting from this brief. Afterwards you get my recommendation in writing.',
    gets: ['Your options side by side, and the ones to drop', 'The assumption most likely to be wrong', 'Next steps you can start on the same day'],
    price: `€${SESSION_OFFERS.strategy.priceEur}`,
    note: SESSION_OFFERS.strategy.priceNote,
    action: 'Choose times that suit you',
  },
  sprint: {
    id: 'sprint',
    name: `I run the ${SPRINT.cases} cases for you`,
    line: `Your own finished cases, marked by your own colleague. In ${SPRINT.workingDays} working days you have a yes, a no or a "fix this first".`,
    gets: [`All ${SPRINT.cases} results, with the cause of every failure`, 'The payback worked out again on real scores', 'The test to use again on any other tool'],
    price: sprintPrice(),
    note: `${SPRINT.priceNote}, for companies`,
    action: 'Choose times to talk it through',
  },
}

export type Suggestion = { offer: OfferId; because: string }
/** From this much money a stranger's opinion is worth paying for. */
export const OPINION_FROM = 1000

export function suggest(a: Answers, b: Brief, open: Open): Suggestion {
  const stake = a.price === null ? b.most : a.price + a.running * MONTHS
  if (b.kind === 'small') return { offer: 'test', because: 'You do not need me for this one. The brief already answers it.' }
  if (b.kind === 'no') return { offer: 'test', because: 'The sum already says no, so keep your money. If a cheaper tool turns up, test that one the same way.' }
  if (stake >= SPRINT_FROM && open.sprint) return { offer: 'sprint', because: `${eur(stake)} depends on this score, so have it counted before you sign.` }
  if (stake >= SESSION_FROM && open.session) return { offer: 'session', because: `${eur(stake)} is worth 45 minutes with somebody who has no product to sell you.` }
  if (stake >= OPINION_FROM && open.opinion) return { offer: 'opinion', because: `For ${eur(stake)} you do not need a project. One page from somebody who sells no AI tools is enough.` }
  return { offer: 'test', because: 'You can settle this one yourself in an afternoon.' }
}

/** The other ways, cheapest first, without the suggested one. */
export const others = (picked: OfferId, open: Open): Offer[] => (['test', 'opinion', 'session', 'sprint'] as const).filter((id) => id !== picked && (id === 'test' || open[id])).map((id) => OFFERS[id])
