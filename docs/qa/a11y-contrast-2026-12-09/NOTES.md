# Accessibility contrast pass, 2026-12-09

Branch: `agent/claude/a11y-contrast` (base `origin/main` at the time of branching).
Trigger: design-intelligence worker browser measurement of https://frankx.ai/ on 2026-12-09
(Apify run 8vxuYhORHRRWxp60G): 22 text-contrast failures (WCAG 1.4.3), 2 controls under
24x24 px on mobile (2.5.8), 2 interactive elements without an accessible name (4.1.2).

Homepage change class: copy polish (per `docs/strategy/HOMEPAGE-PRESERVATION-CONTRACT.md`).
No section, route, copy, hierarchy or claim changed. Only text colour opacity, small font sizes
and hit-area heights changed inside existing sections. The homepage contract test was not touched.

## Findings and root cause

There is no shared muted-text token behind these failures. The failing greys are Tailwind
opacity utilities written inline per component (`text-white/30`, `text-white/35`,
`text-amber-400/50` and so on) on the dark page background. A token-level fix is not possible
without introducing a new token, so each use was fixed in place. Introducing a
`text-caption` style token for small mono captions is a reasonable follow-up, but that is a
design-system decision for `design.md`, not part of this pass.

| Report item | Source |
|---|---|
| 8 domain captions (`starlightintelligence.org`, `frankx.ai/acos`, ...) at 9px | `components/home/MindPalaceAtlas.tsx`, room card footer |
| `A1`, `A2`, ... coordinate labels at 10px | same file, room card header |
| Remaining "same muted-grey class" items | the rest of the 9 coordinates and the 11px role line (`text-white/45`, 4.53:1, fails on the hover background `#10161a`) |
| 4 section eyebrows axe flagged locally | `components/home/HomePageElite.tsx` (Music, Library, Design Lab, Lab sections) |
| 2 unnamed controls | the hidden spam-trap `website` input in `components/email-signup.tsx`, rendered twice on the homepage (hero signup and footer signup) |
| 2 small targets on mobile | footer `X` social link (8x16 px) and footer legal/RSS links in wrapped rows (16 px tall, rows 4 px apart); also the track seek slider (16 px tall) |

Note: local axe-core 4.14 did not flag the Mind Palace captions because the cards sit over
gradient layers (axe returns "incomplete" there). Ratios below are computed directly against the
card background `#0b0f12`, which matches the Apify measurement (#55575a on #0b0f12 = 2.65:1).

## Ratios, before and after

Computed with the WCAG 2.x relative-luminance formula (script in the session scratchpad,
reproduced in the method note at the end).

| Element | Before | After |
|---|---|---|
| Mind Palace domain caption | `text-white/30`, 9px: #545759 on #0b0f12 = **2.64:1** | `text-white/55`, 11px: #919394 = **6.24:1** |
| Mind Palace coordinate (`A1`...) | `text-white/35`, 10px: #606365 = **3.18:1** | `text-white/55`, 11px = **6.24:1** |
| Mind Palace role line | `text-white/45`, 11px: #797b7d = 4.53:1 (fails on hover bg) | `text-white/55`, 11px = **6.24:1** |
| Music eyebrow | `text-amber-400/50` on #0a0a0b = **3.62:1** | `text-amber-400/80` = **7.77:1** |
| Library eyebrow | `text-emerald-400/60` = **4.23:1** | `text-emerald-400/80` = **6.81:1** |
| Design Lab eyebrow | `text-cyan-400/50` = **3.40:1** | `text-cyan-400/80` = **7.21:1** |
| Lab eyebrow | `text-blue-400/60` = **3.40:1** | `text-blue-400/80` = **5.27:1** |

`white/55` was chosen over `white/50` (5.34:1) so the captions keep at least 4.5:1 on the lighter
hover background and inside the `opacity-50` quiet state margin as far as possible. The cards still
read as restrained grey on near-black.

## Font size decision

Informational 9-10px text raised to 11px: Mind Palace domains and coordinates, and the track
player time readout (`components/home/FeaturedTrackPlayer.tsx`, 10px to 11px). 11px is the
smallest size already used for informational text in the same card (the role line), so this
matches the existing scale rather than adding a new one. `design.md` does not forbid it.
The 10px "Drag to browse" hint on the blog carousel was left as is (7.24:1, instructional, not
data).

## Targets and names

- Footer (`components/Footer.tsx`): social links, legal links, RSS and Back to top now
  `inline-flex min-h-6 min-w-6` (24x24 minimum). Visual text is unchanged.
- Track seek slider: hit area 16px to 24px tall; the visible 4px track is unchanged.
- Blog carousel dots (`components/blog/PremiumVisualCarousel.tsx`): each dot was a 4px tall
  button. The button is now a 24px hit area with the same visual bar inside it. Also replaced
  `transition-all` with `transition-[width,background-color]` plus `motion-reduce:transition-none`
  on that line (flagged by `.claude/ci/web-guidelines-lint.mjs`).
- Honeypot input: added `aria-label="Leave this field empty"`. It stays `aria-hidden`,
  `tabIndex={-1}` and off-screen, so spam protection is unchanged.

## Other high-traffic pages checked

axe-core 4.14 (`color-contrast`, `target-size`, `button-name`, `link-name`, `label` and related),
1440 and 390 width, reduced motion, local dev server:

| Page | Before | After |
|---|---|---|
| `/` | 4 contrast failures | 0 |
| `/blog` | 8 target-size failures (carousel dots) | 0 |
| `/ai-architecture` | 0 | 0 |
| `/library` | 65 contrast failures | 65 (not fixed, see below) |

## What remains

1. `/library` book covers (`components/library/BookCover.tsx` line 32): the author line and
   "Edition independent" on generated cover art use the cover palette at `opacity-80` and
   `opacity-70`, giving 3.4 to 4.0:1 at 4-12px. The cover is `role="img"` with a full
   `aria-label`, so the text is available to assistive tech, and it can be argued as part of the
   artwork. Fixing it changes the look of every cover, so it is left for a design decision.
2. Mind Palace quiet state: when one room is hovered or focused, the others drop to `opacity-50`,
   which halves caption contrast temporarily. Not changed here because it is an interaction
   design choice; worth reviewing.
3. Many standalone text links are 16-20px tall. They pass 2.5.8 through the spacing exception
   and axe does not flag them, so they were not changed.
4. Root cause: no shared caption token. A follow-up could add one to `design.md` and
   `tailwind.config.js` so new captions do not drift below 4.5:1.
5. Production remeasurement after deploy has not been done. Rerun the Apify check against the
   preview or the live site after merge.
6. Screenshots were captured from `next dev`; the Next dev indicator ("Issues" badge) and the
   sticky header appear in some captures. The `before-blog`, `before-ai-architecture` and
   `before-library` captures were taken after the footer edit, but they show only the first
   viewport, which the footer change does not affect.

## Files changed

- `components/home/MindPalaceAtlas.tsx`
- `components/home/HomePageElite.tsx`
- `components/home/FeaturedTrackPlayer.tsx`
- `components/Footer.tsx`
- `components/email-signup.tsx`
- `components/blog/PremiumVisualCarousel.tsx`
- `docs/qa/a11y-contrast-2026-12-09/` (this file and screenshots)

## Checks run

| Command | Result |
|---|---|
| `pnpm run type-check` | pass |
| `pnpm run lint` | 0 errors, 12 warnings (all from code this change did not touch) |
| `pnpm run ai-slop:audit:strict` | pass, 0 hits |
| `pnpm run build` | fails locally at prebuild `sync-ais` (needs a sibling `Agent-Intelligence-System` checkout); `CI=1 pnpm run build` passes, the same way CI runs it |
| `node --test scripts/tests/homepage-mind-palace-contract.test.mjs` | 4 pass, 0 fail |
| `node --test scripts/tests/homepage-*.test.mjs` plus email and blog-footer tests | 37 pass, 2 fail. Both failures (`homepage-hero-320-cta`, `homepage-honest-proof-copy`) also fail on unmodified `origin/main`, so they are not caused by this change |
| `node .claude/ci/web-guidelines-lint.mjs` on the 6 changed files | 0 errors |
| axe-core browser audit, 4 pages x 2 widths | see table above |

`pnpm run merge:gate` was not run.

## Method note

Contrast: relative luminance L = 0.2126 R + 0.7152 G + 0.0722 B on linearised sRGB channels,
ratio = (L1 + 0.05) / (L2 + 0.05). Alpha colours are composited over the measured background
first (`c = fg * a + bg * (1 - a)`, rounded to 8-bit).

## Release gate receipt (added after the first push)

- `web-design-guidelines` audit of the changed lines in the 6 files, against the live Vercel
  guidelines fetched 2026-12-09: 3 findings, 3 fixed, 0 waived.
  1. `PremiumVisualCarousel.tsx` dot: `transition-all`. Fixed: explicit properties plus `motion-reduce:transition-none`.
  2. `PremiumVisualCarousel.tsx` dot buttons had no visible focus style. Fixed: `focus-visible:ring-2`.
  3. `PremiumVisualCarousel.tsx` active dot had no state for assistive tech. Fixed: `aria-current`.
- `visual-proof` after the last UI edit: 375, 768 and 1440 in light and dark for `/` and `/blog`
  (12 shots, exit 0). Saved to the git-ignored `.visual-proof/after-home/` and `.visual-proof/after-blog/`.
  The site uses a dark theme only, so the light and dark captures look the same.
  The bundled `capture.mjs` cannot find Playwright from the project. It ran from a copy that
  points at the Playwright installed globally in this environment. The committed before/after
  captures in this folder use 390 and 1440. No 375/768 before set was captured.
