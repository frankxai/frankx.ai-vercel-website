# Design lock: /muse, the AI team page

Author: Claude (Claude Code session), 23 December 2026. Revision 1.
Mission: frankxai/agentic-ops#855. Review state: not yet reviewed by another provider.

## Who and what

A founder or creator who already pays for two or more assistants and re-explains
the same work to each one. In one visit they should be able to say which job each
assistant owns, and leave with a draft of their own team.

Primary action: "Draft my team blueprint", which hands the person's own words to
the existing `/architect` desk. No second blueprint generator.

## Locked direction

One working scene and one plain sentence. The first screen shows a single task
moving between four seats, so the handoff is seen before it is explained.

- Headline: "Run your AI like a team"
- Scene: `components/muse/Relay.tsx`, CSS `offset-path`, no video or image asset
- Then, in order: two privacy switches, four seats, the blueprint box, the free kit, dated sources
- Type, colour and spacing come from the site's existing tokens

## Set aside

- A studio-table illustration: decorative, and says nothing about handoffs.
- A privacy-switch first screen: useful advice, but it frames the page as a warning.
- A prompt gallery: the prompts live in frankxai/prompt-library.

## Motion

The relay loops on wide screens. With reduced motion it holds still and every seat
stays readable. On narrow screens it becomes a vertical list.

## Claims

Product facts are in `lib/muse/facts.ts` with a checked date and official sources.
The page states no affiliation with Meta. Muse prompts are marked as not run by us.

## Acceptance

- 1440, 768 and 390 px: no horizontal scroll, headline and primary action on the first screen
- Keyboard: every control reachable, visible focus
- The words typed in the box arrive in `/architect`
- `scripts/tests/muse-hub.test.mjs` passes

## Open

- Screens under `screens/` are from the preview build of `452fd9269`, dark scheme.
- Checked there: all three widths, and typed words arriving in `/architect`. Keyboard focus order was not walked.
- Independent review by another provider.
