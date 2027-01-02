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
- **Switches.** Three setups: everything in place, without memory, only the request. Taking a part out always makes the result worse, and a test checks that. The result is said in words first, with the count beside each setup. All were measured on 22 December 2026. The run without the three files and the runs with a second agent stay in the download, and the four-agent run is quoted in week four.
- **Music button.** On phones it is hidden on this page until a track is loaded, because it covered the labels of the drawing.
- **Gold.** Only for you, the founder: the top plate, the one action that needs approval, and the gold fork.
- **Sound.** The forks stay, silent until touched.
- **Motion.** The plates settle once, a signal runs down the stack, a removed plate slides out. With reduced motion everything stands still.
- **Unchanged.** Price, dates, refund terms, what is included, the form.

## References

Primary: Linear and Vercel, both already named in `taste.md`, for type, tone and space. Borrowed as principles: the diagram as the product (Inferact, Prime Intellect), the own benchmark on the front page (Cognition), the program described by what it makes of people (Y Combinator, Palantir AIP Bootcamp). No palette, typeface or graphic was copied.

## Assets

The photograph of Frank is real and unchanged, cropped from `public/images/portraits/frank-presenting-oracle-2025.jpg`. The forks are renders made with `scripts/design/orchestrator-lab-forks.py`. The drawing is SVG in `components/orchestrator-lab/Blueprint.tsx`.

## Blind comparison, 24 December 2026

Two fresh reviewers played founders with 18 and 25 people. They compared this page with the closest competing founder course, on phone and desktop, in opposite order and with brand headers hidden. Both chose this page: 72 and 65 out of 100 sure on the phone, 66 and 70 on the desktop. Reasons: price, dates and refund are visible before the call. The competitor won on named customers and visible instructors. Both hesitated here at "no reviews to show you yet" and at a benchmark we wrote ourselves.

Limits: both reviewers are models from the provider that built the page. One said it could guess the owner, because project instructions name Frank. This does not replace a reviewer from another provider or a founder.

## Still missing

Quotes from real people, with their names. A second provider's visual review. Safari, Firefox and real phones.

## Language, 25 December 2026

Frank rejected the slogans on this page ("take one thing out see what breaks its ai slop") and asked for the method, the techniques and professional explanations.

- **Headings name their subject.** The two-tone heading, a claim with a comeback behind it, produced a slogan in every section. It is replaced by one heading and one explaining paragraph. A test keeps it out.
- **Use the term of the field, then explain it once.** The switches are an ablation study: remove one layer, repeat the same work, compare the results.
- **Name the source.** Five published engineering references say what was found and where the Lab applies it. The Lab claims no affiliation.
- The section above, "A claim, then its meaning in a lighter tone", no longer applies.

## How the work is divided, 26 December 2026 (proposal, Frank decides)

Frank asked to go much deeper into what we do and how, and to align with the website review on agenticincome.ai.

- **One method, stated once.** Software handles what has one right answer, AI handles what needs judgement, and a person decides what has consequences. The AI's answer sits between two checks. This is how the website review and the reference system both work in code, so the page shows them step by step next to each other.
- **The only dark row is the AI.** It makes the order readable at a glance: rules, lookup, AI, check, decision.
- **Results include the errors.** The review was wrong in 8 of 40 statements, and the page says so beside the 18 of 18.
- **The buyer's own process gets the same division.** Each of the six examples names what the AI does, what software checks and what the owner decides.
- **Headline.** "Build an AI system that runs one real part of your company" replaces "Engineer the agent system your company runs on". It names the thing and its size.
- **The name stays Orchestrator Lab.** The proposal of 25 December to call it a residency is withdrawn. Four programme names are in use already.
- **A free step before the call.** The website review is linked once, below the comparison.

Sources of the statements: `lib/site-review/engine/reading.mjs` and `session.mjs` in agenticincome (quotations are looked up, sending is blocked), its page `/workbench/site-review` (the 40 statements), and case 02 of the reference system (invoice 1187).
