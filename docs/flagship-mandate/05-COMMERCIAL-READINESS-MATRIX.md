# 05 · Commercial Readiness Matrix

> **Baseline Principle:** Recover existing offers before proposing new ones. Money fails closed (`AGENTS.md`, `lib/checkout-gate.ts`, `app/api/checkout/polar/route.ts`). Never flip a buy button until SKU rights, delivery, webhook verification, and unit economics pass.

---

## 1. Existing Product & Delivery Inventory (Verified Against Repo Files)

### A. Free Lead Magnets & Public Guides (`data/audit/product-delivery.json`)

| Slug | Product | Audit Score | Delivery State | Blocking Gap to Fix |
| :--- | :--- | :--- | :--- | :--- |
| `vibe-os` | Vibe OS: Creative State Management | **95 / 100** | Ready (`Vibe-OS-Guide.pdf` + `/products/vibe-os/docs`) | Instrument conversion telemetry (`product_viewed`, `download_completed`) |
| `generative-creator-os` | Creator Studio OS | **65 / 100** | PDF configured (`GenCreator-OS-Guide.pdf`) | Mismatch between free diagnostic & `access-code` in `lib/delivery.ts`; `mailto:` CTAs |
| `soulbook` | The Creator's Soulbook | **55 / 100** | PDF configured (`soulbook-7-pillars-framework.pdf`) | Missing entry in `lib/delivery.ts` + missing gated email template |
| `agentic-creator-os` | Creator Lab OS | **~60 / 100** | 4 PDFs listed in `products.json` | `lib/delivery.ts` only maps 3 of 4 PDFs (`ACOS-Product-Guide-v2.pdf` missing) |
| `love-and-poetry`, `spartan-mindset`, `self-development`, `imagination`, `manifestation`, `golden-age` | 6 Published Books (49 Chapters) | Web Reader Live | `/books/[slug]` + Vercel Blob PDFs (`books-status.json`) | Elevate reader UX + add EPUB/deluxe print editions where verified |

### B. Paid Checkout Catalog (`lib/checkout-products.ts` & `app/api/checkout/polar/route.ts`)

Every paid SKU in code today is intentionally **gated (`status: "pre-stage (not for sale)"`)**:

| Surface / Rail | Verified SKUs in Code | Current Price Range | Current Status | Priority Next Action |
| :--- | :--- | :--- | :--- | :--- |
| **Stripe (`lib/checkout-products.ts`, 16 SKUs)** | `creative-ai-toolkit` ($47), `agentic-creator-os` ($47), `suno-prompt-library` ($29), `system-architect-starter-kit` ($97), `visual-creation-loop` ($147), `income-architecture-blueprint` ($67), `dpi-field-kit` ($97), `agent-fleet-pro` ($147), `memory-palace-os` ($97), `agentic-media-machine` ($97), `agentic-content-engine` ($97), `starlight-operator-pack` ($97), `aurora-ui-kit` ($19), `founders-circle-guild` ($2,997), `creation-chronicles` ($497), `command-center-template` ($497) | $19 – $2,997 | `pre-stage (not for sale)` | Consolidate from 16 overlapping SKUs + 20 waitlists down to **3–4 flagship, fulfilled offers**; fix `creative-ai-toolkit` (score 20, Gumroad CTA mismatch) & `creation-chronicles` (score 15, missing delivery files). |
| **Polar (`app/api/checkout/polar/route.ts`, 4 SKUs)** | `prompt-matrix-pro`, `prompt-matrix-pro-bundle`, `book-of-light-digital`, `book-of-light-deluxe` | Configured via `POLAR_PRODUCT_*` env | `pre-stage (not for sale)` | Rehearse 1 full end-to-end Polar checkout + webhook + Blob/R2 artifact delivery test (`#1317`) before enabling any single SKU. |

---

## 2. Verified Affiliate Ledger (`data/affiliate/programs.json` + `lib/affiliates/affiliate-manager.ts`)

| Tool | Status | Hop Route / Link | Verified Commission / Terms | Governance & Disclosure Rule |
| :--- | :--- | :--- | :--- | :--- |
| **ElevenLabs** | `active` (First-party verified `2026-11-05`) | `/go/elevenlabs` -> `https://try.elevenlabs.io/uc8prmq6tiyt` | 22% Starter/Creator/Pro/Scale (12 mo), 11% Business (PartnerStack) | Place disclosure above/beside first referral link (`test:affiliate-links`). |
| **Higgsfield** | `active` (Owner link `2026-10-10`) | `/go/higgsfield` -> `https://higgsfield.ai?fpr=frank-255866` | FirstPromoter (verify live rates in dashboard) | Disclose explicitly; note image-gen policy restricts agent calls to `/hf-plan`. |
| **Wispr Flow** | `active` (Owner link `2026-10-19`) | `/go/wispr` -> `https://ref.wisprflow.ai/frankx` | Referral terms unverified publicly | Disclose explicitly before first link. |
| **Systeme.io / CapCut / Copy.ai / Writesonic / Gamma / HeyGen / Synthesia / Descript / Perplexity / Pollo** | `active` (`programs.json`) | `https://go.agenticincome.ai/*` | 15%–60% recurring / flat bounties | Re-verify live terms per partner before surfacing on flagship `/tools` page. |
| **Railway / Vercel / n8n / Better Stack** | `affiliate-manager.ts` | Direct partner URLs | 15%–30% recurring | Include only where genuinely used in documented builds. |
| **Ironstone Design** | **`hold`** (`2026-11-05`) | `null` | Unverified 50% vendor email claim | **Blocked:** do not publish link until tested & public terms verified. |
| **Canva / Notion / Leonardo.ai** | **`closed`** | `null` | Closed to new applicants | Recommend strictly on product merit—never invent affiliate payout claims. |
| **Anthropic / OpenAI / Google / Midjourney / Runway / Flux** | **`no-program`** | Direct non-affiliate links | No referral program | Always name best-fit non-affiliate/open-source options first-class (`00-README.md` integrity standard). |

---

## 3. Target Commercial Ladder & Unit-Economics Guardrails

| Rung | Offer | Commercial Mechanism | Cost & Delivery Guardrail |
| :--- | :--- | :--- | :--- |
| **0 · Free Authority** | Essays, Research, `Vibe OS` Guide, `Soulbook` PDF, Open GitHub Repos | Organic search, AEO (`/api/md`), Email capture | Static ISR + R2/Blob caching; `$0` marginal compute. |
| **1 · Affiliate Stack (`/tools`)** | Curated Stack & Field Guides (`ElevenLabs`, `Railway`, `Vercel`, `Perplexity`, `Wispr`) | `/go/[slug]` tracked redirects | Transparent FTC/EU disclosure; zero hidden redirects. |
| **2 · Starter & Core Digital Packs (€47–€199)** | Reconciled flagship kits (e.g., *Architect Starter Kit*, *Prompt & Agent Matrix*, *Book Deluxe Editions*) | Polar.sh (Merchant of Record, VAT handled) or Stripe | **Must pass `test:paid-delivery`** + SHA-256 artifact check before status leaves `pre-stage`. |
| **3 · Recurring Membership** | *Creation Chronicles* Free + Verified Paid Edition (proposed after free letter retention proves demand) | Polar/Stripe subscription | No recurring AI quota without hard per-user spend ceiling in D1/Redis. |
| **4 · Licensing & Selective Collaborations** | Music licensing (`/licensing`), University workshops (`/workshops/for-educators`), Keynote speaking (`/speaking`), Scoped Advisory/Architecture Pilots | Direct vetted inquiry (`/contact` / `#1318` consent gate) | Bounded scope, zero unpriced open-ended retainers, protect founder time. |

---

## 4. Required Analytics & Conversion Instrumentation

Instrument and verify event emission before Milestone 4 launch:
- `newsletter_subscribed` (source page, stream, consent timestamp)
- `product_viewed` (slug, status `free | gated | for-sale`)
- `checkout_started` (sku, rail `polar | stripe`, gate result)
- `purchase_completed` (webhook-verified only—never client redirect alone)
- `affiliate_clicked` (tool slug, `/go/[slug]` source article/page)
- `inquiry_submitted` (vertical: `speaking | education | hospitality | collaboration`, consent flag)
