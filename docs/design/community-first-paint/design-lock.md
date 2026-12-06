# Community & Open-Source First-Paint Fix (/open-source, /community)

Fixes production SSR first-paint visibility defects measured on `frankx.ai/open-source` (`7` `style="opacity:0"` traps) and `frankx.ai/community` (`20` `style="opacity:0"` traps) on `2026-12-05`.

## Root cause & minimal fix

- `app/open-source/OpenSourceClient.tsx`: `{...fadeUpHero}` and `{...fadeUp}` set `initial={false}`, and `ProductSection` uses `useReducedMotion()` with a subtle SSR-visible reveal (`{ y: 12, opacity: 0.84 } -> { y: 0, opacity: 1 }`) so cards remain visible on first paint while preserving scroll choreography.
- `app/community/page.tsx`: All `<motion.section>` containers set `initial={false}` while preserving ambient orb motion, `GlowCard` hover glow, and `WaitlistForm`.
- Regression coverage: `scripts/tests/community-first-paint.test.mjs` enforces zero `initial="hidden"` / `opacity: 0` regressions on both files without brittle exact section-count coupling.

## Verification & capture boundary

- **Automated:** `node --test scripts/tests/community-first-paint.test.mjs scripts/tests/encoding-hygiene.test.mjs`, `node scripts/audit-marketing-claims.mjs --strict`, and `node .claude/ci/web-guidelines-lint.mjs --changed --base "origin/main"` (`0` errors).
- **Rendered screenshot capture boundary:** Local headless browser capture (`375px`, `768px`, `1440px`) and `axe`/`lighthouse` runs remain pending (`browseros-neo` offline on `127.0.0.1:9010`, `BrowserHub :9223` offline under host paging-file pressure, and `*.vercel.app` previews sit behind Vercel SSO protection).
