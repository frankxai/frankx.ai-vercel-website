# Products: available first

`/products` listed 33 records as equal cards. Nine could be used that day, 21 led to a waitlist and three said "apply". The strongest free item, the open-source Agentic Creator OS repository, was missing. This change orders the page by what a visitor can do now.

Governing source: `docs/design/products/DESIGN.md`, `design.md`, `taste.md`.

## Directions compared

1. Keep the 33-card grid and add clearer status labels. Rejected: it still buries what works under what does not exist yet.
2. Turn the page into a sales page for Founder's Circle. Rejected: it duplicates `/founders-circle` and hides the free work.
3. Order the shelf by availability: code, tools, books, one application, then planned kits in a closed list. Chosen.

## Copy and claims

- ACOS counts and license come from `scripts/verify-public-surface.mjs` in the public repository, run on 22 December 2026: 182 skills, 85 commands, 9 hooks, Apache-2.0. Agent counts stay off both pages, in line with #1512. Both `/products` and `/acos` read them from `lib/acos/public-surface.ts`.
- Founder's Circle price, hours, brief and personal review match `/founders-circle`.
- Books use the current jackets and titles from `app/books`, and the total comes from the registry.
- Structured data offers only the nine records a visitor can use, all at zero price.
- Planned kits show no price. Their pages and URLs are unchanged.

## Known limits

The captures come from a local server. Core Web Vitals were not measured. `/acos` received factual corrections only; its architecture image still has the old counts drawn into it.
