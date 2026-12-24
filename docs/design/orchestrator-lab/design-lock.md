# /orchestrator-lab: design lock

24 December 2026. Replaces the page that opened with "Your agents are waiting on you."

## Why it changed

Frank asked to study the AI labs and frontier companies first: their language, their look, and how they explain a product. We read 43 of their pages on 24 December 2026 and looked at every first screen.

| What they do | What we had | What we do now |
|---|---|---|
| Name a capability or a category in the headline, about six words | Opened with the visitor's problem | "Build the intelligence your company runs on." |
| Show one precise object that is the product | An invented inbox with five rows | A drawing of the system a member builds |
| Publish their own measurements | A test under small print | Take a part out of the drawing and see the measured result |
| Regular weight, wide space, one accent with a meaning | Heavy type and orange fields | Medium Geist, black and paper, gold only for the human |
| A claim, then its meaning in a lighter tone | Headline plus paragraph | The same two tones in every section |

## Decisions

- **Drawing.** Six plates, one for each week. Every number beside them belongs to the reference system: nine decisions and one stop in `mission.json`, five entries in `memory.jsonl`, three context files, five allowed actions and one that needs approval, six cases with three runs.
- **Switches.** Six setups, all measured on 22 December 2026 and published in `benchmark-2026-12-22.json`. No combination is calculated. A test compares the page with the file.
- **Gold.** Only for you, the founder: the top plate, the one action that needs approval, and the gold fork.
- **Sound.** The forks stay, silent until touched.
- **Motion.** The plates settle once, a signal runs down the stack, a removed plate slides out. With reduced motion everything stands still.
- **Unchanged.** Price, dates, refund terms, what is included, the form.

## References

Primary: Linear and Vercel, both already named in `taste.md`, for type, tone and space. Borrowed as principles: the diagram as the product (Inferact, Prime Intellect), the own benchmark on the front page (Cognition), the program described by what it makes of people (Y Combinator, Palantir AIP Bootcamp). No palette, typeface or graphic was copied.

## Assets

The photograph of Frank is real and unchanged, cropped from `public/images/portraits/frank-presenting-oracle-2025.jpg`. The forks are renders made with `scripts/design/orchestrator-lab-forks.py`. The drawing is SVG in `components/orchestrator-lab/Blueprint.tsx`.

## Still missing

Quotes from real people, with their names. A second provider's visual review. Safari, Firefox and real phones.
