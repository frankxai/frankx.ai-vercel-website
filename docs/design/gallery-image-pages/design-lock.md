# Gallery image pages

Every published gallery image gets its own page at /gallery/instruments/<slug> or /gallery/heroes/<slug>, so it can be found in image search, shared with its own social card and cited by AI search. The /gallery index now reads from the same catalogue, which fixes the empty grid and the NaN average score that the old, empty `data/gallery-curation.json` artworks list produced.

The image pages reuse the existing gallery language: the #0a0a0b ground, white text at reduced alpha, `rounded-[2rem]` surfaces, `rounded-full` buttons, Poppins for the title, JetBrains Mono for the prompt and the 11px / 0.25em eyebrow. Emerald is the only accent (tech spectrum). No text animates; the only motion is a hover scale on related thumbnails, turned off under reduced motion. Labels are in sentence case; the uppercase labels in the touched lightbox were removed.

The call to action is one quiet panel beside the details: the site's existing `EmailSignup` on the newsletter list, tagged `source=gallery-<collection>-<slug>`. It does not add a product to the governed waitlist registry. Share links are plain intent URLs for X, LinkedIn and Pinterest, so the page ships no extra client JavaScript.

Each page carries ImageObject JSON-LD with creator, credit, copyright notice, licence and acquire-licence fields, a BreadcrumbList, and an Open Graph image that is the artwork itself at its real size. The sitemap lists every image page with its image; /llms.txt gets a Gallery section.

Base revision: 0eb51a4. Release check covers 375 or 390 px phone, 768 px tablet and 1440 px desktop; screenshots are in screens/.
