# /x hub upgrade visual QA evidence

Authoring agent: OpenCode harness, model `vercel/deepseek-v4.1-flash`, host
`Starlight`.
Date: 2026-12-27.
Scope: `frankx.ai/x` open-first library, hero, Inner Circle bookend, server-rendered
deep links, and per-drop Open Graph images.
Branch: `agent/opencode/x-hub-upgrade` on top of `origin/main` at `419f9c3fd`, code head `5704276dd`.

## Method

- Production build (`CI=1 pnpm run build`, Next.js 16.4.5) served locally with
  `next start` on `http://127.0.0.1:3117`.
- Headless Chrome shell (`chrome-headless-shell` 158.0.8127.88, Puppeteer
  `page.setViewport`), cache disabled for the run.
- Routes probed: hub `/x`, drop `/x/motion-design-agent-skills`, and deep link
  `/x?drop=motion-design-agent-skills`.
- Each route was captured at 1440, 768, 390 and 375 px wide; the deep link was
  captured at 1440 and 375 px.
- The probe recorded HTTP status, `h1` count, document `scrollWidth` versus
  viewport width, elements overflowing the viewport, library card count in
  `#x-library`, the deep link section (`[aria-label="Drop from your link"]`)
  bounding boxes at first paint and after settle, presence of the Inner Circle
  CTA, X follow link, console errors and failed requests.
- Raw HTML was fetched without JavaScript for three SSR checks: matched deep
  link, unmatched deep link, and the plain hub.
- OG and error routes were fetched directly.
- Full per-route output: `qa-report.json` in this directory.

## Results

10 of 10 route and viewport combinations passed with 0 failures.

Captures are stored as JPEG (quality 82) so each file stays under the Media Guard 1.00 MiB Git limit and the 10 files stay under the 5.00 MiB pull-request budget.

| Route | Viewport | Status | h1 | Scroll width | Overflowing elements | Library cards | Deep link card | Console errors | Capture |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hub | 1440 | 200 | 1 | 1440 | 0 | 12 | n/a | 0 | `x-hub-1440.jpg` |
| drop | 1440 | 200 | 1 | 1440 | 0 | 0 | n/a | 0 | `x-drop-1440.jpg` |
| deeplink | 1440 | 200 | 1 | 1440 | 0 | 12 | present | 0 | `x-deeplink-1440.jpg` |
| hub | 768 | 200 | 1 | 768 | 0 | 12 | n/a | 0 | `x-hub-768.jpg` |
| drop | 768 | 200 | 1 | 768 | 0 | 0 | n/a | 0 | `x-drop-768.jpg` |
| hub | 390 | 200 | 1 | 390 | 0 | 12 | n/a | 0 | `x-hub-390.jpg` |
| drop | 390 | 200 | 1 | 390 | 0 | 0 | n/a | 0 | `x-drop-390.jpg` |
| hub | 375 | 200 | 1 | 375 | 0 | 12 | n/a | 0 | `x-hub-375.jpg` |
| drop | 375 | 200 | 1 | 375 | 0 | 0 | n/a | 0 | `x-drop-375.jpg` |
| deeplink | 375 | 200 | 1 | 375 | 0 | 12 | present | 0 | `x-deeplink-375.jpg` |

The hub and deep link routes also carry the follow link and the Inner Circle CTA
on every viewport. Drop detail pages carry the Inner Circle CTA and no hub
follow strip, which is expected.

### Deep link position and stability

The matched deep link renders its own `h1` and drop card directly under the site
navbar, with the library below it. The hero is omitted on deep links.

| Viewport | `h1` top | Card top | Card title top (first paint) | Card title top (settled) | Card title in first viewport |
| --- | --- | --- | --- | --- | --- |
| 1440 x 900 | 205 | 269 | 336 | 336 | yes |
| 375 x 812 | 165 | 225 | 318 | 318 | yes |

First-paint and settled title positions are identical, so there is no layout
jump from client hydration.

### SSR checks (no JavaScript)

| Check | Path | Status | HTML bytes | Required strings found | Hero absent on deep link |
| --- | --- | --- | --- | --- | --- |
| `deeplink-match-ssr` | `/x?drop=motion-design-agent-skills` | 200 | 154798 | yes (`Here is your drop.`, `id="x-library"`, `Motion Design Agent Skills`) | yes |
| `deeplink-miss-ssr` | `/x?drop=not-a-real-drop` | 200 | 150700 | yes (`From your link`, `That drop link does not match anything yet.`, `id="x-library"`) | yes |
| `hub-ssr` | `/x` | 200 | 161219 | yes (hero headline, `id="x-library"`, `Motion Design Agent Skills`) | n/a |

`components/x/x-hub-skeleton.tsx` was removed as part of this change; the
library and deep link no longer depend on client rendering.

### Visual inspection

The 1440 and 375 px captures were inspected directly:

- Hub: two-tier hero with the "On the shelf" ledger reading 12 drops, open
  library of 12 drop cards, "On X" strip with follow button and paste-lookup
  disclosure, Inner Circle gradient CTA panel, site footer. No clipping or
  overlap in page content.
- Drop detail: title, source and copy actions, "What is inside", Install,
  Inspect or verify, Copy the prompt, How to use it, More drops, Inner Circle
  CTA, plus the guide link and cheat card from `main`.
- Deep link: "Here is your drop." heading with the matched card directly under
  the navbar, then the library and the rest of the hub.
- The only floating elements are the site-wide "Music by FrankX" player and the
  mobile Back-to-top pill, both present on every route and not part of this
  change.

## Open Graph images and error routes

| Path | Status | Content type | Bytes | PNG |
| --- | --- | --- | --- | --- |
| `/x/opengraph-image` | 200 | `image/png` | 80507 | yes |
| `/x/motion-design-agent-skills/opengraph-image` | 200 | `image/png` | 82932 | yes |
| `/x/not-a-real-drop` | 404 | `text/html; charset=utf-8` | 42125 | n/a |
| `/x/not-a-real-drop/opengraph-image` | 404 | `text/plain;charset=UTF-8` | 9 | n/a |

## Checks run on the final tree

| Command | Result |
| --- | --- |
| `pnpm exec tsc --noEmit` | exit 0 |
| `pnpm run lint` | exit 0, 12 pre-existing warnings, 0 errors, none in `x/` files |
| `pnpm run ai-slop:audit:strict` | exit 0, 2818 files scanned, 0 hits |
| `pnpm run test:unit` | 163 pass, 0 fail |
| `pnpm run test:navigation-completeness` | 185 pass, 0 fail |
| `node --experimental-strip-types --test scripts/tests/x-drops.test.mjs` | 5 pass, 0 fail |
| `CI=1 pnpm run build` | compile and static generation succeeded (1706/1706); postbuild steps passed, see build note |
| `npm run test:build-artifact-integrity` | 3 pass, 0 fail |
| Visual QA run against `next start` | 10 of 10 route and viewport checks, 0 failures |

### Build note

`CI=1 pnpm run build` compiled, wrote `BUILD_ID` `2C9L1fDuYv-SFY4yBlbDk`, and
generated 1706 of 1706 static pages, including the 12 `/x/[slug]` pages,
`/x/opengraph-image`, and `/x/[slug]/opengraph-image`. The chained postbuild
steps all reported PASS: `test:build-artifact-integrity` (3 pass),
`test:vault-metadata:rendered` (1 pass, 14.4 s), and
`test:wealth-privacy:rendered` (307, 404, 200 as expected). The log capture
ended at the final postbuild script, so the shell exit line was not recorded;
`test:build-artifact-integrity` was re-run afterward and returned 3 pass, 0 fail,
and `.next/server/app/x` contains all 12 drop pages and the OG routes. The
earlier 30 s timeout in `test:vault-metadata:rendered` did not recur.

The build regenerated tracked data files (`data/vault-manifest.json`,
`data/video-cross-refs.json`, `data/youtube-index.ts`). Those changes were
reverted and are not part of this change.

## Local-only noise filtered by the QA script

The QA script filters three classes of failure that occur only under local
`next start` and are not caused by the `/x` routes:

- `_vercel/insights/script.js` and `_vercel/speed-insights/script.js` return 404
  locally because Vercel injects them in production only.
- `/api/auth/session` returns 500 locally because this checkout has no
  `NEXTAUTH_SECRET` (`lib/auth.ts:96`). Production
  `https://www.frankx.ai/api/auth/session` was verified to return 200 `null`.
- The NextAuth console error and the blocked script MIME error that follow from
  the two cases above.

The filter is a comment in the QA script; no real console error on the `/x`
routes was present in any of the 10 combos.

## Review round 1 fixes (head `5704276dd`)

The first independent review on `0c7914e2d` blocked on one P1 and raised P2
items. This head addresses them:

- P1 deep link below the hero: `app/x/page.tsx` resolves `?drop=` and `?post=`
  server-side from `searchParams`, omits `XHero` when a deep link is present,
  and passes the resolved link to `XHubClient`. The deep-link `h1` is now at
  y=205 (1440) and y=165 (375), with the card title in the first viewport.
- Hero copy claimed every drop has an install command; now says "most include
  an install command".
- Library was client-only with a skeleton; now server-rendered with
  `id="x-library"` in the first HTML and the skeleton component removed.
- Standalone `scripts/tests/x-drops.test.mjs` updated for 12 drops and for the
  guide-file `githubUrl` form used by the three guide drops from `main`.
- Not changed here, reported for follow-up: em dash on the `creator-skills` OG
  card comes from antigravity-owned `data/x-drops.ts`; OG titles are regular
  weight in `lib/x-og.tsx`; `package.json` wiring of the standalone x-drops test
  needs Frank's approval.

## Copy and scope notes

- No bot counts appear in public copy.
- No `/newsletter` or `/work-with-me` links were added; the site footer keeps its
  existing site-wide links.
- Inner Circle (`/inner-circle`) remains the central next-step CTA.
- The Field Guide is not the lead element.
- `tweetIds` is empty for all 12 drops because post IDs were not supplied. The
  `?post=` deep link and the paste-a-post-link lookup return "No drop is linked
  to that post yet." until real X post URLs are provided.
- `package.json` is unchanged.
- Files owned by lane `antigravity-d661e83c` (`data/x-drops.ts`, `lib/x-drops.ts`,
  `components/x/copy-button.tsx`) were not edited.

## Implementation owner and provider

- Implementation owner: OpenCode harness, provider `vercel`, model
  `vercel/deepseek-v4.1-flash`.
- Independent review: required from a different provider or model before merge
  (maker and checker must differ). Reviewer is `claude-opus-5-6` on the Claude
  harness.
