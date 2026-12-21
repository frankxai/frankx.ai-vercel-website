# 06 · Canonical GitHub Execution Board (`frankxai/frankx.ai-vercel-website`)

> **Governance Standard:** One canonical GitHub initiative (`frankxai/frankx.ai-vercel-website`), organized into the **6 Mandated Milestones**. Reuses existing open issues and milestones rather than duplicating tracking in Notion.

---

## 1. Existing GitHub Recovery & Auth Note

- **Open Milestones Recovered Today:**
  - Milestone `#1`: `W35a Honest freeze + affiliate inventory`
  - Milestone `#2`: `W36 Content + affiliate GTM blast`
- **GitHub Projects Scope Note:** Running `gh project list --owner frankxai` returned `missing required scopes [read:project]`. Once Frank runs `gh auth refresh -s read:project`, attach these 6 milestones directly to the existing `frankxai` Project Board rather than spinning up a parallel tracker.

---

## 2. Six-Milestone Execution Map (Including Existing Open Issues)

| Milestone | Title | Existing Issues Mapped | New / Consolidated Initiative Issues Needed |
| :--- | :--- | :--- | :--- |
| **M0** | **0. Evidence and recovery** | `#1369`, `#1355`, `#1318`, `#1208`, `#1191` | `M0-A` Recover & hash Downloads + VIS provenance sync; `M0-B` Private/Family auth & asset-isolation audit before migration |
| **M1** | **1. Creative direction** | `#1246` | `M1-A` Select winning flagship concept (`Concept A / B / C`) & lock typography/material/character contract |
| **M2** | **2. Public flagship** | `#1369`, `#1293`, `#1275` | `M2-A` 5-Door Navigation (`Explore · Learn · Music · Work · About` + `Newsletter` + `Ask FrankX`); `M2-B` Port `/flagship-preview` to `/`, `/about`, `/speaking`, `/work`; `M2-C` Authenticated isolation for family & admin surfaces (gated on M0-B) |
| **M3** | **3. Editorial transformation** | `#1377`, `#1241`–`#1245`, `#1247`, `#1248`, `#1291`, `#1233` | `M3-A` Individual 7-criteria audit of 312 blog posts (`retain/elevate/consolidate/redirect/archive/remove`); `M3-B` Ship 5 Exemplary Articles across all 5 pillars; `M3-C` Deploy `starlight-dam` R2/D1/Vectorize + hybrid code/3D infographic components |
| **M4** | **4. Commercial activation** | `#1343`, `#1319`, `#1317`, `#1297`, `#1237` | `M4-A` Reconcile `products.json`, `lib/delivery.ts` & retire dead waitlists; `M4-B` Rehearse Polar & Stripe fulfillment (`test:paid-delivery`); `M4-C` Upgrade `/tools` affiliate hub & instrument 6 conversion events |
| **M5** | **5. Living intelligence experiences** | `#1299`, `#1284` | `M5-A` Production `Ask FrankX` companion over approved public Vectorize corpus + spend caps; `M5-B` Interactive Bookshelf + Audio Narration & Studio Listening Rooms |

---

## 3. Issue Specifications (Full Acceptance & Verification Fields)

### `M0-A` · Asset Hash Provenance & Starlight DAM Sync
- **Objective:** Deduplicate 21 recent Downloads assets (`15` unique, `6` duplicates), verify rights/lineage, and ingest approved masters into `starlight-dam`.
- **Evidence:** `04-ASSET-PROVENANCE-MANIFEST.json` (`25` hashed entries) + `starlight-dam` (81 passing tests).
- **Dependencies:** Founder signoff on `candidate-pending-founder-approval` assets.
- **Affected Routes:** `data/visual-registry.json`, `starlight-dam` Worker.
- **Acceptance Criteria:** Zero duplicate SHA-256 blobs in R2; every image carries provenance & rights status; no unapproved art promoted to canonical identity.
- **Verification Method:** Run `starlight-dam` test suite + `node scripts/check-image-hosts.mjs`.
- **Expected User Value:** Fast AVIF/WebP image loading and consistent brand character quality.

### `M2-A` · Five-Door Navigation & Header Slimming
- **Objective:** Replace `NavigationMega.tsx` bloat (34 `Founder` items, 16 `Build` items, stale consulting links) with `Explore · Learn · Music · Work · About` + `Newsletter` + `Ask FrankX`.
- **Evidence:** Audit of `components/NavigationMega.tsx` + `#1369` (HTML byte budget).
- **Dependencies:** `M1-A` concept approval; destination index routes `/explore`, `/work`, `/speaking`.
- **Affected Routes:** All layout-wrapped routes (`app/layout.tsx`, `components/NavigationMega.tsx`, `components/MobileNavOverlay.tsx`).
- **Acceptance Criteria:** Desktop + mobile nav renders <= 7 primary items; keyboard focus, ARIA, and `<140 KB` HTML budget pass; zero dead CTAs.
- **Verification Method:** `pnpm run type-check`, `pnpm run test:navigation-completeness`, desktop/mobile screenshots.
- **Expected User Value:** First-time visitors understand who Frank is and where to go in under 5 seconds.

### `M2-C` · Authenticated Family & Admin Isolation (Gated)
- **Objective:** Separate personal family pages (`/papa/*`, `/opa-und-oma`, `/valentines-day/*`, `/friends/*`) and internal labs (`/design-lab/*`, `/admin/*`) into authenticated private surfaces without breaking live URLs unexpectedly.
- **Evidence:** Route audit (`565` `page.tsx` routes) + `proxy.ts`.
- **Dependencies:** Auth verification, private asset migration, `noindex` + sitemap exclusion tests.
- **Affected Routes:** `proxy.ts`, `app/sitemap.ts`, private route groups.
- **Acceptance Criteria:** Unauthenticated requests fail closed; family images removed from public index; zero `404` regressions on public flagship routes.
- **Verification Method:** Automated HTTP auth/denial tests + `pnpm run test:unit`.
- **Expected User Value:** Protects family privacy while keeping the public flagship focused and coherent.

### `M3-A` & `M3-B` · Individual 312-Post Editorial Audit & 5 Exemplary Articles
- **Objective:** Score all 312 posts individually on the 7-criteria rubric and elevate 5 exemplary articles across the 5 editorial pillars before scaling.
- **Evidence:** `content/blog/` (312 files), `#1241`–`#1245`, `scripts/observability/analytics-cli.mjs`.
- **Dependencies:** `analytics:gsc` snapshot; `M1-A` article template lock.
- **Affected Routes:** `/blog`, `/blog/[slug]`, `/guides`, `/research`.
- **Acceptance Criteria:** Every post has an evidence-backed disposition (`retain/elevate/consolidate/redirect/archive/remove`); 5 exemplary articles pass `ai-slop:audit:strict`, `claims:audit:strict`, and `lib/voice/frankx-voice.ts`.
- **Verification Method:** `pnpm run content:check`, `pnpm run ai-slop:audit:strict`, `pnpm run claims:audit:strict`, rendered desktop/mobile screenshots.
- **Expected User Value:** Readers encounter human, source-backed, cleanly illustrated writing instead of uneven agent drafts.

### `M4-A` & `M4-B` · Commerce Reconciliation & End-to-End Polar/Stripe Rehearsal
- **Objective:** Align `products.json`, `lib/delivery.ts`, `lib/checkout-products.ts`, and `app/api/checkout/polar/route.ts`; fix broken deliveries (`creative-ai-toolkit`, `creation-chronicles`, `agentic-creator-os`); rehearse real test purchase + fulfillment.
- **Evidence:** `data/audit/product-delivery.json`, `#1343`, `#1317`, `#1318`, `#1319`.
- **Dependencies:** Founder pricing & SKU signoff (`FRANK_PATHS` human gate).
- **Affected Routes:** `/products/*`, `/api/checkout`, `/api/checkout/polar`, `/api/webhooks/stripe`, `/api/download`.
- **Acceptance Criteria:** Every public paid SKU has verified Blob/R2 deliverables, passing webhook signature checks, and tested refund/failure recovery.
- **Verification Method:** `pnpm run test:paid-delivery`, `pnpm run test:checkout-sku`, `pnpm run test:email-safety`, live Polar test rehearsal.
- **Expected User Value:** Every product shown for sale works reliably from checkout click to file download.

### `M5-A` · Grounded `Ask FrankX` Companion
- **Objective:** Launch `/ask` using existing `/api/byok/chat` + Cloudflare Vectorize/D1 over Frank's approved public articles, books, and guides—explicitly labeled AI and strictly excluding private/family data.
- **Evidence:** Existing `/api/byok/chat`, `/api/mcp`, `FRANKX_VOICE`.
- **Dependencies:** `M3-B` clean public corpus; Redis/D1 rate-limit & spend caps.
- **Affected Routes:** `/ask`, global `Ask FrankX` drawer, `/api/byok/chat`.
- **Acceptance Criteria:** Explicit AI disclosure visible; zero private/family leaks; cited links on recommendations; hard daily token/spend cap verified fail-closed.
- **Verification Method:** Prompt-injection & boundary test suite, consent telemetry check, desktop/mobile UI QA.
- **Expected User Value:** Visitors get immediate, source-backed answers across Frank's work with clear next steps.

---

## 4. Ready-to-Run GitHub CLI Commands (Staged — Not Run Until Frank Approves)

```bash
# Refresh project scope if adding directly to GitHub Project Board:
gh auth refresh -s read:project,project

# Create the 6 Canonical Flagship Milestones:
gh api -X POST repos/frankxai/frankx.ai-vercel-website/milestones -f title="0. Evidence and recovery"
gh api -X POST repos/frankxai/frankx.ai-vercel-website/milestones -f title="1. Creative direction"
gh api -X POST repos/frankxai/frankx.ai-vercel-website/milestones -f title="2. Public flagship"
gh api -X POST repos/frankxai/frankx.ai-vercel-website/milestones -f title="3. Editorial transformation"
gh api -X POST repos/frankxai/frankx.ai-vercel-website/milestones -f title="4. Commercial activation"
gh api -X POST repos/frankxai/frankx.ai-vercel-website/milestones -f title="5. Living intelligence experiences"
```
