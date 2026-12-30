# Resource tools and paid session pages

An engineer moving into applied AI, or a lead reviewing an agent design, answers a few questions and leaves with one finished page. The session pages show a finished example of what a client receives before they ask for the price.

Routes: `/resources/career-navigator`, `/resources/architecture-review`, `/mentorship`, `/advisory`. The two session routes return 404 in production until `SESSION_OFFERS_OPEN=true` is set.

## Directions compared

| Direction | Verdict |
| --- | --- |
| A dashboard of cards and scores | Rejected. A score hides the reasoning, and nobody can take a dashboard with them. |
| B questions on the left, the finished document on the right | Chosen. It is the same desk as `/architect`: the visitor sees the result change with every answer and can print it on one page. |
| C one question per screen | Rejected. It delays the result until the end and hides how many questions are left. |

## Decisions

- Paper (`#f3efe6`, ink `#171915`) on the near-black field, as on `/architect`. Champagne (`#e9d8b4`) marks the primary button and the selected answer. No gradients, glass or glow.
- A left rail on wide screens and a sideways strip on phones link only to pages that exist. Mentorship and advisory join when they are open.
- Before the first answer the sheet shows an example and says so.
- The offer appears at the end of the sheet, and only after the visitor has a result of their own.
- No email gate, no score, no account. Copy, download and print are free.
- Status uses a shape and a word. Colour is never the only signal.
- On phones the session pages put the headline, price and button before the portrait.
- The portrait is cropped to leave the presentation slide out. The caption says the role is a former one.
- No animation beyond colour transitions, and those stop under reduced motion.
- The idle music dock collapses to its corner button on these four routes, the same as on `/orchestrator-lab`.
- Covers and social cards are typeset from `content/resource-media/*.json` by `scripts/render-resource-media.mjs`. A test fails when the pictures' content no longer matches the tools.

## Evidence

| Page | 390 | 768 | 1440 |
| --- | --- | --- | --- |
| Career navigator, answered | [390](screens/navigator-390.png) | [768](screens/navigator-768.png) | [1440](screens/navigator-1440.png) |
| Architecture review, example | [390](screens/review-390.png) | [768](screens/review-768.png) | [1440](screens/review-1440.png) |
| Mentorship | [390](screens/mentorship-390.png) | [768](screens/mentorship-768.png) | [1440](screens/mentorship-1440.png) |
| Advisory | [390](screens/advisory-390.png) | [768](screens/advisory-768.png) | [1440](screens/advisory-1440.png) |
| Resources, before | [375](screens/resources-before-375.png) | | [1440](screens/resources-before-1440.png) |
| Resources, after | [390](screens/resources-after-390.png) | [768](screens/resources-after-768.png) | [1440](screens/resources-after-1440.png) |

Printed report: [A4](screens/print.png). Four of the pages are new, so only `/resources` has an earlier version.

Web Interface Guidelines audit: three findings fixed (plan updates announced to screen readers, active tab scrolled into view on phones, longer request text kept after a failed send). Waived because the house style differs: title case, and numerals for small counts. Waived: a warning before leaving a half-filled request form.

Marketing brief: `Starlight-Intelligence/starlight-design-intelligence@d2486a379b2eb57946e47c230e28e9b6c33d9aba`. Design authority: `e25fab4c5a0dac2ea8c7b91e9397972f5af4b454`. Related issues: [#1493](https://github.com/frankxai/frankx.ai-vercel-website/issues/1493), [#706](https://github.com/frankxai/frankx.ai-vercel-website/issues/706).

## The 20-case test and the finished sprint

Routes: `/resources/twenty-cases` (opens with `RESOURCE_STUDIO_OPEN`) and `/advisory/sprint-example` (opens when the paid sessions and the sprint are both open).

The default page for this brief is a headline and a button on the left, a card on the right, then a form and a scorecard. It lost to a picture that is the calculation:

| Direction | Verdict |
| --- | --- |
| A bridge: the gap is as wide as the score the tool needs, each usable result lays a plank, a harmful one breaks it | Chosen. A founder reads the answer before the numbers. |
| B scorecard table | Rejected. The free workbook already is one. |
| C one case per screen, like an exam | Rejected. It hides the mark, which is the point. |

- Mini Frank judges at the desk, Brio is the tool that wants to cross, Riff stops it when a result would do damage. They appear in the free tool only. The report for a paying client has no figures in it: a cold reader said a board would not take it seriously, and I agree.
- The figures are cuts from two pictures that are already public (`scripts/build-crew-figures.py`, `public/images/crew/provenance.json`). The October model sheet of Mini Frank is a retired identity and a test keeps it out.
- The score comes with its spread (90% Wilson interval), because 12 of 20 does not prove 60 percent.
- Every figure in the sprint example is computed from its 40 results. Tests recompute them, and check that this tool and the letter on `/advisory` give one pass mark.
- The sprint example uses the support-email company from that letter, so it never contradicts the short quoting sample on the same page. Price, days and terms come from `lib/sessions/sprint.ts`.

Screens: [tool 1440](screens/twenty-cases-1440.png), [tool 390](screens/twenty-cases-390.png), [report 1440](screens/sprint-example-1440.png), [report 390](screens/sprint-example-390.png).
