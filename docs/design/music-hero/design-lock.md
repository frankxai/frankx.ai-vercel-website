# /music hero: play first

Change class: section-level change on `/music` (not the homepage; `app/page.tsx` and `components/home/**` are untouched). URL, route and every section below the hero are unchanged.

## Problem, from the production capture (8 December 2026)

Captured at www.frankx.ai/music, 375 / 768 / 1440 ([before](screens/before-1440.png)).

| Class | Finding |
|---|---|
| Function | Nothing in the hero played on the page. The only control was "Listen on Suno": the hero track (`topTracks[0]`) has no verified owned stream, so the site player could not take it. A music page asked visitors to leave before they heard a note. |
| Editorial | "Architecting" twice in the first two lines. "This page now runs as a visual operating system: narrative assets, swarm-owned media pipelines, and platform-ready sales paths" is internal production vocabulary on a public page (agentic-ops guardrail 8.5; FrankX COPY builder-taxonomy test). "Architecting the future of AI, creation, and digital worlds" fails the name-swap test. |
| Aesthetic | Gradient text on the H1 (`taste.md`: decorative gradient with no purpose). A 15%-opacity character image floating in the corner, carrying no meaning. An empty glass card with one button. |
| Interaction | Three stacked CTAs of near-equal weight (`taste.md`: two equal CTAs is indecision). Two of them, Brainstorm and InfoGenius, are tools, not music, and are repeated in the page's closing section anyway. |

## Directions compared

| Direction | What it is | Verdict |
|---|---|---|
| A · Record sleeve | Reuse the homepage `FeaturedTrackPlayer` with Star Show Us as a large hero card. | Rejected. Repeats the homepage's hero card one click away, and shows one genre on a page whose claim is range. |
| **B · Liner notes** | Typographic headline plus a four-row tracklist across the catalog's range. Every row plays on the page through the existing `MusicRuntime`. One quiet link to the full catalog. | **Chosen.** The first action is listening. Shows range in four plays. Reuses the site player and its verified owned streams. No new dependency, no new motion, no generated imagery. Closest to `taste.md`'s Ableton reference: tight and dark on music surfaces. |
| C · Listening room | Full-bleed sleeve art with a WebAudio-reactive canvas visualiser. | Rejected for now. A GPU surface has to earn its place (`gpu-surface`: one per route, restraint test first). Adds a canvas, an analyser node and a reduced-motion variant, for decoration that does not help a visitor choose a track. |

## What changed

- `components/music/MusicRangeList.tsx` (new): an ordered list of tracks. Each row is a labelled 44 px Play/Pause button wired to `useMusicRuntime()`. A row without a playable stream renders a Suno link, never a dead button. When a stream fails, the row says so in a polite live region and links to Suno.
- `data/music-hero-range.ts` (new): the four songs. Star Show Us comes from the reviewed homepage release (owned file). The other three have verified streams in `data/music-playback-sources.json`. Descriptors are shortened from each track's genre field. **Frank should listen and confirm or swap the three picks**; like the homepage release, this list must not be replaced automatically from the raw catalog.
- `app/music/page.tsx`: the `HeroSection` only. Solid H1 "Start with a song.", two short paragraphs, one link. Removed the gradient text, the decorative corner image, the empty card, the entrance slide animation and the Brainstorm and InfoGenius buttons (both still linked from the page's closing section). Two icon imports the change orphaned were removed.

## Copy, checked against `brand-packs/frankx/COPY.md`

- Order of truth: why the page exists (hear the music), what Frank made (songs with Suno, named genres), the next move (press play).
- Name-swap, builder-taxonomy and deletion tests: pass. No taxonomy words; every claim is checkable on the page.
- `pnpm run ai-slop:audit:strict`: 2,751 files, 0 hits.

## Evidence

Before (production): [375](screens/before-375.png) · [768](screens/before-768.png) · [1440](screens/before-1440.png).
After (dev server): [375](screens/after-375.png) · [768](screens/after-768.png) · [1440](screens/after-1440.png) · [keyboard focus](screens/after-1440-keyboard-focus.png) · [stream failure state](screens/after-1440-stream-blocked-state.png).

- Playback, Chromium, reduced motion on: Star Show Us played from `/audio/e7d0…mp3` (`currentTime` 2.9 s after 3 s, not paused).
- The three Blob-hosted rows could not be played in the build sandbox: its egress proxy refuses `*.public.blob.vercel-storage.com`. The failure state rendered as designed. **These rows need a playback check on the Vercel preview before merge.**
- Keyboard: Tab reaches each row button; the focus ring is visible. Enter starts playback.
- No horizontal scroll at 375, 768 or 1440. The site is dark only; there is no light theme to check.
- Gates: `type-check` pass, ESLint on changed files pass, strict language audit pass, production build (see PR).
- `web-design-guidelines` (live rules): applied live region and recovery link on failure, `text-balance` on the H1, `translate="no"` on titles. Waived, because the repo's copy contract outranks the generic rule: sentence case (not Title Case), first person, "four" spelled out in prose.
- `.claude/ci/web-guidelines-lint.mjs` on the whole page: 6 `transition: all` errors, all on pre-existing lines outside the hero. The old hero carried three more; they are gone.

## Not changed, and worth a follow-up

The sections below the hero still expose internal production language: "Swarm pods" with "outputs per week", "Visual Narrative System", InfoGenius posters titled "sub-agent swarm topology". That is a separate change with its own decision about what the page sells.

## Release

Revert restores the previous hero. No data migration.
