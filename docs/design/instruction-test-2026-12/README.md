# Do the instructions change the work?

30 December 2026. One task, nine runs, the same model and facts: design and write the landing page for the €300 strategy session. Only the instruction file differed.

![First screens by instruction file](first-screens.webp)

| Instructions | Words | Average score, out of 40 | Distinct, out of 10 |
| --- | --- | --- | --- |
| The old `CLAUDE.md` and `AGENTS.md` | 4,711 | 23.6 | 3.2 |
| Rewritten and shorter | 1,979 | 25.0 | 4.1 |
| Rewritten, plus "Choose the direction before you build" | 2,129 | 30.4 | 8.0 |

Three judges scored screenshots under neutral letters, in different orders, and were not told that the instructions differed. All three ranked the same two pages first and second. Both came from the third row.

## What it showed

- **Length was not the main problem.** Cutting it by more than half moved the score by about one point.
- **Sameness was.** All six pages in the first two rows have one layout: headline and pill button on the left, pale card on the right. `/advisory` had it too.
- **Naming the default and choosing against it worked.** Each page in the third row says which directions it beat.
- **Accuracy held in every arm.** The facts contained a wrong sum on purpose, and all nine runs caught it.
- **The old file told agents to stop** when a voice source could not be opened, and two of its sources could not be opened from a cloud session. All three page runs went on anyway and said so. They used 16 to 22 tool calls against 7 to 11 for the new ones.

## Limits

Nine runs of one task, judged by models of the same family that made them. The third row also began to share an idea of its own: all three pages are built on correspondence. Scores measure screenshots; nobody has bought anything. Repeat the test with another task before treating the rule as settled.

`/advisory` and `/mentorship` now open with the winning idea, a client's message with Frank's notes, using the figures of the finished examples on those pages.
