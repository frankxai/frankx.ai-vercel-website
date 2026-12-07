# Waitlist door

A visitor lands on /waitlist, usually from a free repo link such as `?source=motion-design-skills`, joins one launch list and leaves with a way to build today. The route answers 200 at www.frankx.ai. The source tag rides on the signup as referrer and `utm_source`.

## Decisions

- One column, max width 3xl, on the site's near-black field with two blurred emerald and cyan light sources behind the glass. Panels use the liquid glass tokens from `design.md`: white at 3–6 % fill, white at 10 % border, backdrop blur, 1.75–2 rem radius, one top highlight line on the form.
- Sentence case throughout. The eyebrow pill reads "FrankX waitlist", or "From motion design agent skills" for a known repo tag.
- A known repo tag shows its next paid product, the price from `data/products.json`, and the line "Checkout is not open yet". An explicit `intent` naming another product wins: the repo offer is hidden, the joined product is shown, and the tag stays only as attribution. Unknown or inherited-key tags (`constructor`) keep the generic page.
- Three next steps, each a live page with its own terms: the kernel (/acos, open source), playbooks (/playbooks), managed AI team (/work-with-me). No price or availability is stated that the destination does not state.
- Motion is limited to colour transitions and a 2 px arrow nudge on hover, both off under reduced motion. Focus rings use emerald 300 with a dark offset.

## Evidence

[Generic 375 px](screens/waitlist-375.png) · [generic 1440 px](screens/waitlist-1440.png) · [repo tag 375 px](screens/motion-375.png) · [768 px](screens/motion-768.png) · [1440 px](screens/motion-1440.png). Local Chromium captures of the production build. The two generic captures are quantised to 256 colours to stay under the 1 MiB media limit. Routing and attribution are covered by `scripts/tests/waitlist-intent.test.mjs`.

Source revision `eeef7670a74500080fd8124c51f659a8a0c6e079`. Portfolio design authority `e25fab4c5a0dac2ea8c7b91e9397972f5af4b454`. Related issue [#706](https://github.com/frankxai/frankx.ai-vercel-website/issues/706).

## Release

Reverting the PR restores the previous page. No data migration; existing signups keep their fields.
