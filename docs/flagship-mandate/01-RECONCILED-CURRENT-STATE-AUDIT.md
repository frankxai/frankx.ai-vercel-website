# 01 · Reconciled Current-State Audit (`frankx.ai-vercel-website`)

> **Date:** 2026-11-30 · **Branch:** `agent/antigravity/flagship-masterplan-20261130` · **Rule:** Measured facts and explicit conflict reconciliation only.

---

## 1. Canonical Sources Inspected

| Source | Path / Scope | Authority Level |
| :--- | :--- | :--- |
| Estate Truth | `C:/Users/frank/starlight/TRUTH.md` | `[RULED]` & `[MEASURED]` estate ground truth |
| Repo & Deploy Contract | `AGENTS.md` (Bands A, B, C) | Repo deploy & branch protocol (`main` -> Vercel `frankx.ai`) |
| Brand Identity & Voice | `CREATOR.md`, `BRAND_IDENTITY.md`, `lib/voice/frankx-voice.ts` | Canonical Voice OS, banned phrases, Arcanea quarantine |
| Taste & Visual Rules | `taste.md`, `design.md`, `lib/liquid/liquid.css`, `components/orbital-glass/OrbitalGlass.tsx` | Material physics, Two-Spectrum rule, anti-slop checklist |
| Editorial Proposal | `docs/proposals/2026-11-04-founder-voice-and-commercial-journeys.md` | Non-binding Nov 4 commercial/editorial proposal |
| Commerce & Delivery | `data/products.json`, `data/audit/product-delivery.json`, `lib/checkout-products.ts`, `app/api/checkout/polar/route.ts` | SKU status, fail-closed Stripe & Polar gates |
| Affiliate Catalog | `data/affiliate/programs.json`, `lib/affiliates/affiliate-manager.ts`, `app/affiliates/page.tsx` | Verified active, closed, hold & non-affiliate tool status |
| GitHub Governance | `gh issue list`, `gh api .../milestones` | Open engineering/editorial/commerce backlog |

---

## 2. Explicit Conflict Reconciliation Table

| Area | Conflict Observed Across Docs & Code | Canonical Reconciliation (Locked for Execution) |
| :--- | :--- | :--- |
| **1. Founder Identity & Titles** | `CREATOR.md` / `lib/voice/frankx-voice.ts` pin **`AI Architect`** and refuse expanded title variants; `AGENTS.md` says `"AI Architect" stays "AI Architect"`; `NavigationMega.tsx` and older pages advertise `/consulting`, `/coaching`, and `€3k–€25k` studio retainers; `TRUTH.md` rules **no hourly consulting/retainers**. | **Primary Triad:** `Founder, AI Architect, Musician` (Mandate §1). Author, Speaker, and Futurist are demonstrated through books, talks, research, and shipped systems. **Do not** reposition Frank as a luxury AI consultant, agency owner, or full-time managed-services provider. |
| **2. Navigation & IA** | Live `components/NavigationMega.tsx` renders 5 doors (`Music · Create · Learn · Build · Founder`) with **34 items in `Founder`**, **16 items in `Build`** (including stale `/consulting`, `/coaching`, `/work-with-me`), and mega-menus across dozens of links. | Adopt Mandate §3 primary nav: **`Explore · Learn · Music · Work · About`** + signature actions **`Newsletter`** and **`Ask FrankX`**. Move `/consulting` & hourly retainer framing out of top nav. |
| **3. Aesthetic & Palette** | `design.md` & `globals.css` define Void (`#0a0a0b`) + Tech Emerald/Cyan (`#10b981`/`#43bfe3`) vs. Soul Gold (`#f59e0b`); Mandate §4 calls for **Living Intelligence** blending editorial sophistication, warm ivory, obsidian, graphite, platinum, restrained champagne, Orbital Glass, and Living Design. | Reconciled in **Concept A (Living Intelligence)**: preserve Void (`#0a0a0b`) + `.liquid-glass` meniscus + `OrbitalGlass` (Emerald/Cyan) for spatial & architectural surfaces, pair intentionally with **Warm Ivory (`#F7F4EE`) + Graphite** for the editorial reading room, and **Restrained Champagne/Amber** for Music & Books. Never mix Tech Cyan and Soul Gold inside the same glass card. |
| **4. Voice Register & Language** | Earlier brainstorm copy leaned into spiritual/transformational tropes or agency luxury clichés. `lib/voice/frankx-voice.ts` strictly forbids `"journey"`, `"transformation"`, `"awakening"`, `"luminous"`, `"manifest"`, `"delve"`, `"unlock"`, `"harness"`, `"leverage"`, `"empower"`, `"world-class"`, `"seamless"`, `"effortless"`, em-dash spam, and Arcanea mythology leaks on FrankX surfaces. | Enforce `lib/voice/frankx-voice.ts` + `CREATOR.md` across **all** FrankX public copy (`CORRECT × USEFUL × HUMAN × DISTINCTIVE`). Warmth comes from concrete observation, care for the reader's time, and honest tradeoffs—never guru language or stereotyping of wealthy readers or women. |
| **5. Blog Archive (312 Posts)** | Earlier proposal suggested mass-hiding/mass-noindexing ~245 posts. Mandate §6 & `AGENTS.md` forbid mass-deletion, mass-redirect, or mass-noindex without individual evidence. | Run the **7-criteria individual article audit** (originality/facts, search/backlinks, usefulness, voice, visuals, commerce, freshness) and assign `retain / elevate / consolidate / redirect / archive / remove` per article. Start with **5 exemplary articles** before scaling. |
| **6. Family & Personal Pages** | `app/` currently exposes personal pages (`/papa/*`, `/opa-und-oma`, `/valentines-day/*`, `/friends`, `/ahmad`, `/witali`, `/alea`, `/portal/ana`) alongside 33 `/design-lab` and 26 `/admin` routes inside `565` `page.tsx` files. | Separate personal family & admin routes into authenticated private surfaces (`family.frankx.ai` / `hub.frankx.ai`), **only after** authorization, access control, asset isolation, and migration tests pass (Mandate §3). |
| **7. Commerce & Waitlists** | `data/products.json` lists 33 offers (20+ pointing to `/waitlist`), some linking to Gumroad or missing files (`creative-ai-toolkit` score 20, `creation-chronicles` score 15 in `data/audit/product-delivery.json`). Meanwhile `lib/checkout-products.ts` (16 Stripe SKUs) and `app/api/checkout/polar/route.ts` (4 Polar SKUs) are **100% `pre-stage (not for sale)`**. | Recover and audit every existing offer first. Do not flip any buy button live until fulfillment, delivery, unit economics, and Polar/Stripe rehearsal pass (`#1317`, `#1318`, `#1319`). |
| **8. Affiliate Surface** | `data/affiliate/programs.json` tracks 40 tool records (including verified `/go/elevenlabs`, `/go/higgsfield`, `/go/wispr`, plus active `Systeme.io`, `CapCut`, `Perplexity`, `Railway`, `Vercel`, `n8n`, `Better Stack` in `affiliate-manager.ts`), yet `app/affiliates/page.tsx` currently displays only **5 tools** (1 affiliate link). | Upgrade `/tools` / `/affiliates` from verified `programs.json` & `affiliate-manager.ts` records with upfront FTC/EU disclosures, naming non-affiliate tools honestly (`Anthropic`, `OpenAI`, `Google`, `Canva` closed). |

---

## 3. Measured Repo & Infrastructure Baseline (Verified 2026-11-30)

- **Public Routes:** `565` `page.tsx` routes in `app/`.
- **Content Corpus:** `312` blog `.mdx` files, `44` guides, `35` newsletters, `350` book files (`6` published books / `49` chapters in `books-status.json`), `845`-track Suno catalog (`TRUTH.md`), `1` approved homepage release (`Star Show Us`, `audioUrl: ''` parked until repo-hosted MP3 is supplied).
- **Existing Design & Media Infra:** `lib/liquid/liquid.css` (vendored from `starlight-liquid`), `components/orbital-glass/OrbitalGlass.tsx`, `components/home/MindPalaceAtlas.tsx`, `components/home/SignalRouteSelector.tsx`, `starlight-dam` (81 passing tests, Cloudflare R2/D1/Vectorize, not yet deployed), `data/visual-registry.json`.
- **Recovered Downloads Assets:** `21` recent image files hashed -> `15` unique assets + `6` exact SHA-256 duplicates (`04-ASSET-PROVENANCE-MANIFEST.json`), held strictly as `candidate-pending-founder-approval`.
- **GitHub Governance State:** `2` open milestones (`#1 W35a Honest freeze + affiliate inventory`, `#2 W36 Content + affiliate GTM blast`), `25+` open issues (`#1377`, `#1369`, `#1355`, `#1343`, `#1319`, `#1318`, `#1317`, `#1293`, `#1275`, `#1241`–`#1248`, `#1191`). `gh project list` requires `gh auth refresh -s read:project`.
- **Analytics & GSC Tooling:** `package.json` includes `analytics:summary`, `analytics:gsc`, `analytics:ga4`, `analytics:opportunities`, and `analytics:inspect` (`scripts/observability/analytics-cli.mjs`) to pull live Search Console / GA4 evidence per article during Milestone 0/3.
