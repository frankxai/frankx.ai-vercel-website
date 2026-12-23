# AI Architect

A visitor describes one job, answers up to three questions and leaves with a one-page blueprint and one next step. The page is `/architect`. The self-run architecture review at `/ai-architect` is unchanged.

## Directions compared

| Direction | Verdict |
| --- | --- |
| A chat thread with bubbles | Rejected. The result is buried in a scroll, and it looks like every support widget. |
| B drafting desk: question on the left, sheet on the right | Chosen. The visitor sees what they are working towards from the first screen, and the result is one page they can print. |
| C form wizard with fixed fields | Rejected. Fixed fields cannot ask the question that this visitor's answer raises. |

## Decisions

- The sheet is paper (`#f3efe6` with `#171915` ink) on the site's near-black field. Emerald marks agent steps and the primary button.
- "How the work moves" gives each step to You, Software or Agent. A filled square, an open square and a green dot carry it, always with the word beside the mark.
- Before the first answer the sheet shows an example, labelled as an example.
- One question at a time, with suggested answers, a free-text box and "Write it now" to skip ahead.
- One next step, chosen from a fixed list in `lib/architect/offers.ts`. The model picks an id and writes the reason. It cannot write a link or a price. Partner links say whether Frank earns from them, using the same check as `/go/`.
- No email gate. Copy, download and print are free.
- If the agent is closed or fails, the visitor's words go back in the box.
- Start over can be undone.
- Motion: sections of the sheet fade in over 240 ms while it is written, and the waiting mark pulses. Both are off under reduced motion.

## Evidence

Start: [390 px](screens/start-390.png) · [768 px](screens/start-768.png) · [1440 px](screens/start-1440.png)
Question: [390 px](screens/question-390.png) · [768 px](screens/question-768.png) · [1440 px](screens/question-1440.png)
Blueprint: [390 px](screens/done-390.png) · [768 px](screens/done-768.png) · [1440 px](screens/done-1440.png)
Closed: [390 px](screens/closed-390.png) · Print: [A4](screens/print.png)

Local Chromium captures with a scripted answer in place of the model. New page, so there is no earlier version to compare. Behaviour is covered by `scripts/tests/architect.test.mjs`.

Web Interface Guidelines audit: five findings fixed (autocomplete, a dead submit button, loading labels, clearing without undo, printing). Waived because the house style differs: title case and numerals for small counts. Portfolio design authority `c0315935c10c6bd37fa74ed88ea0b13482c19d4b`. Related issue [#706](https://github.com/frankxai/frankx.ai-vercel-website/issues/706).

## Release

`ARCHITECT_ENABLED=false` closes the agent without a code change. Reverting the PR removes the page. Nothing is stored except hourly and daily counters.
