# University routes: design lock

30 November 2026. Scope: `/partnerships/universities` (public) and the shared chapter copy that also renders on the unlisted `/partnerships/proposal/uva-rec-impact`.

## Problem

Frank's words: the language on both pages reads wrong, the page should use partner logos, existing guides and generative work, and it should route the people who can buy. The page as shipped spoke to one reader, a lecturer, about one exercise.

## Baseline

Captured from a local build of `main` at 2628cf4 (the production domain is not reachable from the build container): `screens/before-universities-1440.webp`, `screens/before-universities-390.webp`, `screens/before-uva-1440-fold.webp`.

## Three directions

1. Copy pass inside the existing layout. Cheapest; leaves the page with one reader and no route for an incubator, a media department or a staff-training owner.
2. Seat chooser on the existing campus edition. Keeps the Mini Frank studio art, palette and type; adds a chooser that maps seven buyers to a programme, a fee and the intake form, plus a workbench of tools with guides and a table of published guidance. **Selected.**
3. Cinematic rebuild with a film hero and generated set pieces. Needs new reviewed media that does not exist yet; held for a later change.

Direction 2 won because it changes who the page can sell to without new media or a second visual language.

## What is locked

- Palette, type and art stay those of `campus-edition.module.css`. New rules live in `campus-routes.module.css` and read the same custom properties.
- Tool marks are the local files under `public/images/logos`. Higgsfield has no local mark and renders as a letter tile.
- Universities and bodies appear as linked names of documents they published. No institutional logos.
- No affiliate links on this page. Tool rows link to guides on this site; the referral relationship is stated above the links.
- Motion: colour and padding transitions on the chooser only, removed under `prefers-reduced-motion`.

## Open

- Fees for the two new formats (studio day from €4,500, venture sprint from €6,500) are proposed by the implementer and need Frank's confirmation before merge.
- German and Australian guidance rows are not included; their primary sources were not verified in this change.
- No film or audio embed yet. The studio day needs one reviewed example made with the listed tools.
- Screens at 1440, 768 and 375 for the new sections; full-page before and after at 1440 and 390. Not captured: keyboard walk-through recording, Lighthouse.
