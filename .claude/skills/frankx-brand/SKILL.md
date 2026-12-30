---
name: frankx-brand
description: Where the FrankX voice, buyer, offers and visual rules live, and in which order to read them. Use before writing or changing any FrankX page, post, email, script, offer or visual.
---

# FrankX brand

This skill holds no voice of its own. It points at the sources that do, so that two versions cannot disagree. If anything
you remember about FrankX conflicts with a source below, the source is right.

## Read in this order

1. **`CREATOR.md`**: how a sentence earns its place, and the four tests every public text must pass.
2. **The current marketing brief**: who the buyer is, the one action for each page, wording Frank has rejected.
   `gh api repos/Starlight-Intelligence/starlight-design-intelligence/contents/brand-packs/frankx/PRODUCT-MARKETING.md -H "Accept: application/vnd.github.raw"`
3. **`taste.md`, then `design.md`**: what a page may look like. The tokens are in `tailwind.config.js` and
   `lib/design-system.ts`.
4. **For a piece that takes a position on AI**: `POINT_OF_VIEW.md` in the same brand pack.
5. **The page that owns the fact**: open the offer's own page for its price, dates and terms. `data/offers.ts` lists
   which file owns which price.

If the brief will not open, say so in your handoff and stop the public copy. Do not write it from memory.

## Before you write

- Name one reader and what they can do after reading that they could not do before.
- Find one thing only Frank can show: a file, a test result, a decision, a price, a mistake.
- Pick the one action the page asks for.

## Before you hand over

- The headline says what the reader gets.
- Every number has a source you opened in this session. A number without one comes out.
- Nothing promises a date, price, refund or reply time that the owning page does not already promise.
- `pnpm run ai-slop:audit:strict` passes, and you read the text aloud once.

## Kinds of work

| Work | Also use |
|---|---|
| A new page or a redesign | the `web-release-gate` skill first |
| A blog post | `/publish-content`, or `/flagship` for long pieces with evidence |
| Music | the `suno-ai-mastery` skill; the music pages have their own look in `design.md` |
| Meditation, breath, dreams and similar | label each claim established, emerging, experiential or symbolic |

FrankX is independent of Oracle. FrankX copy uses no Arcanea names and no emoji.
