# Academia asset manifest

1 December 2026. Eight stills generated for `/partnerships/universities` and the Amsterdam fellowship page. All are original generations with no reference image, no real campus and no institutional marks. No existing repository asset fitted the brief: the candidates under `public/images` were the Mini Frank studio art, a home-desk still and an annotated Arcanea schematic.

Source: ElevenLabs image flow `h87PZGySt8qq35Ig1RmM`, model `gpt-image-2.5-sunburst`, 1280 × 720, one take each (two for the hero; take B used). Stored as WebP under `public/images/partnerships/universities/academia/`.

| # | Asset | File | In use | Still needed |
|---|---|---|---|---|
| 1 | University of Tomorrow hero | `university-of-tomorrow.webp` | Public hero, Open Graph image | 2K or larger master, 9:16 phone crop, 1.91:1 social crop |
| 2 | Generative Studio | `generative-studio.webp` | Experience 01 and its detail view | 4–6 s preview loop |
| 3 | Venture Foundry | `venture-foundry.webp` | Experience 02 | 4–6 s preview loop |
| 4 | Intelligence Lab | `intelligence-lab.webp` | Experience 03 | 4–6 s preview loop |
| 5 | AI-Native Institution | `ai-native-institution.webp` | Experience 04 | 4–6 s preview loop |
| 6 | Human Potential Lab | `human-potential-lab.webp` | Experience 05 | 4–6 s preview loop |
| 7 | Starlight orbital object | `orbital-object.webp` | Not placed yet | Decide where the signature object lives; square master |
| 8 | Amsterdam establishing | `amsterdam.webp` | Amsterdam page hero | 2K master, 9:16 crop |

## Where finished media plugs in

- Experience previews: set `preview` on the experience in `content/partnerships/university-experience.ts`. The row renders a muted, looping, inline `<video>` with the still as poster.
- Flagship film (35–45 s): set `hero.film` in the same file. The hero then shows a "Watch the film" control. No audio autoplays.

## Before these ship to production

- Frank has not reviewed the stills. `taste.md` asks for a review pass on generated imagery before publication.
- At 1280 px the hero is soft on large and high-density screens. Regenerate or upscale to 2K or larger.
- Both hero stills carry an on-page caption stating they are concept visualisations and show no real campus.
