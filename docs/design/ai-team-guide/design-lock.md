# /guides/build-your-first-ai-team: design lock

2 January 2027. New page. Base revision `1106135`.

Brand sources: starlight-design-intelligence `9a5c2897ca4f4117dd652c063f62a932410ca7f6`, Frontier Experience Constitution `e25fab4c5a0dac2ea8c7b91e9397972f5af4b454`, `design.md` and `taste.md` at the base revision.

## The one action

A reader asks for the ten-page guide by email. Every button on the page leads to that form.

## Three directions compared

These were compared on paper, before code. No mock-ups were rendered for B and C.

| Direction | First screen | Strength | Why it won or lost |
|---|---|---|---|
| **A. Measured result** | Headline and form beside three test results | The reader sees the evidence for the headline before giving an address | **Chosen.** It puts a real, checkable artifact in the first screen and keeps one invitation |
| B. Book cover | Large guide cover, title and form | Fast to recognise as a download | A cover says nothing about what is inside, and the guide's cover is type only |
| C. Long article | The brief taught in full, form at the end | Most useful without an address | It competes with the guide and hides the form from most phone visitors |

What A borrows from C: the short request and the lines the brief added are printed on the page, so a visitor can use them without signing up.

## Decisions

- **Headline.** Says what the reader gets: a brief the work can be checked against. The proof sits beside it.
- **Numbers.** Every figure comes from `public/data/orchestrator-lab/test-2026-12-22.json`. `scripts/tests/ai-team-guide.test.mjs` recomputes them from that file, so the page cannot drift from the data.
- **Limits.** The card says the bakery is invented, one model wrote and one graded, the test is small, and we wrote the brief knowing the traps.
- **Colour.** Emerald only, on the repository's near-black. Emerald marks the better result and the lines the brief added.
- **Newsletter.** A separate box, empty by default. The guide does not depend on it.
- **Motion.** Colour transitions on the buttons. Nothing moves, so reduced motion needs no variant.
- **Images.** Three real pages of the guide, 424 by 600, loaded below the first screen with fixed dimensions.

## Nearest pages, captured before the work

`screens/baseline-ai-architect-{1440,390}.png` and `screens/baseline-orchestrator-lab-{1440,390}.png`. This page follows the type, header and footer of `/ai-architect`.

## Known

- The site-wide music bar covers the bottom 78 pixels of the first phone screen, as on other pages. The form and its button stay clear of it.
- Dark theme only, like the pages around it.

## Still missing

The guide PDF, a review by another provider, Safari, Firefox and real phones, and a real email sent through Resend.
