import { z } from 'zod'

import { JOURNEY_IDS, JOURNEYS, journeyById } from './journeys.ts'
import { OFFER_IDS } from './offers.ts'

const MOST_QUESTIONS = Math.max(...JOURNEYS.map(journey => journey.questions))
export const MAX_REVISIONS = 4
export const MAX_ENTRY_CHARS = 1500
export const MAX_ENTRIES = 2 * (MOST_QUESTIONS + MAX_REVISIONS) + 3
/** Bytes, so a long conversation in Cyrillic or Japanese fits as well. */
export const MAX_BODY_BYTES = 160_000

// Limits sit well above the length each description asks for. One long sentence should not fail a turn.
export const questionSchema = z.object({
  question: z.string().max(400).describe('One plain question, under 25 words.'),
  why: z.string().max(400).describe('What the answer changes in the blueprint, under 18 words.'),
  options: z.array(z.string().max(180)).min(2).max(4)
    .describe('Two to four likely answers in the visitor\'s own terms, under 10 words each.'),
})

export const blueprintSchema = z.object({
  title: z.string().max(180).describe('Name the system by the job it does. Under 9 words, sentence case.'),
  outcome: z.string().max(800).describe('What is different for the visitor once this runs. One or two sentences.'),
  parts: z.array(z.object({
    name: z.string().max(120).describe('Under 6 words.'),
    who: z.enum(['person', 'software', 'agent']).describe('Who does this step. Use software when fixed rules are enough.'),
    job: z.string().max(480).describe('What goes in, what happens, what comes out. One sentence.'),
  })).min(3).max(6).describe('The steps in the order the work moves through them.'),
  first_build: z.object({
    scope: z.string().max(800).describe('The smallest version worth running, built from things they already have.'),
    done_when: z.string().max(900).describe('Three short sentences. One test run to the real end, with the awkward case that is likeliest here. What they count, for how long, against today. The level at which they go on, and the one that makes them stop.'),
  }),
  steps: z.array(z.string().max(700)).min(3).max(5).describe('What to do this week, in order. One sentence each, plus the exact words to use where a message or form is needed.'),
  risk: z.object({
    what: z.string().max(480).describe('The worst result that is likely here, and how it would slip through. One or two sentences.'),
    guard: z.string().max(700).describe('The check at the last moment, then who acts and by when if it finds something. Two or three sentences.'),
  }),
  leave_out: z.string().max(480).describe('One tempting thing not to build yet, and why.'),
  assumptions: z.array(z.string().max(400)).max(3).describe('Things you assumed because they did not say.'),
  next_step: z.object({
    offer_id: z.enum(OFFER_IDS),
    why: z.string().max(520).describe('Why this one fits what they told you. One or two sentences. No price and no link.'),
  }),
})

const words = z.string().optional().catch(undefined)
const wordList = z.array(z.string()).optional().catch(undefined)

/** A page still being written can miss anything. A field of the wrong type counts as missing, so it never reaches the page. */
export const draftSchema = z.object({
  title: words,
  outcome: words,
  parts: z.array(z.object({
    name: words,
    who: blueprintSchema.shape.parts.element.shape.who.optional().catch(undefined),
    job: words,
  }).catch({})).optional().catch(undefined),
  first_build: z.object({ scope: words, done_when: words }).optional().catch(undefined),
  steps: wordList,
  risk: z.object({ what: words, guard: words }).optional().catch(undefined),
  leave_out: words,
  assumptions: wordList,
})

export type Draft = z.infer<typeof draftSchema>
export type Question = z.infer<typeof questionSchema>
export type Blueprint = z.infer<typeof blueprintSchema>

const entrySchema = z.discriminatedUnion('from', [
  z.object({ from: z.literal('visitor'), text: z.string().trim().min(1).max(MAX_ENTRY_CHARS) }),
  z.object({ from: z.literal('question'), text: z.string().trim().min(1).max(400) }),
  z.object({ from: z.literal('blueprint'), blueprint: blueprintSchema }),
])

export type Entry = z.infer<typeof entrySchema>

/** Visitor speaks first and last, and turns alternate. Anything else is not our client. */
export const requestSchema = z.object({
  journey: z.enum(JOURNEY_IDS).default('job'),
  entries: z.array(entrySchema).min(1).max(MAX_ENTRIES),
}).refine(({ entries }) => entries.every((entry, i) => (i % 2 === 0) === (entry.from === 'visitor'))
  && entries.length % 2 === 1, 'Turns must alternate and end with the visitor.')
  .refine(({ journey, entries }) => entries.filter(e => e.from === 'question').length <= journeyById(journey).questions
    && entries.filter(e => e.from === 'blueprint').length <= MAX_REVISIONS, 'Conversation is too long.')
