# /x hub upgrade: open-first library, hero, and per-drop social cards

Scope: `app/x/page.tsx`, `app/x/[slug]/page.tsx`, `app/x/opengraph-image.tsx`,
`app/x/[slug]/opengraph-image.tsx`, `components/x/x-hero.tsx`,
`components/x/x-hub-client.tsx`, `components/x/circle-cta.tsx`, `lib/x-og.tsx`.
Branch `agent/opencode/x-hub-upgrade`.

## Design lock

- **Hub hierarchy:** two-tier editorial masthead (eyebrow, display headline with a
  Playfair italic emerald second phrase, deck, asymmetric 7/5 row: copy + actions
  left, "On the shelf" ledger right) then the always-open library, then the Inner
  Circle closing bookend with the same 7/5 rhythm.
- **Palette and type:** dark-first `#0a0a0b`, emerald and cyan accents, `font-display`
  headings. Type colors and spacing follow `design.md` and `taste.md`.
- **Action color system:** white pill = browse or open (hero primary, "Open drop" on
  cards, follow button); emerald-to-cyan gradient pill = Inner Circle only (closing
  CTA). No gradient on browse or find buttons.
- **Open-first gate (inverted):** every drop is readable without following or posting.
  The library (`id="x-library"`, `scroll-mt-24`) is always rendered. A deep link
  (`?drop=` or `?post=`) is resolved server-side in `app/x/page.tsx` from
  `searchParams` and passed to `XHubClient` as `deepLink`. When a deep link is present
  the hero is omitted and the deep-link block is the first section of the page: the
  "From your link" card with the page `<h1>` for a matched drop, or a "Deep link"
  notice for an unmatched slug, an unlinked post, or an invalid link. The matched drop
  and the library are both in the initial server-rendered HTML, so the card sits
  within the first viewport at 375 and 1440 px with no layout jump. The
  paste-a-post-link lookup sits inside a `<details>` disclosure in the "On X" follow
  strip. Following is optional amplification, stored client-side under
  `frankx:x-hub:followed`.
- **Touch and focus:** interactive controls are `min-h-11` or taller and carry
  `focus-visible` emerald rings with `#0a0a0b` offset.
- **Rendering:** no client-only Suspense fallback and no skeleton; the hub page is
  rendered on the server with the library included in the first HTML response.
- **Social cards:** `1200x630` PNG from `lib/x-og.tsx` (`next/og`), one for the hub and
  one per drop slug; unknown slugs return 404. Cards are code, not committed assets.
- **Locked:** the 12 drop records in `data/x-drops.ts`, their GitHub URLs, install
  commands, prompts and guide steps. No new claims, stats, or bot counts.
- **Revision of the design constitution this change follows:**
  `e25fab4c5a0dac2ea8c7b91e9397972f5af4b454`.

## Evidence

Captures and the automated probe are recorded in
`docs/evidence/x-hub-upgrade-2026-12-27/README.md` and `qa-report.json`.
