# Skills: install first

`/skills` is where the library README, llms.txt and the architect pages send people who want a skill. The page explained the format well and made installing hard. Production on 29 December 2026 had these faults:

- At 375 px the heading rendered 508 px wide and was cut off at the right edge, along with the intro and the buttons.
- At 1440 px the example file ran off the page.
- The install command uses a plugin name that is being retired in frankxai/claude-skills-library#175.
- All four "trigger phrases" named things that are not skills in the library. Two of them appear nowhere in it.
- Three buttons competed in the hero, and none of them installed anything.

Governing sources: `design.md`, `taste.md`, `CREATOR.md`, and in starlight-design-intelligence at d2486a3 `brand-packs/frankx/` (PRODUCT-MARKETING, POINT_OF_VIEW, COPY, BRAND, NARRATIVE) and `portfolio/frontier-experience-constitution.md`.

## Reader, job, action

A builder who already uses a coding agent wants one useful skill in their project. The action is copying one install command. The second action, for people who are not ready, is the newsletter, asked for beside the test results. The commercial route is `/work-with-me` at the close.

## Directions compared

1. **Directory.** Search and filter the whole library. Rejected: skills.sh already does this with install counts, and a list of 151 leaves the choice to the reader. Reopen when enough skills have passing tests to sort by them.
2. **Repaired explainer.** Keep the page order and fix the layout and the command. Rejected: the visitor still reads five sections before finding something to use. Reopen if search visits to the comparison table fall.
3. **Install first.** The hero is the installer. Test results come second, then the free checking kit, then the reference material that already ranks. Chosen.

The three were compared in writing. Directions 1 and 2 were not rendered.

## Copy and claims

- Library size is 151, from `.claude-plugin/marketplace.json` at f9b6a25.
- The results table copies `packs/skills-with-evals/results/2026-10-06/table.md`. The headline names what the reader gets, as the brief requires. The first sentence under it says that none has passed, because none has. The two rows with invalid prompts are labelled as invalid.
- Kit output comes from a run on 29 December 2026 and shows two of its checks.
- Install folders were read from real installs with skills CLI 1.13.0: all six skills once, covering Claude Code, Codex, Gemini CLI and Cursor.
- `github-code-review` was left out of the six because its instructions depend on another tool.
- The library plugin is described through the `/plugin` list, so the instructions work before and after its rename.

## Kept

URL, title, meta description, CollectionPage and FAQPage data, the comparison table, all thirteen internal links, and the four existing questions. `scripts/tests/skills-hub-contract.test.mjs` holds the links, the commands and the stated test result.

## Motion

None beyond colour changes on hover and focus.

## Known limits

Captures come from a local production build. Core Web Vitals were not measured in the field.
