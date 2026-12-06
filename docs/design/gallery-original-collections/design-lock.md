# Gallery original collections

Two collections made for the gallery itself: Horizons (six places at first light) and The builders (six people at work). Their entries live in `lib/gallery/originals.ts` and publish through the existing catalogue, so each image gets its own page at /gallery/<collection>/<slug>, ImageObject JSON-LD, a sitemap entry with the image and an llms.txt line.

The collection page reuses the image page language: #0a0a0b ground, white text at reduced alpha, `rounded-[2rem]` lead surface, the 11px / 0.25em eyebrow, Poppins title, emerald as the only accent. A featured lead image runs full width, the rest sit in two columns at their real aspect ratio, and an odd last image takes the full row. No text animates; the only motion is a hover scale on images, turned off under reduced motion. Labels are sentence case.

A collection with no published image returns 404, has no card on /gallery, and is left out of the sitemap, llms.txt and the gallery JSON-LD (`getActiveCollections()`). The images land in a follow-up through `scripts/gallery/ingest-originals.mjs`, which writes web masters under 1 MiB and their sizes.

The call to action is the site's existing `EmailSignup` on the newsletter list, tagged `source=gallery-<collection>`.

Screens in screens/ were taken with flat placeholder images at the final sizes (1920x1086 and 1920x1275) to check layout at 375, 768 and 1440 px; none of them show horizontal overflow. They are replaced by real captures when the images land.
