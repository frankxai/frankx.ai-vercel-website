# /x hub upgrade visual QA evidence

Authoring agent: OpenCode harness, model `vercel/deepseek-v4.1-flash`, host
`Starlight`.
Date: 2026-12-27.
Scope: `frankx.ai/x` open-first library, hero, Inner Circle bookend, deep links,
and per-drop Open Graph images.
Branch: `agent/opencode/x-hub-upgrade`, based on `origin/main` at `873afc8ca`.

## Method

- Production build served locally with `next start` on `http://127.0.0.1:3117`
  (Next.js 16.4.5, ready in 4.4 s).
- Headless Chrome shell (`chrome-headless-shell` 158.0.8127.88, Puppeteer
  `page.setViewport`), cache disabled for the run.
- Routes probed: hub `/x`, drop `/x/motion-design-agent-skills`, and deep link
  `/x?drop=motion-design-agent-skills`.
- Each route was captured at 1440, 768, 390 and 375 px wide; the deep link was
  captured at 1440 and 375 px.
- The probe recorded HTTP status, `h1` count, document `scrollWidth` versus
  viewport width, elements overflowing the viewport, presence of the deep link
  card, Inner Circle CTA, X follow link, console errors and failed requests.
- Full per-route output: `qa-report.json` in this directory.

## Results

10 of 10 route and viewport combinations passed with 0 failures.

| Route | Viewport | Status | h1 | Scroll width | Overflowing elements | Deep link card | Console errors | Capture |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hub | 1440 | 200 | 1 | 1440 | 0 | n/a | 0 | `x-hub-1440.png` |
| drop | 1440 | 200 | 1 | 1440 | 0 | n/a | 0 | `x-drop-1440.png` |
| deeplink | 1440 | 200 | 1 | 1440 | 0 | present | 0 | `x-deeplink-1440.png` |
| hub | 768 | 200 | 1 | 768 | 0 | n/a | 0 | `x-hub-768.png` |
| drop | 768 | 200 | 1 | 768 | 0 | n/a | 0 | `x-drop-768.png` |
| hub | 390 | 200 | 1 | 390 | 0 | n/a | 0 | `x-hub-390.png` |
| drop | 390 | 200 | 1 | 390 | 0 | n/a | 0 | `x-drop-390.png` |
| hub | 375 | 200 | 1 | 375 | 0 | n/a | 0 | `x-hub-375.png` |
| drop | 375 | 200 | 1 | 375 | 0 | n/a | 0 | `x-drop-375.png` |
| deeplink | 375 | 200 | 1 | 375 | 0 | present | 0 | `x-deeplink-375.png` |

Visual inspection of the 1440 and 375 px captures confirmed:

- Hub: two-tier hero with "On the shelf" ledger, always-open library of 9 drop
  cards, "On X" strip with follow button and paste-lookup disclosure, Inner
  Circle gradient CTA panel, site footer. No clipping or overlap in page content.
- Drop detail: title, source and copy actions, "What is inside", Install, Inspect
  or verify, Copy the prompt, How to use it, More drops, Inner Circle CTA.
- Deep link: "From your link" card with the matched drop at the top, then the
  library and the rest of the hub.
- The only overlap seen is the site-wide "Music by FrankX" floating player, which
  is present on every route and not part of this change.

## Open Graph images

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
| `pnpm run ai-slop:audit:strict` | exit 0, 2812 files scanned, 0 hits |
| `pnpm run test:unit` | 168 pass, 0 fail |
| `pnpm run test:navigation-completeness` | 185 pass, 0 fail |
| `CI=1 pnpm run build` | compile and static generation succeeded (1699/1699); postbuild `test:vault-metadata:rendered` timed out at 30 s, see below |
| Visual QA run against `next start` | 10 of 10 route and viewport checks, 0 failures |

### Build note

`CI=1 pnpm run build` completed Next.js compile (about 2.7 min) and static
generation (1699/1699, about 2.1 min), and confirmed `/x` static,
`/x/[slug]` with 9 SSG slugs, `/x/[slug]/opengraph-image` dynamic and
`/x/opengraph-image` static. The build process exited 1 afterward because the
postbuild `test:vault-metadata:rendered` script timed out at 30 s (reproduced
twice standalone, 30031 ms and 30011 ms). The production server started by that
same build booted in 4.4 s and served `/x` with 200. The timeout cause was not
identified in this session and is not proven to be pre-existing on `main`.
The build was not repeated because it would hit the same postbuild timeout.

The build regenerated tracked data files (`data/route-index.json`,
`data/vault-manifest.json`, `data/video-cross-refs.json`,
`data/youtube-index.ts`). Those changes were reverted and are not part of the
change.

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

## Copy and scope notes

- No bot counts appear in public copy.
- No `/newsletter` or `/work-with-me` links were added; the site footer keeps its
  existing site-wide links.
- Inner Circle (`/inner-circle`) remains the central next-step CTA.
- The Field Guide is not the lead element.
- `tweetIds` is empty for all 9 drops because post IDs were not supplied. The
  `?post=` deep link and the paste-a-post-link lookup return "No drop is linked
  to that post yet." until real X post URLs are provided.
- Files owned by lane `antigravity-d661e83c` (`data/x-drops.ts`, `lib/x-drops.ts`,
  `components/x/copy-button.tsx`) were not edited.

## Implementation owner and provider

- Implementation owner: OpenCode harness, provider `vercel`, model
  `vercel/deepseek-v4.1-flash`.
- Independent review: required from a different provider or model before merge
  (maker and checker must differ).
