# Resource tools and paid session pages

An engineer moving into applied AI, or a lead reviewing an agent design, answers a few questions and leaves with one finished page. The session pages show a finished example of what a client receives before they ask for the price.

Routes: `/resources/career-navigator`, `/resources/architecture-review`, `/mentorship`, `/advisory`. The two session routes return 404 in production until `SESSION_OFFERS_OPEN=true` is set.

## Directions compared

| Direction | Verdict |
| --- | --- |
| A dashboard of cards and scores | Rejected. A score hides the reasoning, and nobody can take a dashboard with them. |
| B questions on the left, the finished document on the right | Chosen. It is the same desk as `/architect`: the visitor sees the result change with every answer and can print it on one page. |
| C one question per screen | Rejected. It delays the result until the end and hides how many questions are left. |

### Session pages, second pass

| Direction | Verdict |
| --- | --- |
| A portrait beside the headline, the example further down | First version. Rejected: a buyer saw a person and a price before seeing what they pay for. |
| B the finished pack directly under the headline, on the page's one light surface | Chosen. The first screen shows the offer, the price and the deliverable. |
| C a price table with inclusions | Rejected. It invites a comparison of minutes, and there is one thing to buy. |

A cold reader on another model saw only pictures of the pages, as a sceptical architect and as a founder with a quote on the desk. Both would write in. Their objections changed the pages: a plain timeline replaced the minutes, the confidential-quote question has an answer, the page says the format is new and has no reviews yet, the example names its assumptions, and the idle music button is gone.

## Decisions

- Paper (`#f3efe6`, ink `#171915`) on the near-black field, as on `/architect`. Champagne (`#e9d8b4`) marks the primary button and the selected answer. No glass. The session pages have one soft light behind the pack, so the sheet reads as the object on the desk.
- A left rail on wide screens and a sideways strip on phones link only to pages that exist. Mentorship and advisory join when they are open. The session pages use the strip at every width, with three links, so the page keeps one action.
- Before the first answer the sheet shows an example and says so.
- The offer appears at the end of the sheet, and only after the visitor has a result of their own.
- No email gate, no score, no account. Copy, download and print are free.
- Status uses a shape and a word. Colour is never the only signal.
- The session form asks for the question, the situation, a name and an email. The time zone comes from the browser, and the form shows Frank's calling hours in it.
- The portrait is cropped to leave the presentation slide out. The caption says the role is a former one.
- No animation beyond colour transitions, and those stop under reduced motion.
- The idle music dock collapses to its corner button on the two tools, the same as on `/orchestrator-lab`. On the session pages it stays hidden until something is playing.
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
