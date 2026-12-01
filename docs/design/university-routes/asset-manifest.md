# Academia cinematic collection: asset manifest

1 December 2026, revision 2. Nine original images supplied by Frank as the "Academia — Cinematic Collection 2026-12-01". The original PNGs stay in the private brand library; this repository holds derivatives only and records no private storage locator.

All eight campaign images are concept visualisations of imagined places. None shows a real campus, and none shows a University of Amsterdam facility. The page says so in a caption on the hero and on the proposition image.

Derivatives: one WebP (quality 86) and one AVIF (quality 62) per asset at the original pixel size, under `public/images/partnerships/universities/academia/`. Pages reference the WebP through `next/image`, which serves AVIF or WebP at the width each device asks for. All eight WebPs are registered in `data/visual-registry.json` under category `academia-cinematic-2026-12`.

| # | Asset | Pixels | Source hash (sha256, first 16) | Placed on the university page |
|---|---|---|---|---|
| 01 | University website design reference | 1672 × 941 | not stored | Reference only. Not published. |
| 02 | University of Tomorrow hero | 1836 × 857 | `761ced8618e17e2e` | Hero and Open Graph image |
| 03 | Generative Studio | 1672 × 941 | `fdc13006a8ca71cc` | Experience 01 and its detail view |
| 04 | Venture Foundry | 1672 × 941 | `c7002f4aaeb6366d` | Experience 02 and its detail view |
| 05 | University courtyard | 1672 × 941 | `9c65268cc769853a` | Experience 04, The AI-Native Institution |
| 06 | Giant minds campus | 1774 × 887 | `33aefe03bac27d28` | The proposition ("Intelligence is becoming abundant") |
| 07 | Superintelligence research campus | 1774 × 887 | `217000f04c814b71` | Research programme, Humanity in the Age of Superintelligence |
| 08 | Intelligence atrium | 1672 × 941 | `2cdc7378cea64b96` | Experience 05, The Human Potential Lab |
| 09 | Human flourishing campus | 1672 × 941 | `321edb12eeaf6750` | Signature keynote backdrop |

Two stills generated earlier in this pull request remain: `intelligence-lab.webp` (Experience 03) and `amsterdam.webp` (Amsterdam fellowship hero). Six others were superseded by this collection and removed.

## What must not be copied from the design reference (01)

The reference mock-up carries a row reading "Used by leading institutions and teams at" above NVIDIA, OpenAI, Anthropic, Google, Adobe, ElevenLabs and Higgsfield marks. None of those companies is a customer. That row is not implemented, and the page keeps its two honest labels: "In daily use" and "Referral partner". The mock-up's "See the vision (1:48)" film tile is also not implemented because no film exists yet.

## Fit across other surfaces

| Surface | Best asset | Note |
|---|---|---|
| FrankX homepage and founder narrative | none recommended | Protected surface with its own identity. A change needs its own approved pull request. |
| University partnerships | 02 hero, 03, 04, 05, 08, 06, 07, 09 | Implemented here. |
| UvA REC Impact page | 04 only, if any | 04 shows canal houses, so it reads as Amsterdam. The others would suggest facilities the university does not have. The page keeps its own Amsterdam still. |
| Starlight Academy | 09, then 08 | "Education for the age of superintelligence." Lives in another repository. |
| Starlight Institute | 06 | "What happens when intelligence becomes abundant?" No public home yet. |
| Project Prometheus | 08 | Human advancement. No public home yet. |
| Research programme pages | 07 | Implemented in the research section here. |
| Keynote and workshop offers | 09 keynote, 03 and 04 workshops | Keynote implemented here. |
| Editorial and social | 02 (1.91:1 crop), 06, 09 | Crops not yet cut. |

## Still needed

- Larger masters. The originals are 1672–1836 px wide, which is soft on large high-density screens.
- A 9:16 phone crop of 02 and 1.91:1 and 1:1 social crops.
- The motion in `motion-briefs.md`.
