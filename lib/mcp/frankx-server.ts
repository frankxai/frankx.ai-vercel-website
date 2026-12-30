import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import { getBlogPost } from '@/lib/blog'
import { blogPostToMarkdown } from '@/lib/blog-markdown'
import { frankxMcpServerInfo } from './server-identity.ts'
import { products } from '@/lib/products'
import { trimBrief } from '@/lib/proposal/handoff'
import { DETAIL_IDS, DETAILS, BUILDERS, offerPath, openOffers, recommend } from '@/lib/proposal/recommend'
import { searchSiteItems } from '@/lib/site-search'
import { OFFERS, type Offer, type OfferId } from '@/data/offers'

const SITE = 'https://frankx.ai'
const READ_ONLY = { readOnlyHint: true, openWorldHint: false } as const

/** structuredContent plus the same JSON as text, for clients that predate structured output. */
function structuredResult<T extends Record<string, unknown>>(value: T) {
  return { structuredContent: value, content: [{ type: 'text' as const, text: JSON.stringify(value) }] }
}

/**
 * One page of `markdown` starting at `offset`, at most `maxChars` long. It ends on the last paragraph break in the
 * window unless that would drop more than a quarter of the budget, and never splits a surrogate pair. Pages are
 * contiguous, so concatenating every page from offset 0 via nextOffset rebuilds the article exactly.
 */
export function pageMarkdown(markdown: string, offset: number, maxChars: number) {
  let start = Math.min(offset, markdown.length)
  // A caller-supplied offset can land on the low half of an emoji; start at the whole character instead.
  if (start > 0 && /[\uDC00-\uDFFF]/.test(markdown[start]) && /[\uD800-\uDBFF]/.test(markdown[start - 1])) start -= 1
  if (markdown.length - start <= maxChars) {
    return { markdown: markdown.slice(start), offset: start, nextOffset: null, truncated: false }
  }
  let end = start + maxChars
  const paragraphEnd = markdown.lastIndexOf('\n\n', end - 2)
  if (paragraphEnd - start >= maxChars * 0.75) end = paragraphEnd
  else if (/[\uD800-\uDBFF]/.test(markdown[end - 1])) end -= 1
  return { markdown: markdown.slice(start, end), offset: start, nextOffset: end, truncated: true }
}

const offerShape = z.object({
  id: z.string(),
  name: z.string(),
  price: z.string().describe('Price as shown on the page, or "Free"'),
  gets: z.string().describe('What the person does or receives, in the words of Frank Riemer'),
  includes: z.array(z.string()),
  url: z.string().describe('Page that owns the terms; it wins if anything differs'),
})

const offerResult = ({ id, name, price, gets, includes, href }: Offer) => ({
  id, name, price, gets, includes: [...includes], url: `${SITE}${href}`,
})

/** Each answer in words, so an agent can pick one from what its user already said. */
const ANSWER_GUIDE = BUILDERS.map(({ id, label }) =>
  `${label}: ${DETAILS[id].options.map((option) => `${option.id} (${option.label})`).join(' or ')}`).join('. ')

function errorResult(message: string) {
  return { content: [{ type: 'text' as const, text: message }], isError: true }
}

/**
 * Read-only MCP surface over content the site already publishes.
 * It makes no model calls and stores nothing. Products expose only name, headline and link:
 * their prices and testimonials stay on the pages, where they pass the site's own claim review.
 * Work with Frank has prices here, from data/offers.ts, which a test compares with each page.
 * No tool sends, books or pays. A person does that on the page.
 */
export function createFrankxMcpServer(): McpServer {
  const server = new McpServer({
    name: frankxMcpServerInfo.name,
    version: frankxMcpServerInfo.version,
  })

  server.registerTool(
    'frankx_search_site',
    {
      title: 'Search frankx.ai',
      description:
        'Search frankx.ai by keywords across articles, guides, tools and product pages. Use it first to find pages on a topic, ' +
        'then frankx_get_article to read a /blog/ result in full. Returns up to `limit` hits (default 8, max 25), each with ' +
        'title, one-line description, absolute URL and page type; a full response is a few KB.',
      inputSchema: {
        query: z.string().min(1).max(200).describe('Keywords, e.g. "agentic architecture" or "suno prompts"'),
        limit: z.number().int().min(1).max(25).default(8).describe('Maximum number of hits to return (1-25, default 8)'),
      },
      outputSchema: {
        results: z.array(
          z.object({
            title: z.string(),
            description: z.string(),
            url: z.string().describe('Absolute URL of the page'),
            type: z.string().describe('Page type, e.g. "blog", "guide", "tool", "product" or "external"'),
          }),
        ),
      },
      annotations: READ_ONLY,
    },
    async ({ query, limit }) =>
      structuredResult({
        results: searchSiteItems(query, limit).map((item) => ({
          title: item.title,
          description: item.description,
          url: item.external ? item.href : `${SITE}${item.href}`,
          type: item.type,
        })),
      }),
  )

  server.registerTool(
    'frankx_get_article',
    {
      title: 'Read a frankx.ai article',
      description:
        'Return one frankx.ai blog article as markdown with its title, author, date and body. Use it after ' +
        'frankx_search_site, passing the slug from a https://frankx.ai/blog/<slug> URL. Most articles are 5-20 KB of ' +
        'markdown and come back whole. Longer ones come back one page of at most maxChars (default 40000) at a time, ' +
        'and each page prefers to end on a paragraph break; truncated is true and nextOffset is set while more follows. Call again with ' +
        'offset=nextOffset until nextOffset is null to read to the end. totalChars gives the full length. ' +
        'Unknown slugs return an error; an offset past the end returns an empty page.',
      inputSchema: {
        slug: z.string().regex(/^[a-z0-9][a-z0-9-]{0,200}$/).describe('Article slug, e.g. "agentic-ai-roadmap-2026"'),
        maxChars: z.number().int().min(1000).max(100000).default(40000)
          .describe('Maximum characters of markdown per page (1000-100000, default 40000)'),
        offset: z.number().int().min(0).max(10_000_000).default(0)
          .describe('Character offset to start the page at (default 0); pass the previous nextOffset to continue'),
      },
      outputSchema: {
        slug: z.string(),
        title: z.string(),
        url: z.string().describe('Canonical article URL, to cite as the source'),
        markdown: z.string().describe('This page of the article markdown; the first page starts with its # title'),
        offset: z.number().int().describe('Character offset this page starts at'),
        nextOffset: z.number().int().nullable().describe('Offset of the next page, or null when this page reaches the end'),
        truncated: z.boolean().describe('True when more of the article follows this page'),
        totalChars: z.number().int().describe('Length of the full article markdown in characters'),
      },
      annotations: READ_ONLY,
    },
    async ({ slug, maxChars, offset }) => {
      const post = getBlogPost(slug)
      if (!post) return errorResult(`No article with slug "${slug}". Use frankx_search_site to find the right slug.`)
      const full = blogPostToMarkdown(post)
      return structuredResult({
        slug,
        title: post.title,
        url: `${SITE}/blog/${slug}`,
        ...pageMarkdown(full, offset, maxChars),
        totalChars: full.length,
      })
    },
  )

  server.registerTool(
    'frankx_list_offers',
    {
      title: 'List ways to work with Frank',
      description:
        'List what Frank Riemer offers today, from the free guide to architecture work, each with its price, what is ' +
        'included and the page URL. Use it for questions about price or scope. To choose one for a person, use ' +
        'frankx_recommend_offer instead. Returns up to `limit` open offers (default 20, about 8 today, 3 KB); ones that have closed are left out.',
      inputSchema: {
        limit: z.number().int().min(1).max(20).default(20).describe('Maximum number of offers to return (1-20, default 20)'),
        freeOnly: z.boolean().default(false).describe('Set true to return only offers that cost nothing (default false)'),
      },
      outputSchema: { offers: z.array(offerShape) },
      annotations: READ_ONLY,
    },
    async ({ freeOnly, limit }) =>
      structuredResult({
        offers: openOffers().filter((offer) => !freeOnly || offer.price.startsWith('Free')).slice(0, limit).map(offerResult),
      }),
  )

  server.registerTool(
    'frankx_recommend_offer',
    {
      title: 'Recommend one next step',
      description:
        'Return the one offer Frank would propose for a situation, with the reason and what could come later. It follows ' +
        'the same fixed rules as https://frankx.ai/start, and it answers with something free when that is enough. Pick the answer ' +
        'that matches what the person told you, and ask them when it is unclear. Returns one offer, about 1 KB.',
      inputSchema: { answer: z.enum(DETAIL_IDS).describe(ANSWER_GUIDE) },
      outputSchema: {
        title: z.string(),
        because: z.string().describe('Why this fits the answer'),
        offer: offerShape,
        later: z.object({ when: z.string(), offer: offerShape }).nullable()
          .describe('A possible step after this one, or null'),
      },
      annotations: READ_ONLY,
    },
    async ({ answer }) => {
      const { title, because, offer, later } = recommend(answer)
      return structuredResult({
        title,
        because,
        offer: offerResult(offer),
        later: later && { when: later.when, offer: offerResult(later.offer) },
      })
    },
  )

  server.registerTool(
    'frankx_prepare_enquiry',
    {
      title: 'Prepare an enquiry to Frank',
      description:
        'Prepare a message to Frank Riemer for a person to send. Returns the page to open, with the engagement already ' +
        'chosen where the form allows it, and the text to paste there. It sends nothing, books nothing and stores ' +
        'nothing: show the person the text first, then let them send it. Offer ids come from frankx_list_offers.',
      inputSchema: {
        offer: z.enum(Object.keys(OFFERS) as [OfferId, ...OfferId[]]).describe('Offer id, e.g. "sprint"'),
        job: z.string().min(20).max(2500).describe('What the system should do and what exists today, in the words of the person'),
        question: z.string().max(400).optional().describe('One thing the person wants answered, e.g. "Can this start in March?"'),
      },
      outputSchema: {
        url: z.string().describe('Page the person opens to send the message'),
        message: z.string().describe('Text to paste into the page after the person has read it'),
        sent: z.literal(false).describe('Always false: the person sends it'),
      },
      annotations: READ_ONLY,
    },
    async ({ offer, job, question }) => {
      const chosen = openOffers().find((item) => item.id === offer)
      if (!chosen) return errorResult(`"${offer}" is closed. Use frankx_list_offers to see what is open.`)
      const message = trimBrief([`About: ${chosen.name}`, job.trim(), question?.trim()].filter(Boolean).join('\n\n'))
      return structuredResult({ url: `${SITE}${offerPath(chosen)}`, message, sent: false as const })
    },
  )

  server.registerTool(
    'frankx_list_products',
    {
      title: 'List frankx.ai products',
      description:
        'List the products and programs shown on frankx.ai, each with its name, a one-line headline and the product page URL. ' +
        'Use it to see what is on offer; open the page for pricing and availability, which this tool does not return. ' +
        'Returns up to `limit` products (default 50, max 100) plus the total count; the full list is a few KB.',
      inputSchema: {
        limit: z.number().int().min(1).max(100).default(50).describe('Maximum number of products to return (1-100, default 50)'),
      },
      outputSchema: {
        products: z.array(z.object({ name: z.string(), headline: z.string(), url: z.string() })),
        total: z.number().int().describe('Number of products on the site; more than returned when limit cut the list'),
      },
      annotations: READ_ONLY,
    },
    async ({ limit }) =>
      structuredResult({
        products: products.slice(0, limit).map((product) => {
          // A few registry entries (e.g. golden-age) still use the older title/description schema.
          const legacy = product as { title?: string; description?: string }
          return {
            name: product.name ?? legacy.title,
            headline: product.headline ?? legacy.description,
            url: `${SITE}/products/${product.slug}`,
          }
        }),
        total: products.length,
      }),
  )

  return server
}
