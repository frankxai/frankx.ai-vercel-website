import type { SiteConfig } from './index'

/**
 * Site config for agent-ready. Fields marked _generated are seeds from
 * properties.graph.json and the live page. A human owns the summary and the
 * contact; a guessed inbox here becomes a false disclosure on every manifest.
 */
const config: SiteConfig = {
  "id": "frankx",
  "name": "FrankX",
  "canonical": "https://www.frankx.ai",
  "summary": "Frank Riemer's Amsterdam studio for music, books, illustrated worlds and field guides for people making things with AI.",
  "summarySource": "measured:meta-description",
  "audience": "AI architects, ambitious creators, founders, and agentic operators",
  "status": "live",
  "contact": "frank@frankx.ai",
  "contactSource": "measured:mailto",
  "offers": [
    {
      "id": "creative-ai-toolkit",
      "name": "Creative AI Toolkit",
      "state": "waitlist",
      "priceBand": "unpriced",
      "url": "/#waitlist",
      "note": "G1 FAIL 2026-07-18 - CTA pointed at a dead Gumroad link"
    },
    {
      "id": "creation-chronicles",
      "name": "Creation Chronicles",
      "state": "waitlist",
      "priceBand": "unpriced",
      "url": "/#waitlist",
      "note": "G1 FAIL 2026-07-18 - CTA pointed at a dead Gumroad link"
    }
  ],
  "pages": [],
  "surfaces": {},
  "_generated": {
    "at": "2026-12-09",
    "from": "properties.graph.json + logs/readiness/latest.json",
    "tier": "tier-1",
    "brand": "FrankX",
    "repo": "repos/frankx.ai-vercel-website",
    "readinessPct": 75,
    "readinessGrade": "B",
    "note": "summary, audience and contact are seeds. Replace contact with a real inbox before deploying; a config with an unmonitored address is a disclosure that fails."
  }
}

export default config
