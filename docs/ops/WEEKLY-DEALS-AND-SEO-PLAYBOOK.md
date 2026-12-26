# Weekly Partner Deals, DataForSEO, GA4/GSC & Visual DAM Playbook

**Effective date:** 2026-12-26  
**Owner:** Frank Riemer / Starlight Editorial Operations

This runbook governs the ongoing weekly engine behind `frankx.ai/blog`, `frankx.ai/deals`, `frankx.ai/research/hubs/*`, and the Mini-Frank visual DAM pipeline.

---

## 1. Two-Lane Content Architecture (URL-Preserving)

Every `.mdx` file under `content/blog/` carries an explicit `lane` frontmatter field:

| Lane | Indexed in Google? | Listed on `/blog`? | Listed on `/deals`? | Purpose |
|---|---|---|---|---|
| `editorial` | Yes (`index, follow`) | Yes | No | Principal AI Architect essays, multi-agent systems, benchmarks, production build logs (AI Lab hiring + technical founder ICP). |
| `buyer-guide` | Yes (`index, follow`) | No (`unlisted: true`) | Yes | High-intent commercial comparisons (`best-ai-headshot-generator-2026`, `ultimate-*-workflow-2026`) that bring inbound inquiries & affiliate conversions. |
| `deals` | Yes (`index, follow`) | No (`unlisted: true`) | Yes | Seasonal & ongoing pricing math (`black-friday-2026-higgsfield-elevenlabs-ai-stack`, `startup-ai-api-credits-2026`). |
| `archive` | No (`noindex, follow`) | No (`unlisted: true`) | No | Off-brand (Revolut NL), thin `<700w` stubs, duplicate legacy slugs, superseded model drops, soul/lore drift. **URL stays HTTP 200 live** so external links never 404. |

Enforced mechanically by `node scripts/audit-blog-hygiene.mjs`.

---

## 2. Two-Minute Credentials Handoff (One-Time Setup)

SEMrush MCP was removed from `mcp_config.json` and `.codex/config.toml` on 2026-12-26 (paid subscription canceled). Complete these three credentials to turn on full automated weekly pulls:

### A. DataForSEO MCP (pre-wired in `~/.gemini/antigravity/mcp_config.json` with `"disabled": true`)
1. Create a pay-as-you-go account at `https://app.dataforseo.com/` (credits only spent per query; typical weekly sweep < $0.50).
2. Add `DATAFORSEO_USERNAME` and `DATAFORSEO_PASSWORD` to your user env vars (or load from `C:\Users\frank\.starlight\secrets\dataforseo.env` — never commit values).
3. Flip `"disabled": false` on `"dataforseo"` in `C:\Users\frank\.gemini\antigravity\mcp_config.json` and restart MCP servers.

### B. Unified GA4 + Google Search Console Service Account
1. In Google Cloud Console, enable **Google Analytics Data API** and **Google Search Console API**.
2. Create one service account and download its JSON key to `C:\Users\frank\.starlight\secrets\google-analytics-sa.json` (gitignored).
3. Add the service-account email as:
   - **Viewer** in GA4 Property `13609240621`
   - **Restricted User** in Google Search Console for `sc-domain:frankx.ai`
4. Set `GA4_PROPERTY_ID=13609240621` and `GOOGLE_APPLICATION_CREDENTIALS=...`, then run `node scripts/analytics-pull.mjs` for bot-free weekly traffic by hub.

### C. Dedicated Google OAuth `client_id` for `rclone gdrive:`
`rclone` warns its shared Google Drive `client_id` is retiring in 2026. Follow `https://rclone.org/drive/#making-your-own-client-id` to keep `gdrive:04 — Brands, Products & Media Engine/DAM` reliable for automated archival.

---

## 3. Weekly Monday Cadence (30 Minutes)

1. **Search & Decay Audit (DataForSEO MCP + GSC):**
   - Pull queries where `frankx.ai` ranks positions `4–20` with high impressions -> highest-ROI refresh targets.
   - Check which `/blog/*` slugs appear in Google AI Overviews / Gemini / ChatGPT Search / Perplexity referrals.
   - Flag any post with dropping CTR or stale model references (>90 days old).
2. **Partner Deals & Pricing Verification (`data/affiliate/weekly-deals.json`):**
   - Check live pricing pages for Higgsfield, ElevenLabs, Apify, Wispr Flow, Circle, Riverside (and seasonal promos).
   - Never publish guessed coupon codes or expired discount percentages.
   - Update `lastVerified` and `verifiedPricingNote`; link to official vendor docs and approved partner media kits only (respect PartnerStack / FirstPromoter terms).
3. **Visual DAM Pipeline (Zero Garbled AI Text):**
   - Originals live in `gdrive:04 — Brands, Products & Media Engine/DAM/00_CANON/characters/` and `02_APPROVED_MASTERS/`.
   - Index assets in `starlight-dam` (`media.starlightintelligence.ai`, R2 + D1 + Vectorize + `dam_*` MCP tools) by SHA-256.
   - Render `1600x900` WebP heroes (`<=250 KB`) + `.vis.provenance.json` sidecars into `public/images/blog/studio-2027/`, then run `node scripts/build-route-index.mjs` to update `data/blog-hero-manifest.json`.
   - Render **all text labels, architecture diagrams, formulas, and comparison charts** deterministically in SVG/React (`components/blog/ArchitectureDiagram.tsx`) — never ask an image model to draw paragraph text or benchmark tables.
4. **Ship with Maker != Checker:**
   - Isolate work in a branch/worktree (`agent/<harness>/<scope>`).
   - Pass `pnpm run type-check`, `pnpm run lint`, `pnpm run ai-slop:audit:strict`, `node scripts/aeo-blog-audit.mjs`, `node scripts/audit-blog-hygiene.mjs`, and `pnpm run build`.
   - Run an opposing-vendor review bound to the exact commit SHA before merge.

---

## 4. Estate Cross-Linking Rules

- Cross-citations live in `data/estate-network.json` and render via `components/blog/EstateCrossLink.tsx`.
- Limit to **2–3 topically matched links per article** across `starlightintelligence.ai`, `aiarchitectacademy.com`, `gencreator.ai`, `agenticincome.ai`, and `/deals`.
- Keep links contextual and reader-helpful. No sitewide footer link wheels or reciprocal spam.
- Research hubs (`app/research/hubs/[hub]/page.tsx`) and blog articles (`lib/research/blog-domain-map.ts`) link bidirectionally to build topical authority.
