# Design lock: private session and one-cohort pricing

Frank approved the scope on 30 December 2026: one private session on `/coaching` (€300, 45 minutes and a written decision) and only the Orchestrator Lab as the cohort on `/pricing`.

Marketing brief: starlight-design-intelligence `d2486a379b2eb57946e47c230e28e9b6c33d9aba`.

## What was there

Captured at 1440, 768 and 390 (`screens/before-*`). `/coaching` offered three packages without a price and an application form. With reduced motion, and in a full-page capture, everything below the first section was blank because it waited for a scroll animation. `/pricing` sold two similar cohorts at €1,490 and €1,450.

## Three directions compared

| Direction | What the visitor sees first | Verdict |
|---|---|---|
| A. The written decision | A complete example of what they receive, beside the price | Chosen. A buyer can judge the product before paying |
| B. The person | A large portrait and biography | Rejected. It proves who, and leaves what you get for €300 unclear |
| C. The booking desk | A form and price in the first screen | Rejected. It asks before it has shown anything, and there is no live calendar behind it |

## Locked

- Void background, one light sheet, emerald only for the action and small markers. Poppins headings, Inter text, 16px floor.
- One action: send the decision. Every row in the decision list starts the same form.
- Server-rendered page without entrance animation, so it reads fully without JavaScript motion. Only the form is a client component.
- The example is labelled as invented inside the sheet. `scripts/tests/private-session.test.mjs` checks its arithmetic.
- No testimonials, client names, scarcity or countdown. None is evidenced.
- `/pricing` keeps its layout. Only the cohort layer, the session card and the copy that named the second cohort changed.
