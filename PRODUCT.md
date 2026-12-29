# FrankX — Product

<!-- STARLIGHT-REPO-CONTRACT:START -->
## Starlight repository contract

Contract: `starlight.repo_profile.v2` · Team: `frankx-product-revenue-team` · Priority: `tier-0`
### Product role

Product and business source

### Primary outcome

Evidence-backed offers and content

### Portfolio ladder

Free/open proof → accessible paid packs → Personal AI CoE or domain edition → cohort/enterprise → premium Estate Sprint. Only adopt stages relevant to this product.

Measure CTA → lead → checkout → purchase → delivery → onboarding → activation, plus refund and support recovery where applicable.
<!-- STARLIGHT-REPO-CONTRACT:END -->

## Targets

Each row is a number from an existing budget, and the command that measures it. `.claude/skills/verify` runs every row. Add a row only with a number that already exists in a test or a measurement.

| Target | Number | Measured by |
|---|---|---|
| Homepage server HTML, production-equivalent bytes (ratchet; lower it whenever a change makes the page lighter) | 305,000 B | `pnpm test:homepage-html-budget:rendered` |

The issue behind that budget (#1369) states a longer-term target of under 140 KB. The test enforces only the 305,000 B ratchet above.
