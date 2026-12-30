/**
 * The decision tools of /decide and the 20-case test, for agents. Read-only: they work out a sum and return a
 * link. The booking tool sends nothing. It prepares a form that a person opens, checks and sends.
 * They follow the switches of the pages: closed pages have no tools, and a closed offer is never named.
 */
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'

import { HARM, MONTHS, WORK } from '../decide/config.ts'
import { brief, CASES, toHash, toMarkdown, workOf, type Answers } from '../decide/decision.ts'
import { OFFERS, openOffers, suggest, type OfferId, type Open } from '../decide/offers.ts'
import { MINUTES, times, ZONE } from '../decide/times.ts'
import { studioOpen } from '../resource-studio/release.ts'
import { CAUSES, read, score, type Case } from '../twenty-cases/test.ts'

const SITE = 'https://www.frankx.ai'
const READ_ONLY = { readOnlyHint: true, openWorldHint: false } as const
const result = <T extends Record<string, unknown>>(value: T) => ({ structuredContent: value, content: [{ type: 'text' as const, text: JSON.stringify(value) }] })
const refuse = (text: string) => ({ content: [{ type: 'text' as const, text }], isError: true })

const ids = <T extends { id: string }>(list: readonly T[]) => list.map((x) => x.id) as [T['id'], ...T['id'][]]
const meaning = (list: readonly { id: string; label: string }[]) => list.map((x) => `${x.id} = ${x.label.toLowerCase()}`).join('; ')

const answers = {
  work: z.enum(ids(WORK)).describe(`The work the AI would do: ${meaning(WORK)}`),
  tasks: z.number().positive().max(1_000_000).describe('How many of these tasks are done in a month, e.g. 120'),
  minutes: z.number().positive().max(10_000).describe('Minutes one task takes a person today, e.g. 25'),
  hourly: z.number().positive().max(10_000).describe('What one hour of that person costs in euros, salary plus about a third, e.g. 45'),
  price: z.number().nonnegative().max(100_000_000).optional().describe('Price paid once in euros, e.g. 15000. Leave it out when there is no quote yet'),
  running: z.number().nonnegative().max(10_000_000).default(0).describe('Price paid every month in euros (default 0)'),
  harm: z.enum(ids(HARM)).describe(`What happens when one result is wrong: ${meaning(HARM)}`),
  check: z.number().nonnegative().max(10_000).optional().describe('Minutes to check one result. Leave it out to use a guess based on `harm`'),
}

type Given = Omit<Answers, 'price' | 'check'> & { price?: number; check?: number }
const toAnswers = ({ price, check, ...a }: Given): Answers => ({ ...a, price: price ?? null, check: check === undefined ? null : Math.min(check, a.minutes) })
const link = (a: Answers, extra = '') => `${SITE}/decide${toHash(a)}${extra}`
const SHOWN = z.object({ name: z.string(), what: z.string(), price: z.string().describe('Price with VAT note, or "Free"'), why: z.string() })

export function registerDecisionTools(server: McpServer, env: Record<string, string | undefined> = process.env) {
  if (!studioOpen(env)) return
  const open: Open = openOffers(env)

  server.registerTool(
    'frankx_decide_ai_purchase',
    {
      title: 'Is this AI worth its price?',
      description:
        `Work out if an AI tool earns its price back in ${MONTHS} months. Use it when someone is about to buy or build an AI tool and has rough numbers; ` +
        'ask them for the numbers first and never invent one. Returns the answer, how many of 20 results must be right, the most to pay, first steps, ' +
        'questions for the supplier, a stop rule, the full brief as markdown and a link that opens it for a person. Plain arithmetic, no model call; about 3 KB.',
      inputSchema: answers,
      outputSchema: {
        headline: z.string(),
        why: z.string(),
        needOf20: z.number().int().nullable().describe('Results out of 20 that must be usable. Null when 20 are not enough, or without a price'),
        mostToPay: z.number().describe('Most to pay once, in euros, at expectedOf20 usable results'),
        expectedOf20: z.number().int(),
        checkMinutes: z.number().describe('Minutes assumed to check one result'),
        steps: z.array(z.string()),
        askSupplier: z.array(z.string()),
        stopRule: z.string(),
        markdown: z.string().describe('The whole brief, ready to forward'),
        url: z.string().describe('Opens this brief in a browser. The numbers are in the fragment and never reach the server'),
        nextStep: SHOWN.describe('The one step that fits these numbers. Often the free one'),
      },
      annotations: READ_ONLY,
    },
    async (given) => {
      const a = toAnswers(given)
      const b = brief(a)
      const s = suggest(a, b, open)
      const o = OFFERS[s.offer]
      return result({
        headline: b.headline, why: b.why, needOf20: b.need, mostToPay: b.most, expectedOf20: b.expected, checkMinutes: b.check,
        steps: b.steps, askSupplier: b.ask, stopRule: b.stop, markdown: toMarkdown(a, b), url: link(a),
        nextStep: { name: o.name, what: o.line, price: o.id === 'test' || o.id === 'none' ? o.price : `${o.price} ${o.note}`, why: s.because },
      })
    },
  )

  server.registerTool(
    'frankx_score_ai_test',
    {
      title: 'Score a test of 20 real cases',
      description:
        `Score up to ${CASES} real cases against the pass mark from the buyer's own numbers. Use it after frankx_decide_ai_purchase, once a person has marked each result. ` +
        'Pass the results in the order the cases came in. Returns the verdict, the range the true score could lie in, what to do next and terms for the contract; about 2 KB.',
      inputSchema: {
        tasks: answers.tasks, minutes: answers.minutes, hourly: answers.hourly,
        price: z.number().positive().max(100_000_000).describe('Price paid once in euros, e.g. 15000'),
        running: answers.running,
        check: z.number().nonnegative().max(10_000).describe('Minutes it took to check one result, measured in the test, e.g. 8'),
        months: z.number().int().min(12).max(36).multipleOf(12).default(24).describe('Months in which it has to earn its price back: 12, 24 or 36 (default 24)'),
        results: z.array(z.object({
          result: z.enum(['usable', 'rewrite', 'damage']).describe('usable = used unchanged; rewrite = a person had to redo it; damage = would have done harm unchecked'),
          cause: z.enum(CAUSES).optional().describe('Why it failed, when known'),
        }).strict()).max(CASES).describe(`One entry for each tested case, at most ${CASES}`),
      },
      outputSchema: {
        verdict: z.enum(['impossible', 'open', 'stop', 'damage', 'close', 'pass']),
        headline: z.string(), why: z.string(),
        usable: z.number().int(), tested: z.number().int(),
        needOf20: z.number().int().nullable(),
        likelyFrom: z.number().describe('Low end of the true share of usable results, 0 to 1, at 90% confidence'),
        likelyTo: z.number().describe('High end of the same range'),
        next: z.array(z.string()), contractTerms: z.array(z.string()),
        url: z.string().describe('The same test for a person'),
      },
      annotations: READ_ONLY,
    },
    async ({ results, months, ...work }) => {
      const s = score(results as Case[], work, months)
      const r = read(s, work, months)
      return result({
        verdict: s.verdict, headline: r.headline, why: r.why, usable: s.usable, tested: s.tested, needOf20: s.mark.need,
        likelyFrom: Number(s.low.toFixed(2)), likelyTo: Number(s.high.toFixed(2)), next: r.next, contractTerms: r.terms, url: `${SITE}/resources/twenty-cases`,
      })
    },
  )

  const bookable = (['opinion', 'session', 'sprint'] as const).filter((id) => open[id])
  if (bookable.length === 0) return
  server.registerTool(
    'frankx_prepare_booking',
    {
      title: 'Prepare a request to Frank Riemer',
      description:
        'Prepare a request for help from Frank Riemer and return a link. Use it only when the person asked for his help. Nothing is sent, booked or paid by this call: ' +
        'the person opens the link, checks the brief and the chosen times, adds their name and email and sends it. Frank confirms by email. ' +
        'Call it without `at` to see the times, then again with up to three of them. About 2 KB.',
      inputSchema: {
        ...answers,
        offer: z.enum(bookable as unknown as [OfferId, ...OfferId[]]).describe(`What to ask for: ${bookable.map((id) => `${id} = ${OFFERS[id].name}, ${OFFERS[id].price} ${OFFERS[id].note}`).join('; ')}`),
        at: z.array(z.string().max(40)).max(3).default([]).describe('Up to three start times copied from freeTimes, as ISO 8601 in UTC'),
      },
      outputSchema: {
        url: z.string().describe('Give this link to the person. The form is filled in and waits for them'),
        offer: z.string(), price: z.string(),
        minutes: z.number().int().nullable().describe('Length of the call, or null when there is no call'),
        timeZone: z.string(),
        freeTimes: z.array(z.string()).describe('Start times that can be asked for. Not a live calendar: Frank confirms one by email'),
        sent: z.literal(false).describe('Always false. Only a person can send the request'),
      },
      annotations: READ_ONLY,
    },
    async ({ offer, at, ...given }) => {
      const a = toAnswers(given)
      const o = OFFERS[offer]
      const talk = offer === 'session'
      const free = talk ? times().flatMap((d) => d.starts) : []
      const unknown = at.filter((t) => !free.includes(t))
      if (unknown.length) return refuse(`Not a time that can be asked for: ${unknown.join(', ')}. ${talk ? 'Copy times exactly from freeTimes; call this tool without `at` to get them.' : 'This offer needs no call, so leave `at` empty.'}`)
      const extra = `&ask=${offer}${at.length ? `&at=${encodeURIComponent(at.join(','))}` : ''}`
      return result({ url: link(a, extra), offer: `${o.name} for ${workOf(a.work).noun}`, price: `${o.price} ${o.note}`, minutes: talk ? MINUTES : null, timeZone: ZONE, freeTimes: free, sent: false as const })
    },
  )
}
