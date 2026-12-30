import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'

import { isFree, type Funnel } from './config.js'
import { enquiry, openOffers, recommend } from './recommend.js'

const READ_ONLY = { readOnlyHint: true, openWorldHint: false } as const
const result = (value: Record<string, unknown>) => ({
  structuredContent: value,
  content: [{ type: 'text' as const, text: JSON.stringify(value) }],
})
const refuse = (text: string) => ({ isError: true, content: [{ type: 'text' as const, text }] })

/** Three read-only tools over funnel.json. None of them sends, books or charges. */
export function createServer(funnel: Funnel) {
  const server = new McpServer({ name: 'guided-funnel', version: '0.1.0' })
  const { name } = funnel.business
  const answers = funnel.paths.flatMap((path) => path.answers.map((answer) => ({ id: answer.id, words: `${path.label}. ${answer.label}` })))

  server.registerTool('list_offers', {
    title: `What ${name} offers`,
    description: `List every open offer of ${name} with its price, what is included and its page. Use it for questions about price or scope.`,
    inputSchema: { freeOnly: z.boolean().default(false).describe('True returns only what costs nothing') },
    annotations: READ_ONLY,
  }, async ({ freeOnly }) => result({ offers: openOffers(funnel).filter((offer) => !freeOnly || isFree(offer.price)) }))

  server.registerTool('recommend_offer', {
    title: 'Recommend one offer',
    description: `Return the one offer ${name} proposes for a situation, and why. Choose the answer that matches what the person said. Ask them when it is unclear.`,
    inputSchema: {
      answer: z.enum(answers.map((item) => item.id) as [string, ...string[]])
        .describe(answers.map((item) => `${item.id}: ${item.words}`).join('; ')),
    },
    annotations: READ_ONLY,
  }, async ({ answer }) => result(recommend(funnel, answer)!))

  server.registerTool('prepare_enquiry', {
    title: `Prepare a message to ${name}`,
    description: 'Prepare a message for the person to read and send from their own mailbox. It sends nothing, books nothing and stores nothing. Show the person the text first.',
    inputSchema: {
      offer: z.enum(funnel.offers.map((offer) => offer.id) as [string, ...string[]]).describe('An offer id from list_offers'),
      words: z.string().min(20).max(1500).describe('What the person needs, in their own words'),
    },
    annotations: READ_ONLY,
  }, async ({ offer: id, words }) => {
    const offer = openOffers(funnel).find((item) => item.id === id)
    if (!offer) return refuse(`"${id}" is closed. Use list_offers to see what is open.`)
    return result({ ...enquiry(funnel, offer, words), sent: false })
  })

  return server
}
