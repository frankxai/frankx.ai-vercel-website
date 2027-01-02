---
name: verify
description: Proves a change in frankx.ai-vercel-website works by running its real checks, opening the affected pages and measuring the homepage HTML budget. Use before saying a change is done, before marking a PR ready, and whenever someone asks "did you check it".
metadata:
  owner: Frank
  status: active
  defers_to: outside-judge
---

# Verify frankx.ai-vercel-website

This is the repo-specific half of `outside-judge`. `outside-judge` says what counts as proof; this file says which commands produce it here. Report the evidence rung you reached. Reading the diff is rung 1 and is not evidence.

For any UI change, run the `web-release-gate` skill first. `design.md` and `taste.md` outrank every skill in the pack.

## 1. Static checks (always)

```
pnpm install --frozen-lockfile
pnpm run type-check
pnpm run lint
pnpm run ai-slop:audit:strict
```

These three, plus `pnpm run build`, are the required checks in `.github/workflows/ci.yml`.

## 2. Tests for the touched area

Run the narrowest suite first, using the `test:*` script that names the area (for example `pnpm test:homepage-release`, `pnpm test:library`, `pnpm test:checkout-sku`). Then:

```
pnpm test
pnpm run merge:gate
```

Run `merge:gate` before marking any substantial PR ready. It covers the contract, claims, strict-language and internal-link checks.

## 3. See it running

```
pnpm run build
pnpm dev
```

Open every route the change touches. Always include `/` when anything under `components/home/**` or `app/page.tsx` changed; those are protected surfaces (`.github/protected-surfaces.json`). Use the pages as a visitor would: follow the primary call to action, submit the form on any capture surface, and open one blog and one library page. Capture screenshots at 1440, 768 and 390 px, read the browser console and fail on any new error. The repo's Playwright setup is `playwright.config.ts`.

Screenshots go under `docs/design/<scope>/screens/`, as `.github/pull_request_template.md` asks. Hand the reviewer the Vercel preview URL, not a description.

## 4. Measure the targets

Run each command in the Targets table of `PRODUCT.md`. Paste the number next to the target. A missed target is a failed verification even when every test is green.

## 5. Report

One block, in this order: what changed, commands run with results, evidence rung, preview URL and screenshots, targets measured, what was not checked. Anything not run is named as not run.

## When verification fails

Fix the cause and run the failing step again. After two failed fixes for the same step, stop and report what is known. For every piece of context that would have prevented the miss, propose one line for `CLAUDE.md`.
