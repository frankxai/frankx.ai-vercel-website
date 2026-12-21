Continue as principal creative director, product architect, and engineering lead for FrankX.ai (`frankxai/frankx.ai-vercel-website`) using `docs/flagship-mandate/` as canonical baseline.

## 1. Read First & Workspace Safety
- **Active Flagship Worktree:** `C:/Users/frank/starlight/worktrees/frankx-flagship-masterplan-20261130` (branch `agent/antigravity/flagship-masterplan-20261130`). Check the open Draft PR on `frankxai/frankx.ai-vercel-website` for this branch before creating any new branch.
- **DO NOT TOUCH** primary checkout `C:/Users/frank/starlight/repos/frankx.ai-vercel-website` (check branch ownership first) or `C:/Users/frank/universe` (quarantined).
- Read:
  1. `docs/flagship-mandate/07-FOUNDER-PROMPTS-AND-NEXT-AGENT-HANDOFF.md` (all 11 verbatim founder prompts + billing/telemetry alert)
  2. `docs/flagship-mandate/08-CHARACTER-CAST-VISUAL-WORKFLOWS-SITEMAP-AND-SUCCESS-CRITERIA.md` (character cast & IP boundaries, Noble Machines, Starlight Star Companion, 4 new `concepts-generated/` plates, visual pipeline, full sitemap, success criteria & Claude/Codex vibe calibration prompt)
  3. `docs/flagship-mandate/01-RECONCILED-CURRENT-STATE-AUDIT.md`
  4. `docs/flagship-mandate/02-CANONICAL-ROUTE-AND-AUDIENCE-ARCHITECTURE.md`
  5. `docs/flagship-mandate/05-COMMERCIAL-READINESS-MATRIX.md`
  6. `docs/flagship-mandate/06-GITHUB-EXECUTION-BOARD.md`

## 2. Hard Non-Negotiable Constraints
- **Founder Identity & Voice:** Frank Riemer — `Founder, AI Architect, Musician`. Express Author, Speaker, Futurist through shipped books/work/speaking. Never invent grandiose titles, luxury-consultant pitches, metrics, or testimonials. Zero AI-slop tells or em-dashes (`pnpm run ai-slop:audit:strict` must scan with `0` hits). Preserve former-Oracle non-endorsement notice.
- **Doctrine 0 (Fail Closed on Money/Spend/External Sends):** Never flip Stripe (`lib/checkout-products.ts`) or Polar SKUs from `pre-stage (not for sale)`, never push live `AGENTIC_INCOME_FOUNDING_WINDOW_CLOSES`, never change DNS/billing without explicit Frank approval.
- **Cloudflare Workers AI Billing Alert:** Read `C:/Users/frank/starlight/logs/cloudflare-ai-spend-2026-11-30.md`. Active gateways run `postpaid` against the invoice rather than the `$9,921.78` credit pool until Frank adds a direct physical card for `unified` billing. Keep `FLAGSHIP_ASK_WORKERS_AI_ENABLED` opt-in (`false` default) and never start unapproved burn loops.
- **Design Benchmark Gate:** Before EVERY UI edit, ground layout/controls in **Refero MCP** screens (Doppler, OpenAI, Arcade, Intercom, JetBrains) + **Emil Kowalski** (`emil-design-eng`) rules (no `transition-all`, custom easing curves, `active:scale-[0.97]`, no `scale(0)`, reduced-motion parity, no `opacity`/`filter` on `.liquid-glass` ancestors). Keep Frank's playful **Amsterdam Mini-Frank + Core Crew** visuals and **Orbital Glass / Liquid Glass** depth prominent across key touchpoints.
- **Browser Check & Maker != Checker:** Verify live Vercel Preview or transient dev server via `browseros-neo` MCP (NEVER `playwright.launch()`) across desktop (`1280px+`) and mobile (`390px` responsive layout), kill dev servers & close agent tabs afterward, and obtain independent cross-harness `tools/pr-gate.mjs` signoff (`codex` or `claude` checking `antigravity` PRs) before merging non-`FRANK_PATHS` PRs.

## 3. Immediate Next Priorities (In Order)
1. **Cross-Review & Polish `/flagship-preview` Draft PR (`agent/antigravity/flagship-masterplan-20261130`):**
   - Run true `390px` mobile and `1280px` desktop browser checks on `/flagship-preview` (hero Crew Compass + toggle, OrbitalGlass ring, `#workbench` 4 tabs & search, Warm Ivory spread, Music `data-spectrum="soul"`, `Ask FrankX` drawer calling `/api/flagship-ask`).
   - Fix any visual spacing/responsive polish findings, obtain cross-harness `pr-gate.mjs` signoff (from `codex`/`claude`), and get Frank's approval on the 15 `candidate-pending-founder-approval` Downloads character images (`04-ASSET-PROVENANCE-MANIFEST.json`) before promoting approved images into Starlight DAM (`starlight-dam` `assets/canonical/`).
2. **Homepage Navigation & Flagship Rollout (Milestones 1–3 in `06-GITHUB-EXECUTION-BOARD.md`):**
   - Compress `NavigationMega.tsx` top bar to `Explore · Learn · Music · Work · About` + `Newsletter` + `Ask FrankX` while preserving 100% of existing public URLs and adding a rich structured jump/sitemap directory so nothing valuable gets hidden or broken.
   - Replace dead Gumroad CTAs / audit high-potential existing articles using the 7-criteria rubric (`02-CANONICAL-ROUTE-AND-AUDIENCE-ARCHITECTURE.md`) without mass-deleting or mass-noindexing URLs.
   - Wire public-only corpus embeddings into Cloudflare Workers AI / Vectorize (`starlight-dam` / `ai-burn` corpus index) behind explicit rate/cost caps so `/api/flagship-ask` can be promoted to live edge AI once Frank enables unified billing.
3. **Unblock Stalled Revenue & Design PRs:**
   - Check author fixes or create minimal clean replacement PRs for blocked PRs: `frankx#1309` (restore financial disclaimer + screenshots), `frankx#1265` (restore Oracle non-endorsement caption + screenshots), `sdi#153` (`375-midnight-glass.png` snapshot fix), and `agenticincome#195` (Polar reference handler P1 fixes).
   - Coordinate Frank's morning human gates cleanly: Whop 5 checks, Polar real-NL-bank KYC, `AGENTIC_INCOME_FOUNDING_WINDOW_CLOSES`, and Cloudflare billing physical-card switch.
4. **Ship High-Craft Product Showcases:**
   - Build out `/affiliates` & `/tools` with verified `data/affiliate/programs.json` entries + upfront disclosures, and design the Vibe OS Music/State showcase (`data-spectrum="soul"` Orbital Glass) and CoE Stack Configurator grounded in Refero + Emil rules.
