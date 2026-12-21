# Live expansively: brand story, homepage directions and hub upgrades

**Status:** proposal for Frank's review, 2026-12-06. Not live copy. No homepage or route code changes in this PR.
**Change class:** strategy document only. Homepage work it proposes is classified per `docs/strategy/HOMEPAGE-PRESERVATION-CONTRACT.md` below and needs Frank's selection before any implementation.
**Voice sources read:** `starlight-design-intelligence` @ `ac13c28`: `brand-packs/frankx/POINT_OF_VIEW.md`, `BRAND.md`, `COPY.md`, `NARRATIVE.md`, `FOUNDER-PORTFOLIO-NARRATIVE-2026-11.md`; this repo's `CREATOR.md` (pin `851a11b`).
**Mechanical check:** `node scripts/check-frankx-voice.mjs` on the revised manifesto → no errors, no warnings. On the original draft → one contrast-formula warning (line 4).

---

## 1. The decision

"Live expansively" becomes the belief layer that explains why one person makes AI architecture, music, books, worlds and businesses at the same time. Today the homepage shows that breadth but never states the reason for it, so a visitor reads range as scatter.

The rule that makes it safe for FrankX: **every belief on the site is a door to a receipt.** A belief line never ships alone. It sits next to the hub, artifact or build that tests it. The manifesto is navigation with a point of view. That keeps it inside COPY.md's concrete-anchor test and POINT_OF_VIEW's "hope with receipts" register.

## 2. The manifesto, revised

Two edits from the original carry the weight:

- The original has two "X, not Y" constructions ("more freedom, not simply more things to do"; "not an escape from reality, but one of the forces"). COPY.md forbids the formula. Both are rewritten as a positive claim plus a concrete anchor.
- Abstract nouns ("possibilities", "meaningful contribution", "humane") are replaced with things a reader can picture: hours, doors, a picture held long enough to build. Stance 1 from POINT_OF_VIEW enters as the one testable line, in first person, because it is Frank's claim to prove.

> **Live expansively.**
>
> We believe intelligence should widen what one person can attempt in a single life.
>
> Technology earns its place when it gives you back hours. A tool that adds a dashboard and takes your evening has failed.
>
> Wealth is worth building when it buys time, opens doors for other people and pays for beautiful things.
>
> Imagination is one of the ways reality changes. Every song, product and city started as a picture someone held long enough to build.
>
> One person can now build what used to take a team. I test that in public and publish the receipts.
>
> A business can carry you to independence.
>
> Learning can stay an adventure for a whole life.
>
> The future can be more beautiful, more intelligent and kinder than today. That depends on what we build now.
>
> So we build better systems.
> We create original worlds.
> We expand what we can do.
> We own what we make.
> We share what we find.
>
> And we try to live lives worth living.
>
> Frank
> **Intelligence. Imagination. Freedom.**

Open for Frank: the sign-off. "FrankX." reads as a company speaking; "Frank" reads as a person. The site's Person schema and homepage hero both speak as Frank, so the draft signs as Frank.

## 3. Narrative spine: three words, five verbs, one route each

The tagline is the information architecture. Each word owns a reader job and existing routes. Each closing verb becomes a homepage door with one receipt.

| Pillar | Reader job | Existing routes (proof lives here) |
|---|---|---|
| Intelligence | Build systems that hold up in real use | `/ai-architecture`, `/acos`, `/starlight-intelligence-system`, `/blog` architecture posts |
| Imagination | Hear, read and enter original work | `/music`, `/music-lab`, `/books`, `/design-lab`, Arcanea (linked out, no mythology in FrankX copy) |
| Freedom | Turn capability into owned time and income, then protect the attention it buys | `/start`, `/founder-stack`, `/foundry`, `/founders-circle`, `/human-layer` |

| Verb | Door label (human choice) | Receipt it must show | Route |
|---|---|---|---|
| Build better systems | Inspect the build | One dated reference design with its constraints | `/ai-architecture` |
| Create original worlds | Listen to the release | Current featured track (already reviewed via `data/homepage-featured-release.ts`) | `#featured-track`, `/music` |
| Expand what we can do | Start a learning path | One path with prerequisites and an exercise | `/learn`, `/library` |
| Own what we make | Clone the system | ACOS repository, licence, last release | `/acos` |
| Share what we find | Read the latest note | Newest article from `getAllBlogPosts()` | `/blog`, newsletter |

"Freedom" carries the most risk of hustle copy. Its receipts are scoped offers with prices and boundaries, never income figures (POINT_OF_VIEW stance 5, FOUNDER-PORTFOLIO "no income theater").

## 4. Homepage: three directions

Current state (verified in `components/home/HomePageElite.tsx`, 1,655 lines, 16 numbered sections): rotating hero "Build a world you can hear." with the featured track, authority bar, founder story, AI stack, route atlas, route selector, products, AI Architecture and Music Lab showcases, Creative Worlds, Design Lab, books, library, articles, learning hub, FRANK-Ω, email, FAQ, final CTA.

Baseline desktop and mobile captures are still required before any of these move to implementation. They were not taken in this session.

### Direction A: belief strip under the hero (recommended)

- **What changes:** one new section after the hero. Headline "Live expansively." Two-line belief ("Intelligence should widen what one person can attempt in a single life. Here is where I test that.") and five verb doors from section 3, each with its receipt.
- **What stays:** the hero, the featured track, every existing section, order and route.
- **Class:** additive enhancement (class 2). No job removed or demoted. Adds roughly one viewport of height.
- **Why it wins:** it answers "why is this person doing all of this" at the moment the visitor first sees the range, without touching the music-first hook that PR #1433 just shipped.
- **Risk:** the strip duplicates the route selector (section 4d). Mitigation: Direction A's follow-up merges 4c/4d into the strip in a separate section-level PR.

### Direction B: manifesto hero

- **What changes:** H1 becomes "Live expansively." Subline "Intelligence. Imagination. Freedom." Rotating headline is retired. Featured track stays in the right column.
- **Class:** structural replacement (class 4). Needs a contract-only PR first.
- **Why it might be right:** strongest brand signal and memorable phrase in the first viewport.
- **Why it is not recommended now:** the hero was rewritten one PR ago around music and imagined worlds. A slogan H1 fails COPY.md's "Order of Truth": the first 120 words would state a belief before showing anything Frank made. It also removes the hero's concrete hook ("That violin has a whole dance floor to itself").

### Direction C: manifesto as the closing chapter

- **What changes:** the final CTA (section 16) becomes the full manifesto, ending in the newsletter sign-up. The current FinalCTA line "Sovereignty is not purchased; it is architected." (`HomePageElite.tsx:1496`) goes, which is also a COPY.md contrast-formula violation.
- **Class:** section-level change (class 3).
- **Why it might be right:** zero risk to the first viewport; the visitor who scrolled 15 sections has earned the long-form belief.
- **Why it is second:** most visitors never reach section 16, so the reason for the breadth stays hidden from the people who need it.

**Recommended sequence:** A now, C as its own follow-up PR. B only if Frank wants the slogan as the H1, through the class-4 process.

### Preservation matrix for Direction A

| Value dimension | Current evidence | Proposed treatment | Better, preserved, or removed? | Review evidence needed |
|---|---|---|---|---|
| Identity and voice | Hero: "I make music with friends, write books and dream up worlds" | Adds the reason behind the breadth | Better | Copy review against COPY.md, voice script pass |
| AI architecture authority | Section 6 showcase + `/ai-architecture` | Door 1 adds one dated reference design | Preserved, one extra entry point | Route check |
| Music and creative proof | Featured track in hero, section 7, 8 | Door 2 points to the same reviewed release | Preserved | No autoplay check |
| Products and tools | Section 5, six cards | Untouched in A | Preserved | n/a |
| Books, library, articles | Sections 10, 10b, 11 | Door 5 uses the latest article | Preserved | n/a |
| Founder pathways | Route selector 4d, `/start` | Untouched; merge proposed separately | Preserved | n/a |
| Human Layer boundaries | Not on homepage beyond links | Not introduced | Preserved | Lens labels unchanged |
| Conversion and newsletter | Sections 14, 16 | Untouched | Preserved | n/a |
| Accessibility and motion | Rotating H1 with pause control | Strip is static; reveal respects `useReducedMotion` | Preserved | Keyboard, focus-visible, reduced motion at 375/768/1440 |
| SEO, metadata, structured data | `app/page.tsx` metadata + JSON-LD | No change in A | Preserved | Metadata diff empty |

## 5. Copy defects found on the homepage (class 1 copy polish candidates)

These fail the pinned COPY.md tests today and can ship as one isolated copy-polish PR, independent of the direction choice. Display copy only; no URL changes.

| Location | Current | Problem | Proposed |
|---|---|---|---|
| `HomePageElite.tsx:544` | "Sovereign Business Kits" | "sovereign" is on the builder-taxonomy list | "Business starter kits" |
| `HomePageElite.tsx:551` | "The 8 Sovereign Mental Models … operating in Godmode." | Taxonomy word, guru register, fails deletion test | "Eight mental models for clearer decisions, with the routines that keep them in use." |
| `HomePageElite.tsx:574` | "Sovereign Creator Blueprint" | Taxonomy word | "Owned creator blueprint" |
| `HomePageElite.tsx:1496` | "Sovereignty is not purchased; it is architected." | Contrast formula and taxonomy word | "Own what you make. Here is how I build mine." |
| `app/page.tsx` keywords | 'sovereign systems', 'freer world', 'peak performance' | Keywords describe a different site than the description | Replace with 'Frank Riemer music', 'AI architecture guides', 'original worlds', 'creator systems' |

`/mental-models` page title "The 8 Sovereign Mental Models & Peak OS" has the same issue; it belongs in the hub PR below, not the homepage PR.

## 6. Hub upgrades

### One header contract for every hub

Every hub opens with the same three beats, in this order, inside the first viewport:

1. **Belief line**, drawn from the manifesto, one sentence. (Intelligence hubs: "Systems should give you back hours." Imagination hubs: "Every world starts as a picture someone held long enough to build." Freedom hubs: "A business can carry you to independence.")
2. **One receipt**: a dated artifact with what it is and what it does not yet show.
3. **One next move** as a human choice: inspect, listen, try, compare, meet.

Implementation shape: a single `HubHeader` component with props `{ pillar, belief, receipt: { label, href, date, limit }, next: { label, href } }`, adopted hub by hub. Build it under `components/hubs/`, not `components/home/`, so hub PRs never touch the protected homepage surface.

### Priority hubs

| Hub | Current state (verified) | Upgrade |
|---|---|---|
| `/ecosystem` | Title "The Complete System Map"; it is the hero's second CTA ("Meet the projects") | Rewrite as the portfolio table from FOUNDER-PORTFOLIO-NARRATIVE: who each project serves, what exists, where to inspect it. Group rows under the three pillars. Drop "complete". |
| `/ai-architecture` | Title already action-led ("Explore the Systems, Inspect the Code, Start a Build") | Add the header contract; make the receipt the newest dated reference design. |
| `/mental-models` | "8 Sovereign Mental Models & Peak OS" | Rename display title and meta; keep URL. Each model gets one worked decision as its anchor. |
| `/music` and `/music-lab` | Instruments and archive, functional descriptions | Belief line from Imagination; receipt is the featured release with credits and rights state. |
| `/learn` | Generic "curated learning paths" description | Reframe as "Expand what you can do": three paths, each with prerequisites, one exercise, time estimate. |
| `/start` | "Find Your Founder Constraint" | Keep. Add the Freedom belief line above the constraint selector so the diagnostic has a reason. |
| `/about` | Title "Founder Atelier" | Add the full manifesto as an anchored section `#beliefs`; this becomes its canonical home (no new route needed). |

### Where the full manifesto lives

`/about#beliefs`, linked from the homepage strip ("Read what I believe"). Reusing a route with traffic avoids a new high-value page and its full release kernel. `/vision` exists (`app/vision/page.tsx` renders `VisionContent`); check its traffic and content before deciding whether it should link to or absorb the manifesto. Do not rename or delete it.

## 7. Delivery plan

Each line is a separate draft PR, in this order:

1. **This PR.** Strategy document only.
2. **Homepage copy polish** (class 1): the five rows in section 5. Isolated; language checks plus affected-viewport screenshots.
3. **`/about#beliefs`** with the manifesto, after Frank approves the final wording and sign-off.
4. **`HubHeader` component + `/ecosystem` rewrite.** Then one hub per PR.
5. **Homepage Direction A**, after Frank selects it and baseline captures plus the preservation matrix above are attached.
6. **Direction C** follow-up, optional.

## 8. What Frank decides

- Approve or edit the manifesto wording and the sign-off (Frank or FrankX).
- Select Direction A, B or C.
- Confirm `/about#beliefs` as the manifesto's home, or name another existing route.
