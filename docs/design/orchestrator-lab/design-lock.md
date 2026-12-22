# The Orchestrator Lab, /orchestrator-lab

Design kernel e25fab4c5a0dac2ea8c7b91e9397972f5af4b454 (Frontier Experience Constitution). Brand pack: FrankX. Base revision e511015.

**Reader and job.** A founder, an architect or a head of function who uses AI most days and answers for the result. The page should make them ask for a 20-minute call.

**Why this version.** Frank rejected two earlier ones on 22 December 2026. The first put a puzzle and test tables before the offer. The second told a late-night story with an invented caterer and rhetorical questions. The request: professional, explicit, references to the best programs, and top technology and science.

## References

- **AI Evals For Engineers & PMs** (Maven, $4,500, checked 22 December 2026): outcomes, credentials, a dated syllabus and an exact list of what is included. We follow that order.
- **Kastle, Eraser, Retool, Exante Labs** (Refero): a system drawing as the main visual on a dark page, thin lines, one accent colour.

## Three directions

| | What carries the page | Verdict |
|---|---|---|
| 1. The system | The member's system assembles in 3D, one layer for each week | **Chosen.** Syllabus, technology and science share one picture. |
| 2. The paper | The page as a research report with figures | Its figures and citations moved into each week. Alone it hides the offer. |
| 3. The specification sheet | Facts, tables, price | Kept for the fact row and the offer. Alone it has no visual idea. |

## The order

1. Hero. Frank likes the headline and the forks. The text below them now says what the lab is.
2. Dates, live hours, seats and price.
3. Who it is for, and what changes for them.
4. The system, six layers. Each week shows what you build, its file with real values, and one published result.
5. Our own benchmark, with its limits and the data.
6. The formats and tools.
7. Frank and the weekly rhythm.
8. The offer with both refunds. Questions. The form.

The talks moved to `/orchestrator-lab/talks`.

## Decisions

- **Statements instead of questions** in every headline. No scenes and no characters. The reference system's company is called invented once, where its values first appear.
- **One set piece.** Six plates in CSS 3D, driven by the existing `ScrollScene`. A week scrolling into view lowers its plate and lights it. Only transform and opacity change. No WebGL and no new dependency. Text is never animated.
- **The etchings mean something:** five fields, dated facts with one replaced, six tools with one behind a gate, one agent and four workers, 35 runs, one repository.
- **Sticky and the site shell.** `#main` and `body` hide sideways overflow, which switches off sticky. This page clips instead, through `:has([data-system])`. No other page changes.
- **Reduced motion.** The finished stack stands still and only the light follows the reader.
- **Soul spectrum only**, two golds from the lit fork. One serif word.

## Evidence behind the copy

Every research figure was read in the paper's own abstract on 22 December 2026:

| Week | Paper | Version | Read there |
|---|---|---|---|
| 1 | arXiv 2505.13360 | v3 | "2x as likely to regress across model or prompt changes" |
| 2 | arXiv 2505.06120 | v1 | "an average drop of 39% across six generation tasks", "200,000+ simulated conversations" |
| 3 | arXiv 2510.09023 | v1 | "bypass 12 recent defenses", "attack success rate above 90% for most" |
| 4 | arXiv 2512.08296 | v3 | "260 configurations", "+80.8%" to "-70.0%" |
| 5 | arXiv 2406.12045 | v1 | "pass^8 <25% in retail" |
| 6 | arXiv 2601.06112 | v1 | "from 96.9%" "to 88.1%" |

The values in the file panels and the benchmark come from the reference system in the Academy (`curricula/orchestrator-lab/system`, evidence of 22 December 2026). `public/data/orchestrator-lab/benchmark-2026-12-22.json` holds the benchmark with its limits. `scripts/tests/orchestrator-lab.test.mjs` fails if a chart, a measurement or a refund term stops matching.

Not claimed: income, hours saved, or an outcome for a past member. There are none yet.

The founding year follows the offer Frank approved on 22 December (starlightintelligence.ai, `data/founding-circle.json`).

## Images

The photograph of Frank is real and unchanged, cropped from `public/images/portraits/frank-presenting-oracle-2025.jpg`. The forks are renders made with `scripts/design/orchestrator-lab-forks.py`. Nothing else on the page is a picture.

## Checked

Reduced motion, keyboard, and 390, 768 and 1440 wide without sideways scroll. Web Interface Guidelines linter: 0 findings. Screens are in `screens/`.
