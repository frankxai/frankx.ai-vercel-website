import { parsePartialJson, streamText, tool, type LanguageModel, type ModelMessage } from 'ai'

import { architectInstructions } from './instructions.ts'
import { blueprintText } from './blueprint-text.ts'
import { DEFAULT_OFFER_ID, type ResolvedOffer } from './offers.ts'
import { blueprintSchema, draftSchema, MAX_QUESTIONS, questionSchema, type Blueprint, type Draft, type Entry, type Question } from './schema.ts'

/** Newline-delimited JSON events sent to the page. */
export type TurnEvent =
  | { type: 'question'; question: Question }
  | { type: 'draft'; blueprint: Draft }
  | { type: 'blueprint'; blueprint: Blueprint; offer: ResolvedOffer }
  | { type: 'error' }

export function toMessages(entries: readonly Entry[]): ModelMessage[] {
  return entries.map(entry => entry.from === 'visitor'
    ? { role: 'user', content: entry.text }
    : { role: 'assistant', content: entry.from === 'question' ? entry.text : blueprintText(entry.blueprint) })
}

const URL_LIKE = /(?:https?:\/\/|www\.)\S+/gi

/** Links come from the offer catalogue only. */
function withoutLinks<T>(value: T): T {
  if (typeof value === 'string') return value.replace(URL_LIKE, '').replace(/ {2,}/g, ' ').trim() as T
  if (Array.isArray(value)) return value.map(withoutLinks) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withoutLinks(item)])) as T
  }
  return value
}

export async function* runTurn({ model, entries, offerIds, resolve, admitRetry, providerOptions, abortSignal }: {
  model: LanguageModel
  entries: readonly Entry[]
  offerIds: readonly string[]
  resolve: (id: string) => ResolvedOffer | null
  /** The second attempt is a second paid call, so it needs its own yes. */
  admitRetry: () => Promise<boolean>
  providerOptions?: Parameters<typeof streamText>[0]['providerOptions']
  abortSignal?: AbortSignal
}): AsyncGenerator<TurnEvent> {
  // Current Claude models reject a forced tool call, so the model is asked for one
  // and gets a second try when it answers in prose or misses the schema.
  for (const retry of [false, true]) {
    if (retry && !await admitRetry()) break
    let settled = false
    for await (const event of attempt({ model, entries, offerIds, resolve, providerOptions, abortSignal, retry })) {
      settled = event.type === 'question' || event.type === 'blueprint'
      yield event
    }
    if (settled) return
    if (abortSignal?.aborted) break
  }
  yield { type: 'error' }
}

async function* attempt({ model, entries, offerIds, resolve, providerOptions, abortSignal, retry }:
  Omit<Parameters<typeof runTurn>[0], 'admitRetry'> & { retry: boolean }): AsyncGenerator<TurnEvent> {
  const asked = entries.filter(entry => entry.from === 'question').length
  const hasBlueprint = entries.some(entry => entry.from === 'blueprint')
  const mayAsk = !hasBlueprint && asked < MAX_QUESTIONS

  const result = streamText({
    model,
    instructions: architectInstructions({ offerIds, asked, hasBlueprint })
      + (retry ? '\n\nYour last attempt was discarded because it was not a valid tool call. Answer with one tool call that fits its schema.' : ''),
    messages: toMessages(entries),
    tools: {
      ask_question: tool({
        description: 'Ask the visitor one question whose answer changes the design.',
        inputSchema: questionSchema,
      }),
      write_blueprint: tool({
        description: 'Write the complete one-page blueprint.',
        inputSchema: blueprintSchema,
      }),
    },
    activeTools: mayAsk ? ['ask_question', 'write_blueprint'] : ['write_blueprint'],
    // Thinking counts against this limit as well as the page itself.
    maxOutputTokens: 8000,
    // The second attempt above covers a failed call, and only that one is counted.
    maxRetries: 0,
    providerOptions,
    abortSignal,
    // The default handler prints the whole error, which can include the visitor's text.
    onError: () => {},
  })

  const drafts = new Map<string, string>()
  let lastSent = 0
  for await (const part of result.stream) {
    if (part.type === 'tool-input-start' && part.toolName === 'write_blueprint') {
      drafts.set(part.id, '')
      yield { type: 'draft', blueprint: {} }
    } else if (part.type === 'tool-input-delta' && drafts.has(part.id)) {
      const text = drafts.get(part.id) + part.delta
      drafts.set(part.id, text)
      // Re-sending the whole draft per token would be quadratic; every 60 characters reads as live.
      if (text.length - lastSent < 60) continue
      lastSent = text.length
      const { value } = await parsePartialJson(text)
      const draft = draftSchema.safeParse(value)
      if (draft.success) yield { type: 'draft', blueprint: withoutLinks(draft.data) }
    } else if (part.type === 'tool-call' && !part.invalid) {
      if (part.toolName === 'ask_question') {
        yield { type: 'question', question: withoutLinks(part.input as Question) }
        return
      }
      const blueprint = withoutLinks(part.input as Blueprint)
      const offer = resolve(blueprint.next_step.offer_id)
      if (offer) {
        yield { type: 'blueprint', blueprint, offer }
        return
      }
      // The reason was written for an offer that cannot be opened, so it is dropped with it.
      const fallback = resolve(DEFAULT_OFFER_ID)
      if (!fallback) return
      yield {
        type: 'blueprint',
        blueprint: { ...blueprint, next_step: { offer_id: fallback.id, why: fallback.detail } },
        offer: fallback,
      }
      return
    } else if (part.type === 'error') {
      const { name, statusCode } = (part.error ?? {}) as { name?: string; statusCode?: number }
      console.error('AI Architect model call failed:', name ?? 'unknown', statusCode ?? '')
      return
    } else if (part.type === 'abort') {
      return
    }
  }
}
