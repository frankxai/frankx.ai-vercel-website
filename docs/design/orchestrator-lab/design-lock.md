# The Orchestrator Lab, /orchestrator-lab

Design kernel e25fab4c5a0dac2ea8c7b91e9397972f5af4b454 (Frontier Experience Constitution). Brand pack: FrankX. Base revision 0fa1f77.

**Reader and job.** A founder, architect or senior professional who uses AI most days and answers for what it does. The page should make them ask for a 20-minute call.

**Capture.** The route is new, so there is no earlier version to capture. `/lab`, `/labs` and `/cohorts` are unchanged.

## Three directions

| | Opens with | Verdict |
|---|---|---|
| 1. The forks | Six steel tuning forks and one gold one | **Chosen.** One object explains the offer: agents do the playing, a person gives the note. It also belongs to Frank, who composes. |
| 2. The score | The timeline of a real run | Kept as the lower half of the scene. Alone it reads as a project plan. |
| 3. The letter | A client letter with a guess in it | Kept as the second section. Alone it hides what is for sale. |

## Decisions

- **Soul spectrum only.** Two golds (`#e9b65a`, `#f0c274`) are sampled from the lit fork, so the button and the metal match. No emerald or cyan in the page body.
- **One serif word**, "note", in the headline. Poppins and Inter do everything else.
- **One set piece.** The scene is rendered eight times for each screen shape: once dim, then once for each fork's own light. The page stacks the renders with `screen` and changes opacity, so the light follows the pointer and the recorded run. There is no WebGL and no canvas. All sixteen images together stay under 200 KB.
- **Sound is asked for.** Forks ring when clicked, or when the reader starts the run. Nothing plays by itself. Pitches are A major; the reader's fork is A.
- **Reduced motion.** No arrival sweep and no easing between light levels. The run still plays because the reader starts it. Everything readable without it.
- **No text animation**, no scroll pinning, no countdown, no crossed-out price.
- **The music dock** uses the existing corner chip on this route, as on `/blueprints`. The wide bar covered the timeline.

- **Phones get a call bar** between the first screen and the form, because the form sits far down the page.

## Independent review, 22 December

A separate reviewer on another model read and used the production build and asked for changes. Fixed: the page did not say it replays the one six-agent run in five that failed; the heading above the measurements claimed too much; the answer appeared off screen; payment terms and entry requirements were missing; phones had a long way to the form; the replay speed was not stated. Not changed: keyboard users pass the seven forks before the play button. The first frame on slow 4G arrives at 3.1 s, held by the site-wide stylesheet, as on `/cohorts`.

## Evidence behind the copy

`public/data/orchestrator-lab/test-2026-12-22.json` holds every prompt, output, time, cost and grade. `scripts/tests/orchestrator-lab.test.mjs` fails if a number, quote or timing on the page stops matching it.

The first grading rule for the bakers was wrong and was corrected before publication. The page says so.

Not claimed: that the finding holds beyond these two jobs, any income, any outcome for a past member (there are none yet).

## Sources

- Renders: `scripts/design/orchestrator-lab-forks.py`, made for this page. No stock, no generated imagery.
- Photo: cropped from `public/images/portraits/frank-presenting-oracle-2025.jpg`, already published on `/about`. The slide is outside the crop.
- Talks: public YouTube videos, linked and not embedded. The list is free and asks for nothing.
