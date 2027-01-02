# Homepage invitation to the Orchestrator Lab

A founder opens frankx.ai and can reach the one dated programme that is open now from the first screen. Before this change the hero offered the record player and the projects; the Lab was not linked there.

## Decisions

- Class 2, additive enhancement, under `docs/strategy/HOMEPAGE-PRESERVATION-CONTRACT.md`. Nothing is removed, renamed or reordered.
- One bordered link between the outcome line and the bio, in the emerald already used by the hero. It is quieter than the green record player button, which stays the only filled button.
- The line says what the reader gets; the name, length and dates sit below it. No price, seat count or result is stated. The dates come from `LAB.dates` in `data/orchestrator-lab.ts`.
- The invitation is left out of any build made after the Lab starts on 1 February 2027.
- The gradient on the rotating serif verb gets the same descender padding its mask already had, so the "g" in "Design" is drawn whole.
- Cost of the change: on a 375 × 812 phone the record player button moves from 662 px to 804 px, just below the first screen. At 768 and 1440 it stays on the first screen.

## Preservation matrix

| Area | Result |
| --- | --- |
| Identity and voice | Kept. Name, place, headline, outcome line, bio and quote unchanged. |
| AI architecture authority | Kept. The bio and authority bar are unchanged; the Lab link adds a dated way in. |
| Music and creative proof | Kept. Player card and record player button unchanged; the button sits lower on phones. |
| Products and tools | Kept. Section unchanged. |
| Books, library, and articles | Kept. Sections unchanged. |
| Founder pathways | Strengthened by the Lab link. |
| Human Layer boundaries | Kept. No claims added. |
| Conversion and newsletter routes | Kept. Existing calls unchanged; one added, tracked as `hero_cta_click` with type `orchestrator_lab`. |
| Accessibility and motion | Kept. The link is keyboard reachable with a visible ring, and no entrance motion was added. |
| SEO, metadata, and structured data | Kept. One internal link added. |

## Evidence

Before: [375](screens/before-375.jpg) · [768](screens/before-768.jpg) · [1440](screens/before-1440.jpg), development server on `1106135f448c04270b21bb995775cd5dc213aca4`; the badge at the bottom left belongs to that server.
After: [375](screens/after-375.jpg) · [768](screens/after-768.jpg) · [1440](screens/after-1440.jpg), production build of this change, reduced motion.

No sideways overflow at 320, 375, 768 or 1440. Copy follows `brand-packs/frankx/PRODUCT-MARKETING.md` at `9a5c2897ca4f4117dd652c063f62a932410ca7f6`. Design authority `e25fab4c5a0dac2ea8c7b91e9397972f5af4b454`.

## Release

Reverting the pull request restores the previous hero.
