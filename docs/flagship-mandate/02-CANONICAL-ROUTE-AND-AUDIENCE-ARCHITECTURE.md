# 02 · Canonical Route, Editorial & Audience Architecture

> **Primary Nav:** `Explore` · `Learn` · `Music` · `Work` · `About` + **`Newsletter`** + **`Ask FrankX`**

---

## 1. Proposed Primary Navigation & Curated Destinations

Replace the 34-item `Founder` and 16-item `Build` mega-menus with **5 human-readable doors** and **2 signature actions**:

| Top-Level Item | Target Route | Curated Sub-Destinations Inside Door |
| :--- | :--- | :--- |
| **Explore** | `/explore` (or `/journal` hub) | `Journal` (`/blog`), `Research` (`/research`), `Ventures` (`/ecosystem` — Starlight, GenCreator, Vibe OS, Arcanea cleanly framed), `Amsterdam` (`/amsterdam` / field notes) |
| **Learn** | `/learn` | `Books` (`/books`, `/library`), `Field Guides` (`/guides`), `Prompts` (`/prompt-library`), `Playbooks` (`/products`), `Tools & Stack` (`/tools`, `/affiliates`), `Workshops` (`/workshops/for-educators`, `/students`) |
| **Music** | `/music` | `Catalog & Releases` (`/music`), `Vibe OS` (`/products/vibe-os`), `Listening Rooms` (`/soulbook` / audio practice) |
| **Work** | `/work` | `Selected Work` (`/work`), `Hospitality Intelligence` (`/hospitality-intelligence`), `University & Education` (`/workshops/for-educators`), `AI Architecture` (`/ai-architecture`), `Speaking` (`/speaking`, `/media-kit`), `Collaboration` (`/work-with-me` / bounded inquiry) |
| **About** | `/about` | `Who Frank Is` (`/about`), `Principles & Boundaries` (`/frank-riemer`), `Press & Media Kit` (`/media-kit`), `Contact` (`/contact`) |
| **Newsletter** *(Action)* | `/newsletter` | *Creation Chronicles* (free weekly letter + curated stream preferences; no unverified paid tier until delivery passes) |
| **Ask FrankX** *(Action)* | `/ask` (drawer + page) | Grounded AI companion over approved public corpus (`§5` below) |

---

## 2. Private & Family Surface Isolation Gate (Do Not Migrate Early)

Personal, family, and internal operator routes (`565` total `page.tsx` files currently in `app/`) will only move to authenticated private surfaces (`family.frankx.ai` and `hub.frankx.ai`) once **all 4 gates** pass:

1. **Authorization & Session Gate:** NextAuth / Cloudflare Access session verified fail-closed on every private route and API endpoint (`proxy.ts` parity tested).
2. **Asset & Storage Isolation:** Private family photos/PDFs moved out of public `public/images/` and Vercel Blob public URLs into access-controlled buckets (`starlight-dam` signed `/o/:id` URLs).
3. **Zero SEO / Sitemap Leakage:** Private routes excluded from `sitemap.xml`, RSS feeds, search index (`gen:search`), and public markdown mirrors (`/api/md`).
4. **Automated Migration Tests:** Playwright/HTTP regression checks verifying `401/302` for unauthenticated requests, `200` for authorized sessions, and `noindex` headers before any DNS cutover.

---

## 3. Editorial System: 5 Pillars & 7-Criteria Individual Article Audit

### Five Editorial Pillars
1. **Frontier Intelligence** (`/research`, AI systems, architecture patterns, agent evaluation, Model Arena)
2. **The Creative Half** (`/music`, visual craft, taste, composition, tool-assisted artistry)
3. **Built in the Open** (`/work`, engineering logs, Starlight Kernel, `starlight-dam`, real system tradeoffs)
4. **Human Potential** (`Soulbook`, attention, recovery, contemplative practice, clarity under pressure)
5. **Field Guides** (`/guides`, `/tools`, verified workflows, reproducible setups, honest tool comparisons)

### 7-Criteria Individual Article Rubric (No Mass-Delete / No Mass-Noindex)
Before assigning **`retain`**, **`elevate`**, **`consolidate`**, **`redirect`**, **`archive`**, or **`remove`**, every one of the 312 posts is scored individually on:
1. **Originality & Factual Integrity** (passes `claims:audit:strict`, primary sources, real numbers)
2. **Search Performance & Backlinks** (`npm run analytics:gsc` + inbound link check)
3. **Reader Usefulness** (leaves the reader with a reusable mental model, code, or decision)
4. **Voice Authenticity** (passes `lib/voice/frankx-voice.ts` + `ai-slop:audit:strict`, zero banned phrases or guru tone)
5. **Visual & Explanatory Quality** (purposeful diagram or header—no decorative filler)
6. **Commercial Relevance** (natural fit to a book, guide, verified product, or `/go/[tool]` affiliate)
7. **Freshness & Maintainability** (2026 tool prices/APIs accurate; scheduled review date)

### The 5 Exemplary Articles (Wave 1 Benchmark Set)
Before scaling across the archive, elevate 5 flagship essays—one per pillar—as living proof of the standard:
1. *Frontier Intelligence:* `personal-ai-coe-under-100-2026.mdx` (six governance pillars, verified budget worksheet, live architecture diagram)
2. *The Creative Half:* How an AI Music Practice Teaches Direction and Taste (`/music` + `Star Show Us` production notes)
3. *Built in the Open:* Building `starlight-dam` and Stopping Media Sprawl Across 4 R2 Buckets (real D1/R2/Vectorize architecture)
4. *Human Potential:* Calm Focus and Recovery for People Who Build With Machines (concrete practice, zero medical overreach)
5. *Field Guides:* Primary-Sourced Coding & Voice Stack Comparison (Claude Code / Codex / Gemini CLI / ElevenLabs with `/go/elevenlabs` disclosure)

---

## 4. Audience & Language Matrix (`CORRECT × USEFUL × HUMAN × DISTINCTIVE`)

| Audience | What They Seek Here | Voice & Tone Standard | Never Do |
| :--- | :--- | :--- | :--- |
| **AI Professionals & Builders** | Inspectable architecture, real tradeoffs, code, benchmarks | Precise, peer-to-peer, humble confidence (`AI Architect`) | Generic hype, buzzword stacks, hiding failures |
| **Creators & Learners** | Practical workflows, books, music practice, honest tools | Warm, encouraging, concrete steps, clear starting points | Guru posturing, vague "Explore" CTAs |
| **Founders & Creative Leaders** | Systems thinking, clarity of direction, tasteful design | Calm, unhurried, high-signal observation + proof | Stereotyping wealth or women, faux intimacy |
| **Investors & Strategic Partners** | Evidence of shipped IP, disciplined unit economics, integrity | Understated facts, clear entity & boundary disclosures | Inflated metrics, fake logos, managed-service promises |
| **Universities & Hospitality Allies** | Modular curricula, workshop clarity, respectful pilot proof | Practical, human-centered (`Jojo & Harzfenster`, `/workshops/for-educators`) | Abstract AI jargon over human care |

---

## 5. `Ask FrankX` Companion Architecture (§9)

- **Purpose:** Source-backed conversational gateway grounded strictly in Frank's approved public corpus (`Crown essays`, `6 published books`, `/guides`, `/tools`, `/music`, `FRANKX_VOICE`).
- **Explicit Boundaries:**
  - Always labeled **"AI companion grounded in Frank's public writing and guides — not Frank live."**
  - **Hard Exclusion:** Private journals, family pages (`/papa/*`, `/opa-und-oma`, `/valentines-day/*`, `/friends/*`), private Slack/email threads, and unreleased drafts never enter the index.
  - **Infrastructure Reuse:** Build atop existing `/api/byok/chat`, `/api/mcp`, and Cloudflare Vectorize/D1 (or Vercel AI SDK `ai` v7 already in `package.json`), rather than inventing a redundant agent runtime.
  - **Consent, Cost & Access Caps:** Guest preview capped (e.g. 5 turns / session via Upstash Redis rate limiter already wired in repo); explicit consent before storing conversation memory or email; every product or affiliate suggestion includes a cited source URL and honest disclosure.
