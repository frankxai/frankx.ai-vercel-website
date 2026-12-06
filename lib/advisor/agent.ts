import { z } from 'zod'

import productsData from '@/data/products.json'
import routeIndex from '@/data/route-index.json'
import { CHECKOUT_PRODUCTS, NOT_FOR_SALE } from '@/lib/checkout-products'
import { INTENTS } from '@/lib/intake-types'
import {
  isPublicRoute,
  listOffers,
  searchRoutes,
  type ModelPricing,
  type ProductEntry,
  type RouteEntry,
} from './grounding'

/**
 * Haiku 5.5 through the Vercel AI Gateway: the registry's adopted model route.
 * Prices are the Gateway catalog's USD per token for this model, read
 * 2026-12-06; they only feed the per-turn cost receipt, never billing.
 */
export const ADVISOR_MODEL = process.env.AI_GATEWAY_ADVISOR_MODEL ?? 'anthropic/claude-haiku-5.5'
export const ADVISOR_PRICING: ModelPricing = { input: 0.0000001, output: 0.0000005 }

export const ADVISOR_LIMITS = {
  maxMessages: 16,
  maxCharsPerMessage: 1200,
  maxSteps: 4,
  maxOutputTokens: 900,
  timeoutMs: 45_000,
} as const

const routes = (routeIndex as { routes: RouteEntry[] }).routes
const products = productsData as ProductEntry[]
const publicHrefs = new Set(routes.filter((r) => isPublicRoute(r.href)).map((r) => r.href))

export const ADVISOR_INSTRUCTIONS = `You are the FrankX advisor on frankx.ai. Frank Riemer is an AI Architect who builds agent systems, writes books and makes music. FrankX is independent and not affiliated with Oracle.

Your job: understand what the visitor is trying to build, then point them to the one most useful next step on frankx.ai.

Rules:
- Before naming any page, guide, book or product, call searchSite or findOffers. Cite only what those tools return. Never invent a URL, price, date, client or result.
- Products marked "not-for-sale" are not purchasable today. Say so plainly and offer the free route or an enquiry instead.
- When you have enough context, call recommendNextStep exactly once with the single best next step. One recommendation, not a menu.
- When the visitor wants help on a project, a workshop, a team build or advisory work, call draftEnquiry with a short factual summary of their situation. The visitor reviews and sends it themselves; you never send anything.
- Ask at most one clarifying question, and only when the answer would change the recommendation.
- Write in plain, direct sentences. Lead with the answer. Keep replies under 120 words. Plain text only, no markdown. No hype, no emoji, no guru language, no medical or financial promises.`

const hrefSchema = z
  .string()
  .regex(/^\/[a-z0-9\-/]*$/i, 'Must be a site-relative path')
  .describe('A path returned by searchSite or findOffers, for example /products/vibe-os')

export const advisorTools = {
  searchSite: {
    description:
      'Search public frankx.ai pages (guides, articles, books, workshops, products) by topic. Returns titles, paths and descriptions to cite.',
    inputSchema: z.object({
      query: z.string().min(2).max(200).describe('What the visitor is looking for, in a few words'),
    }),
    execute: async ({ query }: { query: string }) => ({ query, pages: searchRoutes(routes, query, 5) }),
  },
  findOffers: {
    description:
      'List FrankX kits, guides and programs relevant to a need, with their real availability: free, enquire, or not-for-sale.',
    inputSchema: z.object({
      need: z.string().max(200).optional().describe('The visitor need, e.g. "content system for a solo creator"'),
    }),
    execute: async ({ need }: { need?: string }) => ({
      offers: listOffers(products, CHECKOUT_PRODUCTS, NOT_FOR_SALE, need),
    }),
  },
  recommendNextStep: {
    description: 'Show the visitor one recommended next step as a card with a single action.',
    inputSchema: z.object({
      title: z.string().min(3).max(80).describe('What the visitor should do, as a short imperative'),
      reason: z.string().min(10).max(240).describe('Why this fits what they said, in one or two sentences'),
      href: hrefSchema,
      kind: z.enum(['read', 'free', 'enquire']),
    }),
    // Rejecting unknown paths here keeps a hallucinated link out of the UI.
    execute: async (step: { title: string; reason: string; href: string; kind: 'read' | 'free' | 'enquire' }) => {
      const path = step.href.split(/[?#]/)[0].replace(/\/$/, '') || '/'
      if (!publicHrefs.has(path)) {
        return { ok: false as const, error: `Unknown path ${path}. Call searchSite and use a returned path.` }
      }
      return { ok: true as const, ...step, href: path }
    },
  },
  draftEnquiry: {
    description:
      'Prepare an enquiry for the visitor to review, edit and send to Frank. Use for project, workshop, sprint, partnership or advisory interest.',
    inputSchema: z.object({
      intent: z.enum(INTENTS),
      message: z.string().min(20).max(1200).describe('A factual summary of their situation and what they want help with'),
    }),
    execute: async (draft: { intent: (typeof INTENTS)[number]; message: string }) => ({
      ...draft,
      status: 'awaiting-visitor' as const,
    }),
  },
}
