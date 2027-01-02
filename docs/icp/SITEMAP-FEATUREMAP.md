# Sitemap and feature map: frankx.ai

Author: Claude (Sonnet 5.5), 2026-12-10, revision 1. Review state: unreviewed draft. Every audience, price and funnel row is a hypothesis until waitlist answers or sales confirm it.
Routes were counted from `page.*` files on `origin/main` on 2026-12-10. Counts in parentheses are page files in that section. Live state comes from the 2026-12-09 commerce probe.

## Sitemap by job

| Job | Routes | Note |
|---|---|---|
| Hub and routing | `/`, `/start-here`, `/start`, `/path`, `/map`, `/work`, `/linktree` | Routes people by audience |
| Products and offers | `/products` (16 pages incl. vibe-os, agentic-creator-os), `/pricing`, `/playbooks`, `/templates`, `/shop`, `/checkout`, `/downloads` | Checkout broken (`/api/checkout` returns 404): send to waitlist until gated |
| Content and resource hub | `/blog`, `/insights`, `/research`, `/resources`, `/library`, `/guides`, `/prompts`, `/prompt-library`, `/tools` | Stream A: add disclosure, comparison pages, affiliate rules |
| Learning and community | `/courses`, `/students`, `/university`, `/workshops`, `/inner-circle`, `/founders-circle`, `/tribe`, `/allies`, `/partners`, `/partnerships` | Circle funnel entry points |
| Creator and world | `/music`, `/music-lab`, `/books`, `/soulbook`, `/gallery`, `/design-lab`, `/studio`, `/alea`, `/familie`, `/experiences` | Large surface, personal and brand; keep out of the product funnel |
| Agents and architecture | `/ai-architecture`, `/ai-ops`, `/agents`, `/agent-hub`, `/acos`, `/llm-hub`, `/cloud`, `/sis`, `/starlight` | Link to the Starlight product home; do not duplicate it |
| Capture and trust | `/newsletter`, `/waitlist`, `/unsubscribe`, `/assessment`, `/assess`, `/legal`, `/privacy`, `/terms` | Use the shared demand-capture package |
| Internal | `/admin` (26 pages), `/dashboard`, `/ops`, `/portal` | Keep out of the sitemap and out of the nav |

## Gaps to revenue or trust

| Area | State | Next step |
|---|---|---|
| Checkout | `/api/checkout` returns 404 | Point buttons at the Blueprint or waitlist |
| Surface sprawl | 589 pages | Prune the nav to the audience routes; park the rest without deleting |
| Affiliate and resource hub | Pages exist, rules not enforced | Adopt the disclosure and non-affiliate-alternative rules from agenticincome |
| Newsletter | About 29 subscribers, never sent | First send is the cheapest unused asset |

## Not in this PR

No code, copy, checkout, env or DNS changes. Money paths and public claims need Frank and a different-harness signer.
