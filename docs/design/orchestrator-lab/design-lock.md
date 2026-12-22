# The Orchestrator Lab, /orchestrator-lab

Design kernel e25fab4c5a0dac2ea8c7b91e9397972f5af4b454 (Frontier Experience Constitution). Brand pack: FrankX. Base revision e511015.

**Reader and job.** Someone who runs a company, a practice or a team, uses AI most days and has their name on the result. The page should make them ask for a 20-minute call.

**Why it was rebuilt.** Frank, 22 December: the header is good, everything below it makes no sense. The page needs to show that we understand the reader's problems and ambition, with real-looking images, a cinematic scroll and a much clearer offer. The first version put a puzzle, two test tables, six definitions and sixteen talks between the reader and the price. Its screens are in the history of this folder.

## Three directions

| | What carries the page | Verdict |
|---|---|---|
| 1. One desk | The same desk from 22:40 to a clear morning, emptied over six weeks | **Chosen.** It shows the problem, the course and the ambition in one picture. |
| 2. Four companies | A film strip of four owners, each with a job to hand over | Kept as the job picker. Alone it says who, and never how. |
| 3. The test | The bad email and the numbers | Kept as the proof. Alone it reads as a lab report. |

## The order

1. Hero, unchanged except for its text. The recorded run and its timeline are gone.
2. Recognition: late night, still correcting the AI.
3. Proof: one real email with two mistakes, then 0, 9 and 18 of 18.
4. Job picker. The choice starts the reader's message in the form.
5. Six weeks, one desk. The set piece.
6. Frank and the rhythm of a week.
7. The offer, both refunds, who should come and who should stay away.
8. Ten questions.
9. The ambition and the form.

The talks moved to `/orchestrator-lab/talks`.

## Decisions

- **One set piece.** Four photographs from one tripod, stacked and changed by opacity while the reader scrolls. The picture is sticky and nothing is pinned. Words scroll normally and are never animated.
- **Two quiet drifts.** The night and canal photographs move slightly slower than the page. This goes beyond the one-scrubbed-moment rule in `taste.md`, because Frank asked for a cinematic scroll. Transform only.
- **Sticky and the site shell.** `#main` and `body` hide sideways overflow, which switches off sticky. This page clips instead, through `:has([data-desk])`. No other page changes.
- **Reduced motion.** The four photographs change at once with the weeks. No drift, no zoom.
- **Soul spectrum only**, two golds from the lit fork. One serif word.
- **Phones** get their own crops, the picture in the upper two thirds, and the call bar.

## Images

- The desk, the night, the canal and the four jobs were generated on 22 December 2026 with Nano Banana 3 and Seedream 5.5 in Higgsfield. The colour reference was `public/images/blog/black-friday-2026/black-friday-2026-studio-hero.webp`. No face is shown, nobody is presented as a customer, and the page says that the scenes were made with AI.
- The photograph of Frank is real and unchanged, cropped from `public/images/portraits/frank-presenting-oracle-2025.jpg`.
- The forks are renders made with `scripts/design/orchestrator-lab-forks.py`.

## Evidence behind the copy

`public/data/orchestrator-lab/invoices-2026-12-22.json` holds the counts and every failure. `scripts/tests/orchestrator-lab.test.mjs` fails if the email, a count or a refund term on the page stops matching.

The company and the cases are invented and we wrote the answers. The page says so. Not claimed: any income, any hours saved, any outcome for a past member. There are none yet.

The founding year follows the offer Frank approved on 22 December (starlightintelligence.ai, `data/founding-circle.json`).

## Checked

Keyboard use of the picker, the form keeps the reader's own words, reduced motion, 390, 768 and 1440 wide without sideways scroll, Web Interface Guidelines on eight files with 0 findings. Screens are in `screens/`.
