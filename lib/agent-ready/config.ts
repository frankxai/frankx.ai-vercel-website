import type { SiteConfig } from './index'

/**
 * Site config for agent-ready. Fields marked _generated are seeds from
 * properties.graph.json and the live page. A human owns the summary and the
 * contact; a guessed inbox here becomes a false disclosure on every manifest.
 *
 * tools mirrors the real registrations in lib/mcp/frankx-server.ts so the
 * discovery manifest and POST /api/mcp never disagree.
 */
const config: SiteConfig = {
  "id": "frankx",
  "name": "FrankX",
  "canonical": "https://www.frankx.ai",
  "summary": "Frank Riemer is an AI Architect in Amsterdam. The same studio publishes music, books, and field guides for people making things with AI.",
  "summarySource": "measured:meta-description",
  "audience": "AI architects, ambitious creators, founders, and agentic operators",
  "status": "live",
  "lastVerified": "2026-12-09",
  "inference": {
    "model": "BYOK chat on /api/byok/chat; Cloudflare Workers AI (@cf/deepseek-ai/deepseek-v4.1-flash-1017) or deterministic indexed-public-fallback on /api/flagship-ask",
    "hosted": true,
    "scope": ["/api/byok/chat", "/api/flagship-ask"],
    "note": "BYOK chat forwards the visitor's own X-User-API-Key and stores nothing. Ask FrankX calls Cloudflare Workers AI only when FLAGSHIP_ASK_WORKERS_AI_ENABLED=true and CLOUDFLARE_API_TOKEN is set; otherwise it returns a deterministic answer grounded in the public index."
  },
  "contact": "frank@frankx.ai",
  "contactSource": "measured:mailto",
  "offers": [
    {
      "id": "creative-ai-toolkit",
      "name": "Creative AI Toolkit",
      "state": "waitlist",
      "priceBand": "unpriced",
      "url": "/waitlist?intent=creative-ai-toolkit",
      "note": "Waitlist only. No checkout is open."
    },
    {
      "id": "creation-chronicles",
      "name": "Creation Chronicles",
      "state": "waitlist",
      "priceBand": "unpriced",
      "url": "/waitlist?intent=creation-chronicles",
      "note": "Waitlist only. No checkout is open."
    }
  ],
  "pages": [],
  "surfaces": {},
  "tools": [
    {
      "name": "frankx_search_site",
      "description": "Search frankx.ai by keywords across articles, guides, tools and product pages. Returns up to limit hits (default 8, max 25) with title, one-line description, absolute URL and page type.",
      "inputSchema": {
        "type": "object",
        "properties": {
          "query": { "type": "string", "minLength": 1, "maxLength": 200, "description": "Keywords, e.g. \"agentic architecture\" or \"suno prompts\"" },
          "limit": { "type": "integer", "minimum": 1, "maximum": 25, "default": 8, "description": "Maximum number of hits to return (1-25, default 8)" }
        },
        "required": ["query"],
        "additionalProperties": false
      },
      "annotations": { "readOnlyHint": true }
    },
    {
      "name": "frankx_get_article",
      "description": "Return one frankx.ai blog article as markdown with title, author, date and body. Pass the slug from a https://frankx.ai/blog/<slug> URL. Long articles return one page at a time; call again with offset=nextOffset until nextOffset is null.",
      "inputSchema": {
        "type": "object",
        "properties": {
          "slug": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]{0,200}$", "description": "Article slug, e.g. \"agentic-ai-roadmap-2026\"" },
          "maxChars": { "type": "integer", "minimum": 1000, "maximum": 100000, "default": 40000, "description": "Maximum characters of markdown per page (1000-100000, default 40000)" },
          "offset": { "type": "integer", "minimum": 0, "maximum": 10000000, "default": 0, "description": "Character offset to start the page at (default 0)" }
        },
        "required": ["slug"],
        "additionalProperties": false
      },
      "annotations": { "readOnlyHint": true }
    },
    {
      "name": "frankx_list_offers",
      "description": "List what Frank Riemer offers today, from the free guide to architecture work, each with its price, what is included and the page URL. Closed offers are left out.",
      "inputSchema": {
        "type": "object",
        "properties": {
          "limit": { "type": "integer", "minimum": 1, "maximum": 20, "default": 20, "description": "Maximum number of offers to return (1-20, default 20)" },
          "freeOnly": { "type": "boolean", "default": false, "description": "Set true to return only offers that cost nothing (default false)" }
        },
        "additionalProperties": false
      },
      "annotations": { "readOnlyHint": true }
    },
    {
      "name": "frankx_recommend_offer",
      "description": "Return the one offer Frank would propose for a situation, with the reason and what could come later. Uses the same fixed rules as https://frankx.ai/start and answers with something free when that is enough.",
      "inputSchema": {
        "type": "object",
        "properties": {
          "answer": { "type": "string", "enum": ["only-me", "others", "new", "running", "one-system", "whole-business", "one-decision", "every-month"], "description": "The answer that matches what the person said" }
        },
        "required": ["answer"],
        "additionalProperties": false
      },
      "annotations": { "readOnlyHint": true }
    },
    {
      "name": "frankx_prepare_enquiry",
      "description": "Prepare a message to Frank Riemer for a person to send. Returns the page to open and the text to paste. It sends nothing, books nothing and stores nothing.",
      "inputSchema": {
        "type": "object",
        "properties": {
          "offer": { "type": "string", "enum": ["guide", "question", "lab", "assessment", "sprint", "partner", "foundry", "circle"], "description": "Offer id from frankx_list_offers" },
          "job": { "type": "string", "minLength": 20, "maxLength": 2500, "description": "What the system should do and what exists today, in the words of the person" },
          "question": { "type": "string", "maxLength": 400, "description": "One thing the person wants answered" }
        },
        "required": ["offer", "job"],
        "additionalProperties": false
      },
      "annotations": { "readOnlyHint": true }
    },
    {
      "name": "frankx_list_products",
      "description": "List the products and programs shown on frankx.ai, each with its name, a one-line headline and the product page URL. Pricing and availability live on the page, not in this response.",
      "inputSchema": {
        "type": "object",
        "properties": {
          "limit": { "type": "integer", "minimum": 1, "maximum": 100, "default": 50, "description": "Maximum number of products to return (1-100, default 50)" }
        },
        "additionalProperties": false
      },
      "annotations": { "readOnlyHint": true }
    }
  ],
  "_generated": {
    "at": "2026-12-09",
    "from": "properties.graph.json + logs/readiness/latest.json",
    "tier": "tier-1",
    "brand": "FrankX",
    "repo": "repos/frankx.ai-vercel-website",
    "readinessPct": 75,
    "readinessGrade": "B"
  }
}

export default config
