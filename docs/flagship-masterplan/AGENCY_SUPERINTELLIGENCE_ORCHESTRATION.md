# Top-Agency Superintelligence Orchestration — FrankX Living Studio

> How a €250K design agency + superintelligence swarm operates `frankx.ai` without drowning Frank in tool sprawl or generic AI slop.

---

## 1. Visual & Image Generation Orchestration

### Golden Rules
1. **No Text in Pixels:** Never ask an image model to render infographic typography, labels, or numbers. Generate tactile 3D/photographic scenes and spot characters only; render 100% of text, metrics, and arrows in crisp DOM/SVG code.
2. **Engine Priority (`TRUTH.md` & Media Mandate):**
   - **Primary:** NanoBanana (`nb-image` / `nb-generate.mjs`) and native Antigravity image tooling with locked character/material reference sheets (`Mini-Frank-Canonical-Likeness.png`, `Mini-Frank-Core-Cast.png`).
   - **Gated:** Higgsfield MCP / skills strictly behind a human-approved `/hf-plan` and credit cap.
3. **Single Media Fabric (`starlight-dam`):**
   - Every approved asset is hashed (`SHA-256` dedupe), stored in Cloudflare R2, indexed in D1 + Vectorize semantic search, and served via `<AtelierFigure>` edge transforms (`/t/:spec/:name`).
   - Stop committing multi-megabyte raw PNGs into `public/images/`.

### Automated Visual Gate Checklist
- Likeness match (charcoal tailored suit, tousled chestnut hair, calm posture for Mini-Frank).
- Tactile PBR fidelity (speckled matte ceramic, hammered copper, burnished brass, vermilion shell).
- Spectrum discipline: Tech surfaces use Emerald (`#10b981`) + Cyan (`#43bfe3`) on Void (`#0a0a0b`); Soul surfaces use Gold/Amber (`#f59e0b` / `#fbbf24`) on Void (`#0a0a0b`) — never mix spectra on the same page band.

---

## 2. Design Engineering Orchestration

Built natively on your existing production substrate (`app/globals.css`, `lib/liquid/liquid.css`, `components/orbital-glass/`):

1. **Liquid Glass Meniscus Physics:** `backdrop-filter: blur(18px) saturate(135%)` + `160deg` gradient border hairline (`mask-composite: exclude`) + inset highlight (`inset 0 1px 0 rgba(255,255,255,0.14)`). No drop shadows on glass; no ancestor `opacity` or `filter` rules that break backdrop sampling.
2. **Orbital Glass Geometry:** Real imagery backdrop -> radial veil -> elliptical orbit (`160x90`) -> depth-scaled satellite chips (manipulate `transform`, `z-index`, and `--og-a` surface alpha only—never `transition: all`) -> central Focal Lens -> WCAG Pause/Resume control.
3. **GSAP + ScrollTrigger Choreography:** Directional arrivals for Mind Palace rooms (`MindPalaceAtlas.tsx`), strictly guarded by `prefers-reduced-motion` and progressive enhancement (content never stays invisible at `opacity: 0` if scripts fail).
4. **Guided High-Conversion UX:** Rich multi-brand hubs overwhelm first-time visitors unless the hero includes a **Guided Intent Compass** routing Billionaires/Founders, Luxury Hotels, Universities/Keynotes, and AI Startups/Creators into tailored proof and 1 clear action.

---

## 3. R&D, Bookwriting & Newsletter Superintelligence Loops

### Loop A — R&D Observatory Loop (`/research`)
- **Weekly Scout Agent:** Scans primary papers, frontier model releases, pricing changes, and open-source repos.
- **Verification Gate (`claims:audit:strict`):** Rejects unverified benchmarks or secondary blog hearsay.
- **Outputs:** Updates `Model Arena`, `Economy Atlas`, and University/Startup Workshop modules automatically via PRs.

### Loop B — Bookwriting & Monograph Loop (`/books`)
- **Human Seed (10–15 min):** Frank records an unfiltered voice note on one chapter thesis, lived moment, or architectural insight.
- **Outline & Canon Architect:** Aligns chapter arc with the 6 published books + `CREATOR.md` Order of Truth.
- **Humanized Draft + Voice Critic:** Runs `ai-slop:audit:strict` + Name-Swap + Concrete-Anchor tests.
- **Shipping Outputs:** Updates `/books/[bookSlug]` web reader, regenerates print-ready PDF (`npm run pdf:build`), and queues 1 excerpt into *Creation Chronicles*.

### Loop C — Newsletter, Audio & Affiliate Growth Loop
- **1 Weekly Human Thought -> 5 Coordinated Artifacts:**
  1. **Crown Essay (`/journal/[slug]`):** Mini-Me or Editorial visual + live DOM/SVG hybrid diagram.
  2. **Audio Briefing:** ElevenLabs narration wired to `/api/voice/audio-briefing`.
  3. **Weekly Letter (`npm run newsletter:stage` -> Resend + React Email):** Free tier for broad magnetism + **Pro (€29/mo)** tearing down full code, architecture, and private studio voice memos.
  4. **Affiliate Instruments (`/stack` + `/go/*`):** Transparent tool comparisons naming the best non-affiliate option first, verified by `npm run test:affiliate-links`.
  5. **AEO & Discovery:** `/api/md` markdown endpoints + `npm run search:indexnow` so frontier LLMs cite FrankX accurately.

---

## 4. Multi-Agent Swarm Cadence & Quality Gates

- **Maker != Independent Checker:** One harness writes on `agent/<harness>/<scope>` (isolated worktree); a second harness/context runs `npm run merge:gate` + `pr-gate.mjs` at the exact head SHA before merge.
- **Human Gates (`FRANK_PATHS`):** Pricing, Stripe/Polar webhooks, auth, DNS/subdomains (`family.`, `hub.`), spend caps, and external email sends wait for explicit Frank approval.
- **Frank's 5-Hour Sacred Human Core:**
  - **90 min:** Record 1 honest voice note / essay or book chapter seed.
  - **90 min:** Compose, curate, and play music (violin / Suno / Five Sanctuaries).
  - **60 min:** Taste review & green-light staged PRs, visuals, and newsletter.
  - **60 min:** High-trust human rooms (billionaires, hotels, universities, keynotes, top friends).
