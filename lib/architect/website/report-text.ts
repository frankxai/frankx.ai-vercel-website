import type { ResolvedOffer } from '../offers.ts'
import type { Check } from './checks.ts'
import type { BuyerQuestion, Report } from './report.ts'

export const QUESTION_LABEL: Record<BuyerQuestion, string> = {
  sells: 'What do they sell?',
  for_whom: 'Who is it for?',
  price: 'What does it cost?',
  duration: 'How long does it take?',
  place: 'Where are they, and whom do they serve?',
  proof: 'What proof is there?',
  start: 'How do I start?',
  who_replies: 'Who replies?',
  how_fast: 'How fast do they reply?',
  if_wrong: 'What happens if it goes wrong?',
}

export const RESULT_LABEL: Record<Report['task']['result'], string> = {
  path: 'The pages lead to a place to do it',
  stops: 'An assistant gets stuck',
  unclear: 'The page source does not show enough',
}
export const STATE_LABEL: Record<Check['state'], string> = { fine: 'Fine', fix: 'Fix', unknown: 'Could not tell' }
export const WHO_LABEL = { you: 'You can do this', developer: 'For your developer' } as const

/** One finished or half-finished check, as the page keeps it. */
export type Checked = {
  site: string
  task: string
  date: string
  pages: { url: string; note: string | null }[]
  checks: Check[]
  report: Report | null
  offer: ResolvedOffer | null
}

/** The path a person recognises: /über instead of /%C3%BCber. */
export function shownPath(url: string) {
  const { pathname, search } = new URL(url)
  try {
    return decodeURI(pathname + search)
  } catch {
    return pathname + search
  }
}

export function reportText({ site, task, date, pages, checks, report, offer }: Checked, origin: string) {
  const lines = [`# Website check: ${site}`, '', `Checked on ${date}. Task: ${task}`, '']
  if (report) {
    lines.push('## What the pages say', '', report.business, '', `## ${RESULT_LABEL[report.task.result]}`, '', report.task.detail, '')
    if (report.fixes.length) {
      lines.push('## Fix these first', '')
      report.fixes.forEach((fix, i) => lines.push(`${i + 1}. ${fix.what} (${WHO_LABEL[fix.who]})`, `   Done when: ${fix.done_when}`))
      lines.push('')
    }
    if (report.conflicts.length) {
      lines.push('## Facts that disagree', '')
      for (const { fact, a, b } of report.conflicts) {
        lines.push(`- ${fact}: "${a.quote}" (${shownPath(a.url)}) and "${b.quote}" (${shownPath(b.url)})`)
      }
      lines.push('')
    }
    lines.push('## What a buyer asks', '')
    for (const { question, answer, proof } of report.answers) {
      lines.push(`- ${QUESTION_LABEL[question]} ${proof ? `${answer} "${proof.quote}" (${shownPath(proof.url)})` : 'Not found in the text we read.'}`)
    }
    lines.push('')
  }
  lines.push('## How the pages are built', '')
  for (const check of checks) lines.push(`- ${STATE_LABEL[check.state]}: ${check.title}. ${check.detail}`)
  lines.push('', '## Pages', '')
  for (const page of pages) lines.push(`- ${page.url}${page.note ? `: ${page.note}` : ''}`)
  if (report && offer) {
    lines.push('', '## One next step', '', `${offer.title}. ${report.why}`, new URL(offer.href, origin).href)
    if (offer.disclosure) lines.push(offer.disclosure)
  }
  lines.push('', 'An AI wrote the answers and fixes. A program checked that each quote is on the page.')
  return `${lines.join('\n')}\n`
}
