# Design lock: /waitlist skill-repo source

- Scope: `/waitlist?source=<tag>` for visitors from the free skill repos. Plain `/waitlist` and `?intent=` render exactly as before.
- Direction: additive to the existing waitlist page. Same background, type scale, emerald eyebrow, glass form card. One new card names the next paid product with price, promise and an honest "checkout is not open yet" line.
- Copy: sentence case, no countdowns, no invented claims. Product promise and price come from `data/products.json` (Visual Creation Loop, $147).
- Responsive: checked at 375, 768, 1440; no horizontal scroll (scrollWidth equals viewport at each width).
- Motion: none added.
