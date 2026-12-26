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

## Name and language, 25 December 2026 (proposal, Frank decides)

Frank doubted every earlier name and asked for the language of buyers, partners and AI labs. We read 146 Reddit posts by owners and founders from the last year, Anthropic's guide for startups, Claude Frontier Academy, Y Combinator's current requests for startups and Garry Tan's talk on company brains.

- Owners say "run my business" (35 of 146 posts), "bottleneck", "AI-native", "company brain". "Orchestrat-" appears in 5, "agentic" in 1. Part of this follows from the search words, so read it as vocabulary and not as a ranking.
- Anthropic and Y Combinator use "AI-native company", and Anthropic calls its hands-on program a residency: practice on real cases, then a system at your own organization.
- Proposal: **AI-Native Residency**, with the headline "Rebuild how your company runs." Week two calls memory the company brain, and the offer names founders who are the bottleneck.
- "Residency" can suggest an accelerator or a place to live, so the first question on the page explains it. No owner used the word.
- The web address stays `/orchestrator-lab`.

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
