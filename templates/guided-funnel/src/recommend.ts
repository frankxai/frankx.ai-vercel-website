import type { Funnel, Offer } from './config.js'

const isOpen = (offer: Offer, now: Date) => !offer.closes || now.getTime() < Date.parse(offer.closes)

export const openOffers = (funnel: Funnel, now = new Date()) => funnel.offers.filter((offer) => isOpen(offer, now))

export type Proposal = {
  answer: string
  title: string
  because: string
  offer: Offer
  later: { when: string; offer: Offer } | null
}

/** One answer in, one offer out. No model runs, so the page and every agent say the same thing. */
export function recommend(funnel: Funnel, answerId: string, now = new Date()): Proposal | null {
  const answer = funnel.paths.flatMap((path) => path.answers).find((item) => item.id === answerId)
  if (!answer) return null
  const find = (id: string) => funnel.offers.find((offer) => offer.id === id)!
  const planned = find(answer.offer)
  const use = isOpen(planned, now) || !answer.afterClosing ? answer : answer.afterClosing
  const offer = find(use.offer)
  const later = answer.later && find(answer.later.offer)
  return {
    answer: answer.id,
    title: use.title,
    because: use.because,
    offer,
    later: answer.later && later && isOpen(later, now) && later.id !== offer.id ? { when: answer.later.when, offer: later } : null,
  }
}

/** A message the visitor reads, edits and sends from their own mailbox. */
export function enquiry(funnel: Funnel, offer: Offer, words: string) {
  const subject = `${offer.name}, ${offer.price}`
  const message = `${words.trim()}\n\n`
  return {
    to: funnel.business.email,
    subject,
    message,
    url: `mailto:${funnel.business.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`,
  }
}
