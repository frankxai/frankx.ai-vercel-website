# /about single H1 (loading state and hero)

Scope: `app/about/loading.tsx` and `app/about/about.module.css`. PR #1469 (one `h1` per page on `/about`).

## Design lock

- The `/about` page keeps its single hero `h1` ("Frank Riemer."). The route's `loading.tsx` rendered a second `h1` with the same text, so a streaming navigation briefly showed two. The loading fallback now renders the same words in a `p.heroTitle`.
- Nothing about the look changes. `.heroTitle` shares every declaration of `.heroCopy h1`: the display font, weight 700, clamp() sizes at the base, 1024 and 680 px breakpoints, line height, letter spacing, margins and the accent colour on the trailing full stop.
- Locked: copy, layout, type scale, colour, spacing, the founder portrait and the `role="status"` line "Loading Frank's profile...". No new asset, colour, animation or breakpoint.
- Revision of the design constitution this change follows: e25fab4c5a0dac2ea8c7b91e9397972f5af4b454.

## Evidence

Captured on grok-box (headless Chromium via Puppeteer, reduced motion, viewports 1440x1000, 768x1024 and 390x844) from `CI=1 pnpm run build` plus `next start` for the loaded page, and from `next dev` for the loading state.

| State | 1440 | 768 | 390 |
|---|---|---|---|
| Loaded page, hero `h1` | screens/about-loaded-1440.png | screens/about-loaded-768.png | screens/about-loaded-390.png |
| Loading state, before (previous markup, an `h1`) | screens/about-loading-before-1440.png | screens/about-loading-before-768.png | screens/about-loading-before-390.png |
| Loading state, after (this PR, a `p`) | screens/about-loading-after-1440.png | screens/about-loading-after-768.png | screens/about-loading-after-390.png |

- **Loading state, before vs after:** the PNGs are byte-identical at all three widths (92,235 B at 390, 107,399 B at 768, 231,643 B at 1440). The computed style of the title is identical too, apart from the tag: 87.84 px / 700 / 90.4752 px line height / -6.32448 px letter spacing at 1440, 50.688 px at 768 and 43.29 px at 390, same margins and same box (x, y, width, height).
- **Loaded page:** one `h1` (`main h1`), computed style equal to the loading title at each width (font size, weight, line height, letter spacing, colour, margins).
- Loading-state capture method: a streaming navigation did not hold the loading boundary open on the production build, so the fallback was rendered through two temporary routes (the old and the new `loading.tsx` source, imported with the real `about.module.css` and `FounderPortrait`) under `next dev`. Those routes were deleted and are not part of this PR. The "before" capture uses the previous markup with this PR's stylesheet, which only adds selectors, so the `h1` rules are unchanged.
- Automated: `scripts/tests/about-single-h1.test.mjs` checks the markup (single `h1`, loading fallback has none).
