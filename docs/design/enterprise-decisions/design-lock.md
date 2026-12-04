# Enterprise architecture decisions

**Owner and route.** FrankX, `/enterprise`, based on `0eb51a4b06b6837c6ce9f877121ab75304d3b6aa`. An engineering lead who has an AI pilot must decide whether to commission design work, establish a team practice, or study the architecture first. The primary action opens the existing Studio with its current terms. One path still leads to the personal workshop.

## Why this composition

The production page promoted a personal workshop as its main enterprise action and closed with an instruction to its own author. The Studio already sells an assessment, a sprint and a practice-building engagement. No new offer, pricing or claim of a delivered customer project is needed.

| Direction considered | Reading and interaction | Decision |
| --- | --- | --- |
| Studio intake letter | Single type-led column. The visitor reads a letter, then opens the existing inquiry. | Too little evidence before contact. |
| Architecture decision sheet | Oversized question beside a light annotated billing example. An ordinary disclosure shows the exception. The lower page connects buyer questions to the existing offers and guide. | Selected. The example shows the decision a team would work on, and its exception fits on a phone. |
| Field-guide index | Dark page of linked guide excerpts, with technical navigation ahead of the consulting offer. | Better suited to the existing architecture hub. |

## Design authority and evidence

The page uses the existing Poppins, Inter and JetBrains Mono families. The support-desk example is an original typeset figure and is explicitly labeled. It introduces no external media, provider marks, customer data, endorsements or new identity work. Shared navigation and social preview artwork come from the existing site.

The disclosure works with Enter, Space and no page-specific JavaScript. Its chevron changes direction with the expanded state; no transition, scroll listener or animation runs. The pricing and intake experience stays with the Studio. The diagram calls the refund initiator a billing owner and never asks visitors to supply a transaction or share customer data.

Sources include `app/work-with-me/StudioClient.tsx`, `app/ai-architecture/page.tsx`, `components/ai-architecture/pillar/PillarGuide.tsx` and the existing personal workshop. Editorial and design authorities are the site’s `design.md`, `taste.md`, `CREATOR.md`, FrankX’s brand pack and the [portfolio constitution at e25fab4](https://github.com/Starlight-Intelligence/starlight-design-intelligence/blob/e25fab4c5a0dac2ea8c7b91e9397972f5af4b454/portfolio/frontier-experience-constitution.md).

Production-baseline and locally rendered candidate captures are under `screens/`. The hosting preview, independent final-head review, CI and stable-domain inspection are release gates.
