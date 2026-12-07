# FrankX AI Prompt Library

- Production baseline: `31246d00471beef14707602f3a98da7f58986dfb`, captured at 1440, 768, and 390 CSS pixels.
- Owning route: `/prompt-library` for browsing and customization. `/prompts` explains the production method and keeps its own canonical.
- Portfolio design reference: [Frontier Experience Constitution](https://github.com/Starlight-Intelligence/starlight-design-intelligence/blob/e25fab4c5a0dac2ea8c7b91e9397972f5af4b454/portfolio/frontier-experience-constitution.md), checked against the local design and taste contracts.
- Artwork: existing [prompt-engineering workshop cover](/images/blog/prompt-engineering-mastery-workshop-hero-v8.jpg). The tracked original has SHA-256 `11369cd65fa016dfa7cd94f58b5a7748a460320dfb510d777b4d4b555d441637`. The artwork has no informational content and uses an empty alt attribute on the library. The social image has an editorial label.

## Direction

| Direction | Tradeoff |
| --- | --- |
| Filter-first directory | Direct access for familiar readers. New readers must already know which task and model family to select. |
| Task-first directory | Two worked entry points orient new readers, with a direct jump to the existing catalog. Selected. |
| Workbench-first landing | Demonstrates editing immediately, but gives one pattern disproportionate prominence and duplicates the detail route. |

The site reuses its dark surfaces and emerald accents. New controls are native inputs, buttons, and links. The layout adds no animation. Prompt input is transient in the tab and can be exported through the clipboard. On clipboard failure the preview stays selectable. Search filters, pattern URLs, and provenance and evaluation tabs stay available. Model adaptations only appear when public source files resolve.

The catalog records a model evaluation only when there is a score, run date, and positive test count. Static review and pending audit are labeled separately. The worked examples are editorial demonstrations. The existing Creator Prompt Vault destination is described as a free launch list.

Rollback: revert the website change through the same PR and deployment pipeline. The prompt corpus and user input remain outside the website changes.

## Browser evidence

- The committed screenshots are local renders of the candidate route and component source with the owning Tailwind configuration and artwork. The scoped harness substitutes the root shell and signup so those elements and production fonts require the full preview. Library and detail main regions returned zero axe WCAG A/AA findings.
- Library at 320, 390, 768, and 1440 px had no horizontal overflow. Checked HTML canonical and collection schema, filtered results, example input selection, literal input rendering and clipboard copy, tabs for evaluation, examples and provenance, and FAQ expansion.
- The eager hero request addresses a Next browser warning in the first capture. Its placement and image bytes remain identical. Full preview and production routing checks are tracked in the pull request.
