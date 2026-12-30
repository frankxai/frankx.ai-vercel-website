import { readFileSync } from 'node:fs'
import { z } from 'zod'

const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens.')
const text = z.string().trim().min(1).max(400)
const link = z.url({ protocol: /^https$/, message: 'Use a full https address.' })

const offer = z.object({
  id,
  name: text,
  price: text,
  gets: text,
  includes: z.array(text).max(6),
  action: text,
  url: link,
  /** True when the next step is a message to you. False sends the visitor straight to the url. */
  enquiry: z.boolean(),
  /** The offer leaves the page, the files and the MCP answers on this day (yyyy-mm-dd, UTC). */
  closes: z.iso.date().optional(),
})

const answer = z.object({
  id,
  label: text,
  offer: id,
  title: text,
  because: text,
  later: z.object({ offer: id, when: text }).nullable(),
  /** Used from the day the first offer closes. Required when that offer has a closing date. */
  afterClosing: z.object({ offer: id, title: text, because: text }).optional(),
})

const funnelSchema = z
  .object({
    business: z.object({ name: text, url: link, email: z.email(), language: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/) }),
    page: z.object({ title: text, intro: text, color: z.string().regex(/^#[0-9a-f]{6}$/i) }),
    free: z.object({ name: text, gets: text, action: text, url: link }),
    question: text,
    paths: z.array(z.object({ id, label: text, question: text, answers: z.array(answer).min(2).max(4) })).min(2).max(5),
    offers: z.array(offer).min(2).max(12),
  })
  .superRefine((funnel, context) => {
    const problem = (message: string) => context.addIssue({ code: 'custom', message })
    const offers = new Map(funnel.offers.map((item) => [item.id, item]))
    const answers = funnel.paths.flatMap((path) => path.answers)
    const repeated = (ids: string[]) => ids.find((value, i) => ids.indexOf(value) !== i)

    for (const [kind, ids] of [
      ['offer', funnel.offers.map((item) => item.id)],
      ['path', funnel.paths.map((item) => item.id)],
      ['answer', answers.map((item) => item.id)],
    ] as const) {
      const twice = repeated(ids)
      if (twice) problem(`The ${kind} id "${twice}" is used twice.`)
    }
    for (const item of answers) {
      for (const target of [item.offer, item.later?.offer, item.afterClosing?.offer]) {
        if (target && !offers.has(target)) problem(`Answer "${item.id}" names the offer "${target}", which does not exist.`)
      }
      if (item.later?.offer === item.offer) problem(`Answer "${item.id}" suggests the same offer now and later.`)
      if (offers.get(item.offer)?.closes && !item.afterClosing) {
        problem(`Answer "${item.id}" leads to an offer that closes. Add afterClosing.`)
      }
      if (item.afterClosing && offers.get(item.afterClosing.offer)?.closes) {
        problem(`Answer "${item.id}" falls back to an offer that also closes.`)
      }
    }
    if (!answers.some((item) => isFree(offers.get(item.offer)?.price ?? ''))) {
      problem('No answer leads to a free offer. Someone who does not need to pay should hear that.')
    }
    if (contrast(funnel.page.color) < 4.5) problem('page.color is too light for white text. Choose a darker one.')
  })

export type Funnel = z.infer<typeof funnelSchema>
export type Offer = Funnel['offers'][number]
export type Answer = Funnel['paths'][number]['answers'][number]

export const isFree = (price: string) => /^free\b|^(?:€|\$|£|EUR |USD )?0(?:[.,]0+)?$/i.test(price)

/** WCAG contrast of a colour against white. */
export function contrast(hex: string) {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const value = parseInt(hex.slice(i, i + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05)
}

/** Throws one readable list of everything that is wrong. */
export function parseFunnel(input: unknown): Funnel {
  const result = funnelSchema.safeParse(input)
  if (result.success) return result.data
  const lines = result.error.issues.map(({ path, message }) => `- ${path.length ? `${path.join('.')}: ` : ''}${message}`)
  throw new Error(`funnel.json needs changes:\n${lines.join('\n')}`)
}

export const loadFunnel = (file = 'funnel.json') => parseFunnel(JSON.parse(readFileSync(file, 'utf8')))
