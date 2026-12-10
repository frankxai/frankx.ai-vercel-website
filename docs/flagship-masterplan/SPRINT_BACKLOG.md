# Flagship "Living Atelier" — 4-Sprint Execution Backlog & Governance

> **Governance Rule:** GitHub Issues + GitHub Project Board on `frankxai/frankx.ai-vercel-website` serve as the single engineering & content execution SSOT (bound to CI, `pr-gate.mjs`, and `agentic-ops-hub` handovers). Notion remains human-only CRM for keynotes, press, VIP relationships, and long-form book drafting—never duplicate dev tickets across both tools.

---

## GitHub Project Setup

- **Repo:** `frankxai/frankx.ai-vercel-website`
- **Project Board Name:** `FrankX — Living Atelier (2026)`
- **Views:** `By Sprint (1–4)` · `By Surface (IA / Design / Content / DAM / Coach)` · `Ready for Review (pr-gate)`
- **Branch Naming:** `agent/<harness>/<sprint-scope>` (always branched cleanly from `origin/main`; never commit into another harness's live branch).
- **Human Gates (`FRANK_PATHS`):** Any changes to `package.json`, `.github/workflows/*`, Stripe/Polar checkout/pricing, auth, DNS/subdomain routing, or public spend require explicit Frank approval before merge.

---

## Sprint 01 (Weeks 1–2): The Luxury Reset & 3-World Split

**Goal:** Eliminate nav bloat, separate personal/experimental routes from the public VIP sightline, and retire dead waitlists.

- [ ] **S1-1 · 5-Door Luxury Header:** Replace the 34-item `Founder` mega-menu and 16-item `Build` menu in `components/NavigationMega.tsx` with 5 clean links (`Journal`, `Systems`, `Music`, `Books`, `Private`) + `Ask Frank` CTA. Remove stale `/consulting` and `/coaching` nav links (`TRUTH.md` alignment).
- [ ] **S1-2 · 3-World Subdomain & Route Triage:** Route personal/family pages (`/papa/*`, `/opa-und-oma`, `/valentines-day/*`, `/friends`, `/ahmad`, `/witali`, `/alea`, `/portal/ana`) to `family.frankx.ai` and lab/admin routes (`/design-lab/*`, `/music-lab/*`, `/admin/*`) to `hub.frankx.ai` (auth-gated & `noindex`).
- [ ] **S1-3 · Waitlist Cleanup:** Audit `data/products.json` (33 entries), retire 20+ dead "Join Waitlist" buttons, unify currency to EUR/USD cleanly, and stage the 3 core DIY Playbooks (€149–€199 · €349 All-Access).
- [ ] **S1-4 · Project Board & Milestones:** Create `flagship-atelier` label, Sprint 1–4 milestones, and Epic issues on `frankxai/frankx.ai-vercel-website`.

**Acceptance Gate:** Zero dead waitlists on flagship routes; top nav has <= 6 primary destinations; family/lab routes carry `noindex` and never appear in public nav or sitemap.

---

## Sprint 02 (Weeks 3–4): Living Atelier Front Door, Author, Speaking & Private Salon

**Goal:** Ship the Dual-Atmosphere (*Nocturnal Studio* + *Daylight Reading Room*) flagship pages anchored on Real Frank photography and high-status warmth.

- [ ] **S2-1 · New Flagship Homepage (`/`):** Editorial serif headline (*"Build the future. Keep your soul intact."*), `Founder · AI Architect · Musician` triad, Real Frank hero portrait, 3 large Atelier rooms (*Systems · Sound · Journal*), and opt-in persistent Studio Audio Bar.
- [ ] **S2-2 · Monograph Shelf (`/books`) & Keynote Door (`/speaking`):** Elevate the 6 published books (49 chapters) into a hardcover-style Monograph Shelf; launch `/speaking` alongside `/media-kit` with 5 future-facing keynotes, Amsterdam/global info, and clean former-Oracle alumni boundary.
- [ ] **S2-3 · Private Salon (`/private`) & About (`/about`):** Ship the high-trust inquiry door for HNW founders, legacy brands, and affluent visionary builders (connecting Managed Agent Teams, Five Sanctuaries statecraft, and human leadership).
- [ ] **S2-4 · Real Frank 3-Shot Editorial Portrait Session:** Capture/select 3 high-contrast studio portraits (obsidian studio hero, violin/sound in motion, warm natural light portrait) to replace interim stage photos.

**Acceptance Gate:** Mobile + desktop visual QA across Nocturnal and Daylight tokens; keyboard focus, touch targets, and `prefers-reduced-motion` verified; zero unverified testimonials or fake logos.

---

## Sprint 03 (Weeks 5–7): 312-Blog Triage, `starlight-dam`, Hybrid Infographics & Revenue Engine

**Goal:** Turn 312 uneven posts into a curated luxury magazine + recurring affiliate & paid newsletter engine backed by `starlight-dam`.

- [ ] **S3-1 · 312-Post Triage:** Promote **Crown 25** essays to `/journal` (humanized Order-of-Truth openings, bespoke Mini-Me/Editorial art, 1-click `/api/voice/audio-briefing` narration); upgrade **Commercial 40** guides; hide & `noindex` the **~245 Quiet Archive** posts (301 merge true duplicates).
- [ ] **S3-2 · Deploy `starlight-dam` & Migrate Media:** Ship the tested Cloudflare R2 + D1 + Vectorize Worker (`starlight-dam`), ingest the Mini-Me Crew reference set, and introduce `<AtelierFigure>` edge transforms (`/t/:spec/:name`).
- [ ] **S3-3 · Curated Affiliate Stack (`/stack` + `/go/*`) & Hybrid Infographics:** Expand `/affiliates` from 5 tools to 25–35 verified high-LTV instruments with transparent FTC/EU disclosures; ship reusable code-plus-3D infographic components using Mini-Crew spot art.
- [ ] **S3-4 · Paid Newsletter & Instant Playbooks:** Wire Polar/Stripe checkout (human-gated approval before live billing flip) for **Creation Chronicles Pro (€29/mo · €290/yr)** and the 3 DIY Playbooks.

**Acceptance Gate:** Zero blurry AI-rendered text in infographics; all `/go/*` affiliate links carry disclosure above first link; checkout rehearsed cleanly against Polar/Stripe test gates.

---

## Sprint 04 (Weeks 8–10): Owned FrankX AI Coach (`Vercel + Cloudflare + Slack`) & Sonic Cinema

**Goal:** Replace external Coachvox lock-in with an owned, memory-backed FrankX AI Coach and elevate `/music` into a signature sensory experience.

- [ ] **S4-1 · Mind Engine Indexing & `/ask` UI:** Index Crown 25 essays, 6 books, `Soulbook`, `Vibe OS`, and `CREATOR.md` voice rules into Cloudflare Vectorize; ship `/ask` on Vercel AI SDK featuring `FRANK-Ω` companion states.
- [ ] **S4-2 · Concierge Funnel Handoff:** Enforce 5 free high-depth diagnostic turns with hard spend caps -> generate personalized **Signal Brief** -> email capture / Pro Membership upgrade / `/private` routing.
- [ ] **S4-3 · Private VIP Slack Bot (`@FrankX`):** Build Cloudflare Worker Slack Events endpoint connected to the shared Mind Engine for Done-For-You Managed Team clients.
- [ ] **S4-4 · Sonic Atelier (`/music`) & Five Sanctuaries:** Pair the 845-track catalog and Five Sanctuaries rooms with `Midnight Playback` cinema visuals and seamless cross-page audio bar playback.

**Acceptance Gate:** Spend caps verified fail-closed in Cloudflare D1; AI Coach refuses fabricated stats (`TRUTH.md` provenance); Slack bot isolated per tenant workspace.
