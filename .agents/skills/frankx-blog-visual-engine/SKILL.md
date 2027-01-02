---
name: frankx-blog-visual-engine
description: Build LCP-safe Studio 2027 blog headers, YouTube-grade crew thumbnail hooks, OG social cards, and InfoGenius Two-Layer architecture diagrams using FrankX Crew assets and deterministic provenance sidecars.
---

# FrankX Blog Visual Engine

Use this skill whenever creating or upgrading blog headers, OG social cards, thumbnail hooks, or technical diagrams for `frankx.ai`.

## Two-layer architecture rule

Never bake small technical labels, equations, or multi-column copy inside raster image generations. Separate every flagship visual into two layers:

1. **Raster plate (photography, studio 3D, Mini-Frank Crew):** Expressive lighting, tactile hardware, warm dusk/daylight contrast, clean lower-left negative space for overlay readability. Stored under `public/images/blog/studio-2027/` as `1600x900` WebP (`<=220 KB`) with a `1200x630` JPG OG derivative (`<=110 KB`) and `.vis.provenance.json` sidecar.
2. **Vector diagram (`components/blog/ArchitectureDiagram.tsx`):** Crisp inline SVG in obsidian `#0c0d11`, emerald `#10b981`, cyan `#06b6d4`, amber `#f59e0b`, violet `#a78bfa`. Sentence case on every `<text>` node (avoid four or more consecutive ALL-CAPS words).

## Crew identity and DAM source

Always check `data/studio-crew-dam-catalog.json` before commissioning a new plate. Canonical Mini-Frank likeness, core cast, and studio workshop masters already exist locally and map to the planned Google Drive master folder once OAuth write scope is restored.

## YouTube-grade thumbnail hook contract

Every indexed flagship or priority editorial post sets a crisp sentence-case `thumbnailHook` (4-7 words) in MDX frontmatter:

- State one concrete architectural takeaway or promise.
- Avoid contrast slogans (`X, not Y`, `X, never Y`, `isn't... it's`).
- Avoid stacked ALL-CAPS words or hype adjectives.
- Rendered cleanly over the lower-left vignette in `components/blog/BlogCard.tsx` and the upper-left badge in `components/ui/HeroImage.tsx`.

## Reusable CLI commands

Generate a hero WebP + OG JPG + provenance sidecars:

```bash
node scripts/blog-visual-pipeline.mjs \
  --ingest "C:/Users/frank/Downloads/Mini-Frank-Studio-Story-Reference.png" \
  --out public/images/blog/studio-2027/<slug>-hero.webp \
  --asset /images/blog/studio-2027/<slug>-hero.webp \
  --og public/images/blog/studio-2027/<slug>-og.jpg \
  --og-asset /images/blog/studio-2027/<slug>-og.jpg \
  --characters mini-frank,core-cast \
  --crop-y 0.45
```

Audit all indexed blog heroes for size (`<1.5 MB` hard gate, `<=300 KB` target), manifest registration, missing disk assets, and shared-byte groups:

```bash
node scripts/blog-visual-pipeline.mjs --audit
```

## Required visual checks

1. Visually inspect every newly emitted WebP and OG JPG via `read_file` before committing.
2. Keep original PNGs referenced by `data/blog-heroes.json` intact in `public/` (update the JSON entry when replacing an `article-cover` hero).
3. Register new `/images/blog/studio-2027/*` paths inside `data/blog-hero-manifest.json`.
4. Confirm `node --test scripts/tests/editorial-hero-assets.test.mjs` and `pnpm run content:check` both pass.
