# Mini-Me Crew Visual Design System & Prompt Pipeline

> Canonical specification for placing, generating, gating, and serving Mini-Frank, the Core Bot Crew, and Cinema visuals across `frankx.ai` and `starlight-dam`.

---

## 1. Visual Separation Contract (No Collisions)

Never mix stylized 3D characters, real photography, and bionic/android music cinema inside the same hero frame:

| Layer | Canonical Assets | Allowed Surfaces | Forbidden Surfaces |
| :--- | :--- | :--- | :--- |
| **1. Real Frank Photography** | `assets/frank-stage-portrait.jpg` + planned 3-shot studio portrait session | Homepage Hero, `/about`, `/speaking`, `/private`, Press & Media Kit | Cartoons or glowing AI templates on front-door heroes |
| **2. Nocturnal Android & Music Cinema** | `assets/midnight-playback-cinema.png` | `/music`, Five Sanctuaries rooms, book covers, poetic futurist dispatches | Mixing with chibi/Pixar mascots |
| **3. Mini-Frank & Core Crew** | `assets/mini-frank-likeness.png`, `assets/mini-frank-core-cast.png`, `assets/mini-frank-studio-story.png`, `assets/mini-frank-creation-concept.png`, `assets/mini-frank-book-bridge.png` | Blog feature headers (matched by pillar), Hybrid Code+3D Infographics, `/ask` AI Coach (`FRANK-Ω`), Slack Bot avatar, Member Hub, Onboarding | Homepage Hero, `/private` VIP application |
| **4. Companion Niche Cast** | `assets/companion-niche-cast.png` | Learning tracks, skill packs, assessment results, open-source tool cards | Main editorial essays |

---

## 2. Canonical Character Roster & PBR Materials

### Core Material & Color Tokens
- **Studio Obsidian:** `#07070A` (background cinema)
- **Tailored Charcoal Wool:** `#141417` (Mini-Frank suit & shirt)
- **Archival Ivory Paper:** `#F7F4EE` (Daylight reading surfaces & book pages)
- **Burnished Brass:** `#C8A26A` (wireframe instruments, desk lamps, accents)
- **Hammered Copper:** `#B8653A` (Research & Architect Bot patina)
- **Speckled Ceramic:** `#EAE5DC` (Visual & Camera Bot matte glaze)
- **Amsterdam Dusk:** `#162238` (canal-view evening backdrop)
- **Claw Vermilion:** `#D94E3B` (OpenClaw / Automation Lobster shell)

### Character Domain Assignments
1. **Mini-Frank (`mini-frank-likeness.png`)** — Matte-charcoal tailored suit, open collar, dark boots, tousled chestnut-brown hair, optional dark tinted sunglasses. Role: Protagonist & AI Coach (`FRANK-Ω`).
2. **Ceramic Leica Bot (`mini-frank-core-cast.png`, top row)** — Speckled ivory matte ceramic body, black optic lenses, holds vintage camera or architectural drawing frame. Role: Visual Intelligence, Design Systems, Media Capture.
3. **Hammered Copper Bot (`mini-frank-core-cast.png`, middle row)** — Warm hammered copper shell, round brass-rimmed glasses, olive leather backpack, holds hardcover notebooks or miniature buildings. Role: Books, Research, Systems Architecture.
4. **Crimson Lobster (`mini-frank-core-cast.png`, bottom row)** — Glossy vermilion shell, holds golden polyhedron / wireframe connectors. Role: Automation, OpenClaw, Multi-Agent Swarms.

---

## 3. Blog Feature Header Routing Matrix

| Blog / Essay Pillar | Visual Anchor | Required Composition |
| :--- | :--- | :--- |
| **Books, Synthesis & Philosophy** | `mini-frank-book-bridge.png` | Crew building timber bridge across monumental linen-bound volumes. |
| **AI Systems, Kernel & CoE** | `mini-frank-creation-concept.png` | Mini-Frank assembling brass geometric wireframes at the twilight Amsterdam desk. |
| **Visual Design & Media Pipelines** | Ceramic Leica Bot + blueprint desk | Clean ivory/obsidian negative space on left/right third for DOM titles. |
| **Automation, Swarms & Workflows** | Crimson Lobster + Copper Bot | Hardware/mechanical rig or cable routing across the studio bench. |
| **Client Collaboration & Advisory Notes** | `mini-frank-studio-story.png` (panel 4) | Handing a bound illustrated Amsterdam monograph to a creative partner. |
| **Music, Sanctuaries & Future State** | `midnight-playback-cinema.png` | Two cybernetic listeners in velvet/brass salon (zero Mini-Crew overlap). |

---

## 4. Hybrid Anti-Slop Infographic Standard

**Never allow an image model to render text, labels, charts, or numbers.**

1. Generate **spot art only** (e.g., Ceramic Bot holding camera, Copper Bot inspecting a brass node, Lobster carrying a data packet) against clean `#F7F4EE` (Daylight) or `#07070A` (Nocturnal) backgrounds.
2. Render **100% of labels, arrows, tabular numbers, and badges in HTML/CSS/SVG** inside React components (`Cormorant Garamond` + `Plus Jakarta Sans` + `JetBrains Mono`).
3. Every diagram remains crisp at 4K, keyboard-accessible, searchable by Google/LLMs, and interactive on hover/click.

---

## 5. Copyable Prompt Templates (NanoBanana / Antigravity Native)

> **Policy Note:** Prioritize NanoBanana (`nb-image` / `nb-generate.mjs`) and native Antigravity image tools. Higgsfield may only be invoked behind an explicit approved `/hf-plan` and credit cap.

### Template A — Editorial Blog Header (16:9, Zero Text)
```text
Reference lock: Match exact facial likeness, tousled chestnut-brown hair, matte charcoal tailored suit, and tactile PBR studio materials (speckled ceramic, hammered copper, burnished brass, vermilion shell) from Mini-Frank-Canonical-Likeness.png and Mini-Frank-Core-Cast.png.
Scene: [INSERT SCENE METAPHOR — e.g., Mini-Frank and the Hammered Copper Bot sketching a brass architectural diagram on archival ivory paper beside a warm brass desk lamp in an Amsterdam canal-view studio at dusk].
Palette: Studio obsidian (#07070A), archival ivory (#F7F4EE), burnished brass (#C8A26A), twilight navy (#162238).
Framing: 16:9 widescreen, subject anchored on the right third, generous clean negative space on the left for editorial typography. Zero embedded text, zero letters, zero neon purple/cyan glow.
```

### Template B — Hybrid Infographic Spot Anchor (1:1 Clean Isolation)
```text
Reference lock: Match exact proportions and PBR material spheres of [Ceramic Leica Bot / Hammered Copper Bot / Crimson Lobster] from Mini-Frank-Core-Cast.png.
Pose: [INSERT SINGLE ACTION — e.g., holding a small burnished-brass polyhedron calmly in both hands, three-quarter front view].
Background: Flat seamless archival ivory (#F7F4EE) [or deep matte obsidian #07070A] studio sweep with subtle soft contact shadow only. No scenery clutter, zero text, zero borders.
```

---

## 6. Proactive `starlight-dam` Storage & Delivery Pipeline

1. **Generate & Gate:** Produce variants via `nb-image` / Antigravity native; reject any off-model likeness, extra limbs, blurry artifacts, or unapproved neon glow.
2. **Ingest Once:** Upload approved masters to `starlight-dam` (Cloudflare R2 + D1 catalogue + Vectorize semantic index; SHA-256 deduplication prevents duplicate uploads).
3. **Serve Everywhere via `<AtelierFigure>`:** Request responsive AVIF/WebP transforms via `/t/:spec/:name` instead of committing multi-megabyte raw PNGs into `public/images/`.
