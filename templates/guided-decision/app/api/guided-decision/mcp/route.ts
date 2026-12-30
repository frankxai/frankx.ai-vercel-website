/**
 * The same questions for AI assistants. Two tools, built from config.ts: one gives the answer, the other prepares
 * a request. Neither sends, books or charges anything; a person opens the link and sends the form.
 *
 * Before you publish: put your own rate limit in front of POST.
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { z } from 'zod'

import { config } from '../../../../lib/guided-decision/config'
import { check, reader, toHash, toMarkdown } from '../../../../lib/guided-decision/engine'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const READ_ONLY = { readOnlyHint: true, openWorldHint: false } as const
const ids = (list: readonly { id: string }[]) => list.map((x) => x.id) as [string, ...string[]]
const result = <T extends Record<string, unknown>>(value: T) => ({ structuredContent: value, content: [{ type: 'text' as const, text: JSON.stringify(value) }] })
const refuse = (text: string) => ({ content: [{ type: 'text' as const, text }], isError: true })

const input = Object.fromEntries(
  config.questions.map((q) => [
    q.id,
    q.kind === 'choice'
      ? z.enum(ids(q.options)).describe(`${q.ask} ${q.options.map((o) => `${o.id} = ${o.label}`).join('; ')}`)
      : z.number().min(q.min).max(q.max).describe(`${q.ask} In ${q.unit}, from ${q.min} to ${q.max}`),
  ]),
)

export function createServer(): McpServer {
  const server = new McpServer({ name: `${config.service}-decision`, version: '1.0.0' })
  server.registerTool(
    `${config.service}_decide`,
    {
      title: config.title,
      description: `${config.title}. Ask the person every question first and never guess an answer. Returns a clear answer, first steps, questions to ask, a stop rule and the one next step that fits. Plain arithmetic, no model call; about 2 KB.`,
      inputSchema: input,
      outputSchema: { headline: z.string(), why: z.string(), steps: z.array(z.string()), ask: z.array(z.string()), stop: z.string(), markdown: z.string(), url: z.string(), nextStep: z.object({ name: z.string(), price: z.string(), why: z.string() }) },
      annotations: READ_ONLY,
    },
    async (given) => {
      const a = check(config, given)
      if (!a) return refuse('An answer is missing or outside its limits.')
      const r = config.decide(reader(a))
      const o = config.offers.find((x) => x.id === r.offer) ?? config.offers[0]
      return result({ headline: r.headline, why: r.why, steps: r.steps, ask: r.ask, stop: r.stop, markdown: toMarkdown(config, a), url: `${config.site}${config.path}${toHash(a)}`, nextStep: { name: o.name, price: `${o.price}, ${o.note}`, why: r.because } })
    },
  )
  const paid = config.offers.filter((o) => !o.href)
  if (paid.length)
    server.registerTool(
      `${config.service}_prepare_request`,
      {
        title: `Prepare a request to ${config.owner}`,
        description: `Prepare a request to ${config.owner} and return a link. Use it only when the person asked for help. This call sends, books and charges nothing: the person opens the link, checks it and sends it. Under 1 KB.`,
        inputSchema: { ...input, offer: z.enum(ids(paid)).describe(paid.map((o) => `${o.id} = ${o.name}, ${o.price}`).join('; ')) },
        outputSchema: { url: z.string(), sent: z.literal(false) },
        annotations: READ_ONLY,
      },
      async ({ offer, ...given }) => {
        const a = check(config, given)
        if (!a) return refuse('An answer is missing or outside its limits.')
        return result({ url: `${config.site}${config.path}${toHash(a)}&ask=${offer}`, sent: false as const })
      },
    )
  return server
}

export async function POST(request: Request): Promise<Response> {
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true })
  await createServer().connect(transport)
  return transport.handleRequest(request)
}
