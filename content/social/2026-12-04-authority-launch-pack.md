# Authority Launch Pack — 2026-12-04

Status: Staged for Frank's review and approval before any external publish.
Canonical anchors:
- Guide 1: `https://www.frankx.ai/guides/forward-deployed-ai-engineering`
- Guide 2: `https://www.frankx.ai/guides/billion-dollar-ai-native-company-architecture`
- Role Hubs: `https://www.frankx.ai/for/forward-deployed-engineers` and `https://www.frankx.ai/for/ai-native-founders`

---

## 1. X Posts & Threads (Zero-Link Opener + Reply Link)

### Thread A — Forward Deployed AI Engineering (Target: FDEs & AI Architects)
**Post 1 (Opener):**
Across 1,466 agent pull requests we measured earlier this year, only 18 carried a recorded review decision before merge. One homepage was rewritten 23 times in three months.

Demos take an afternoon. Getting an agent trusted inside a customer repo takes a 5-day production cutover:

**Post 2:**
Day 1: Write the failure budget before a single prompt.
List read surfaces, reversible draft writes, and human-gated actions (spend, DNS, credentials, external sends) in a repo contract that CI enforces.

**Post 3:**
Day 2: Build the golden CLI eval suite.
Capture 20-50 anonymized customer inputs and score schema validity, tool trajectory, and error handling from the command line in under two minutes.

**Post 4:**
Day 3: Load tools on demand.
Dumping 40 MCP schemas into turn zero wastes context budget. Anthropic Engineering showed on-demand code-API loading cuts upfront schema tokens from ~70,000 down to ~800. Keep turn zero lean and validate configs with `@frankxai/mcp-doctor`.

**Post 5:**
Day 4: Isolate execution and cap spend.
Run developer tools in the buyer's own harness with their own API keys, or isolate hosted teams inside per-customer Cloudflare Workers with hard spend ceilings.

**Post 6:**
Day 5: Hand over receipts and a working rollback.
Force an upstream 503 outage test, enforce cross-harness SHA review before merge, and verify a cold-start setup in 15 minutes.

**Reply Link:**
Full 5-day protocol, diagram, and open-source skill examples:
https://www.frankx.ai/guides/forward-deployed-ai-engineering
Repo: https://github.com/frankxai/claude-skills-library

---

### Thread B — AI-Native Company Architecture (Target: AI-Native Founders)
**Post 1 (Opener):**
Headcount stopped predicting company output.

A small core team can run software releases, multi-format publishing, and automated QA when the company is structured around four clean planes:

**Post 2:**
Plane 1 — Demand & Authority:
Open-source tools, deep field guides with 50-word direct answers for AI search engines, and `/llms.txt` discovery. Compounding organic pull at near-zero CAC.

**Post 3:**
Plane 2 — Execution & Product:
Buyer-key local installs keep marginal inference burn at zero. Hosted workflows move to isolated Cloudflare Workers tenants with prepaid caps.

**Post 4:**
Plane 3 — Verification & Memory:
Cross-harness commit-SHA reviews and deterministic test suites catch broken links, schema drift, and regressions automatically before buyers ever see them.

**Post 5:**
Plane 4 — Capital & Commerce:
Merchant-of-Record checkouts, clear waitlist price-band demand capture, and strict human approval on pricing, spend, and external sends.

**Reply Link:**
Read the full blueprint and 90-day rollout schedule:
https://www.frankx.ai/guides/billion-dollar-ai-native-company-architecture

---

### Post C — Standalone Single Post (Tuesday Dispatch Preview)
Every flagship guide we ship now feeds a 25-asset loop:
- 1 deep web guide + JSON-LD + `/llms.txt` entry
- 1 GitHub skill or eval update
- 1 Tuesday dispatch + 1 Sunday Signal Loop
- Code-rendered SVG diagrams + LinkedIn PDF deck
- Terminal demo + Remotion short clips

Same core research, 25 native surfaces.
https://www.frankx.ai/for/ai-native-founders

---

## 2. LinkedIn 8-Slide PDF Carousels (4:5 Spec)

### Carousel 1: "The 5-Day Forward Deployed Agent Protocol"
- Slide 1 (Cover): Shipping customer agents that survive production (5-day protocol).
- Slide 2 (Problem): Why prototypes stall — permission sprawl, context bloat, unmeasured drift, missing rollbacks.
- Slide 3 (Day 1): Scope read surfaces, reversible drafts, and human-gated actions first.
- Slide 4 (Day 2): 20-50 golden CLI fixtures running in under 2 minutes.
- Slide 5 (Day 3): Progressive disclosure & OAuth Streamable HTTP MCP (cutting turn-zero schema bloat).
- Slide 6 (Day 4): BYOK local harnesses vs isolated Cloudflare Workers tenants with spend caps.
- Slide 7 (Day 5): 503 failure injection, cross-harness SHA gate, and 15-minute cold-start handover.
- Slide 8 (CTA): Read the full guide at `frankx.ai/guides/forward-deployed-ai-engineering`.

### Carousel 2: "How Small AI-Native Teams Scale Without Ops Bloat"
- Slide 1 (Cover): 4 operating planes for a lean, category-scale AI company.
- Slide 2 (Plane 1): Open-source utilities + GEO-ready guides earning search & AI citations.
- Slide 3 (Plane 2): Margin protection — BYOK local tools + spend-capped edge tenants.
- Slide 4 (Plane 3): Maker != Checker verification bound to exact git commits.
- Slide 5 (Plane 4): Human-gated spend, pricing, and Merchant-of-Record rails.
- Slide 6 (Atomization): Turning 1 flagship guide into 25 text, SVG, video, and audio assets.
- Slide 7 (90-Day Map): Unblock doors → ship role hubs → industrialize benchmarks.
- Slide 8 (CTA): Explore `frankx.ai/for/ai-native-founders`.

---

## 3. Video & Motion Scripts (Remotion + Screen Capture)

### Short 1 (55s) — "Why Your Agent Rewrites Your Homepage 23 Times"
- **0:00–0:08 (Hook + Terminal Visual):** "We measured 1,466 agent pull requests. Only 18 had a review decision. Result? One homepage got rewritten 23 times."
- **0:08–0:25 (Remotion Diagram):** Animate `Author Harness -> Exact Commit SHA -> Independent Verifier Harness -> Merge`.
- **0:25–0:45 (Proof):** Show `pr-gate.mjs verify` blocking a stale commit SHA and passing when a second harness signs off.
- **0:45–0:55 (CTA):** "Read the 5-day forward deployed field guide on frankx.ai."

### Walkthrough 1 (10 min YouTube) — "Forward Deployed AI Engineering End-to-End"
- **0:00–1:30:** The four production failure modes on customer sites.
- **1:30–4:30:** Live walkthrough of Day 1 spec + Day 2 golden CLI eval fixture.
- **4:30–7:00:** Inspecting `@frankxai/mcp-doctor` and progressive disclosure in `claude-skills-library`.
- **7:00–9:15:** Cloudflare Workers for Platforms isolation + spend ceiling walkthrough.
- **9:15–10:00:** Link to `/guides/forward-deployed-ai-engineering` and `/for/forward-deployed-engineers`.

---

## 4. Canonical Syndication & Active Partner Hop Map

- **Dev.to / Hashnode Syndication Target:** Publish abridged engineering breakdown of Guide 1 with explicit `canonical_url: https://www.frankx.ai/guides/forward-deployed-ai-engineering`.
- **Active Disclosed `/go/*` Partner Hops (from `data/affiliate/programs.json`):**
  - Voice & audio narration workflows → `/go/elevenlabs` (disclose PartnerStack 22% 12-mo referral terms beside link)
  - Motion & cinema video workflows → `/go/higgsfield` (disclose FirstPromoter referral link beside link)
  - Spoken technical brief dictation → `/go/wispr` (disclose Wispr referral link beside link)
  - Structured web extraction & MCP data feeds → `/go/apify` (disclose FirstPromoter referral link beside link)
