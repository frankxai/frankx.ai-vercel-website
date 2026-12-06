# Ask advisor

A visitor on /ask describes what they are building and gets a short answer, links to real pages on this site, one recommended next step, and, when they want help, an enquiry they review and send themselves. Before this change /ask was a static FAQ with no inference behind it.

## Decisions

- **Direction: an advisor inside the /ask hero.** Compared with a global floating drawer (the pattern in PR #1382), which hides the advisor behind a button and converts poorly, and with a new /ask/advisor route, which splits traffic and needs a new URL. The hero placement uses the empty right half of the existing hero at 1440 px, stacks below the copy on mobile, keeps the FAQ and every URL unchanged.
- **Grounding over memory.** The model can only cite pages and products returned by two tools that read `data/route-index.json` and `data/products.json`. Family, friends, admin, internal prototype and checkout routes are excluded at the data layer. The recommendation tool rejects any path that is not a public route.
- **Availability follows checkout.** A product `lib/checkout-products.ts` marks not for sale is shown as "Not on sale yet", whatever its marketing badge says.
- **The visitor sends, not the model.** `draftEnquiry` produces an editable form; the visitor adds name, email and consent, then posts to the existing `/api/intake`. No message reaches Frank without that click.
- **One action per recommendation.** The next-step card carries a single button. The hero keeps its existing two links.
- Built on the repo's tokens rather than AI Elements: AI Elements targets Tailwind v4 and this repo is on Tailwind 3.4. Same anatomy (conversation log, message, tool result, prompt input).
- No entrance animation. Colour transitions only; nothing moves under reduced motion.

## Bounds

Model `anthropic/claude-haiku-5.5` through the Vercel AI Gateway (registry ring: adopt). Per request: 16 messages, 1,200 characters per visitor message, 48 KB body, 4 model steps, 900 output tokens, 45 s timeout, 8 requests per minute per client. Without Gateway credentials the route answers 503 with a readable message; it never fakes an answer. Every completed turn logs `advisor.turn` with input tokens, output tokens and cost in USD, computed from the Gateway catalog price read 2026-12-06 ($0.10 per million input tokens, $0.50 per million output tokens).

## Evidence

Before: [375](screens/before-375.png) · [768](screens/before-768.png) · [1440](screens/before-1440.png). After: [375](screens/after-375.png) · [768](screens/after-768.png) · [1440](screens/after-1440.png) · [375, offline response](screens/after-375-offline-state.png). Local Chromium captures of the dev server, dark theme (the site has no light theme on /ask). No horizontal scroll at any width. Keyboard reaches the advisor input.

Grounding, privacy and availability rules: `scripts/tests/advisor-grounding.test.mjs`, 8 pass, 0 fail; mutation-checked by removing `/familie` from the exclusions and by disabling the closed-checkout rule, both of which fail the suite.

Real inference is verified on the Vercel preview, not locally: this environment has no Gateway credentials.

## Release

Reverting the PR restores the static /ask page. No data migration. The new `advisor` rate-limit scope is independent of `intake`.
