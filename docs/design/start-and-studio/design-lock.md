# Start page and studio page

`/start` is where the blog footer, the homepage and the menu send people. `/work-with-me` is where the paid work is sold. Production on 30 December 2026 had these faults:

- `/start` opened with "One founder. Five operating layers." It named no price, left out the Orchestrator Lab and `/work-with-me`, and did not mention the free AI Architect tool.
- On `/work-with-me`, visitors who have reduced motion switched on never saw the five engagements, their prices or the five steps. The server sent them at opacity 0 and nothing in the browser brought them back: 10 of the 15 headings in the page stayed hidden after scrolling.
- None of the five engagements had a button. All five led to one general form at the end.
- That form and the `/coaching` form sent one email and kept no record. Coaching applicants were also added to the newsletter audience without being asked.
- `/work-with-me` stated 110+ solution designs, 76 tools and 23 books. No source for them was found in this repository, and other pages count six and 20 books.

Governing sources: `design.md`, `taste.md`, `CREATOR.md`, and in starlight-design-intelligence at d2486a3 `brand-packs/frankx/PRODUCT-MARKETING.md`.

## Reader, job, action

A builder or founder who has read one post and wants to know what is here for them. The one action on `/start` is getting a free plan from the AI Architect. On `/work-with-me` the reader has a project and a budget, and the one action is describing the project.

## The order of offers

| Step | What the reader gets | Price |
|---|---|---|
| Plan | A one-page plan for one job | free, no email |
| Learn and install | Two guides, tested skills, the ten questions | free |
| Build it yourself with review | Orchestrator Lab, 1 February to 12 March 2027 | €1,490 plus VAT |
| Have it designed | AI Architecture Studio | from €3,000 |
| Think it through all quarter | Founder's Circle | €2,997 a quarter |
| Have it installed | The Foundry | priced after a call |

`data/offers.ts` holds what `/start` lists. `scripts/tests/offers.test.mjs` fails when a price there differs from the page it links to. The Lab leaves both pages on the day it starts.

## Directions compared for /start

1. **Price list.** Everything from free to the most expensive, in one table. Rejected as the opening: it asks for a decision before giving anything. It is the second half of the page.
2. **Question router.** Three taps, then one recommendation. Rejected: the AI Architect already asks questions and ends in something the reader keeps.
3. **Plan first.** The first screen shows a finished example plan and starts the visitor's own. Free work and prices follow. Chosen.

The three were compared in writing. Directions 1 and 2 were not rendered.

## Copy and claims

- Prices, dates, seats, hours and refund date come from the pages that own them. None is new.
- The benchmark figures are read from `data/orchestrator-lab.ts`. The text says it is an invented company and Frank's own test.
- The assessment is still "1 to 2 days" on `/work-with-me` and "two-week" on `/pricing`. Frank has to say which is right, so `/start` states no duration.
- The three statistics on `/work-with-me` made way for three things a reader can open: the benchmark, the skill test scores and the research.

## Kept

Both URLs, every destination `/start` linked to, the five engagements with their names, durations, prices and deliverables, the industries, the five steps, the portrait and the independent-project position.

## Motion

None beyond colour changes on hover and focus. The fade-ins on `/work-with-me` were the cause of the hidden engagements.

## Superseded

The `/start` layout above was replaced on 30 December 2026 by [the guided funnel](../guided-funnel/design-lock.md), with its own captures. The `/work-with-me` decisions still apply.
