# Newsletter OS — Substack layer (2027)

**Written:** 2026-12-04
**Owner:** Frank Riemer
**Extends:** `content/strategy/newsletter-cadence-2026.md` (cadence, structure, voice, metrics stay in force)
**Config:** `data/substack-publications.json`
**Full plan with launch copy:** private artifact "Newsletter Operating System" (claude.ai)

## The model

Three publications, one reader journey. **FrankX is the person, Starlight is the lab, Arcanea is the world.**

| Publication | Brand | Cadence | Paid | Founding |
|---|---|---|---|---|
| Signal Loop | FrankX | Fri 11:00 CET | Inner Circle $12/mo, $120/yr | Patron $600/yr |
| Starlight Field Notes | Starlight | Tue, biweekly then weekly | Mission Briefs $20/mo, $200/yr; team $800/yr | Lab Partner $2,000/yr |
| Arcanea Stream | Arcanea | Sun 09:00 CET | Mage $9/mo, $90/yr | Archmage $250/yr |

## Decisions

1. **Substack sends, frankx.ai is canonical.** Substack carries first run and network discovery (Notes, recommendations, app). Evergreen spotlights republish to `/blog/` 7 days after send under the existing `crossPost` rule, canonical on frankx.ai.
2. **Resend stays for products.** ACOS buyer, workshop and transactional sequences remain on Resend. The Substack list is exported every Sunday so the audience stays owned.
3. **Streams consolidate.** `creation-chronicles` and `music-lab` fold into Signal Loop (Studio becomes a monthly section). `ai-architect` folds into Field Notes. `arcanea` becomes Arcanea Stream. `investor` stays on Resend.
4. **Restart protocol applied.** Issue 8 (`issues/issue-8.mdx`, `restart: true`) acknowledges the gap since Issue 7 on 2026-06-27, as the cadence doc requires.
5. **Paid opens 2027-01-15** after four consecutive free issues prove the cadence. Founding tiers are visible from launch.
6. **Employer wall.** Public sources and own builds only; every about page carries a views-are-my-own line.

## Launch dates

- 2026-12-11 Signal Loop Issue 8
- 2026-12-13 Arcanea Stream 01
- 2026-12-15 Starlight Field Notes 01
- 2027-01-15 Paid tiers open, joint launch issue
- Early March 2027 day-90 review: tiers, prices, cadence

## Weekly loop (additions to /newsletter-week)

Monday: one source note from Frank feeds all three publications plus social cuts. Wednesday: `@integrity-guard` and `/seo-check` on all three drafts, Arcanea names checked against `.arcanea/lore/CANON_LOCKED.md`. Thursday: Frank edits Signal Loop, approves the others. Sunday: list export and metrics in `/palace`.
