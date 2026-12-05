# Community & Open-Source First-Paint Fix (/open-source, /community)

Fixes production SSR first-paint visibility defects measured on `frankx.ai/open-source` (`7` `style="opacity:0"` traps) and `frankx.ai/community` (`20` `style="opacity:0"` traps) on `2026-12-05`.

## Root cause & minimal fix

- `app/open-source/OpenSourceClient.tsx`: `{...fadeUpHero}`, `{...fadeUp}`, and `initial="hidden"` on `containerVariants` mounted hero copy, philosophy prose, and all 4 product cards at `opacity: 0` on SSR HTML. Added `initial={false}` on those 3 motion containers while leaving `@/lib/motion` untouched.
- `app/community/page.tsx`: All 6 `<motion.section>` containers set `initial="hidden"` for child `itemVariants` cards (`20` `opacity: 0` SSR elements). Replaced all 6 with `initial={false}` while preserving ambient orb motion, `GlowCard` hover glow, and `WaitlistForm`.
- Regression coverage: `scripts/tests/community-first-paint.test.mjs` enforces zero `initial="hidden"` regressions on both files.

## Verification & capture boundary

- **Automated:** `node --test scripts/tests/community-first-paint.test.mjs scripts/tests/encoding-hygiene.test.mjs`, `node scripts/audit-marketing-claims.mjs --strict`, and `node .claude/ci/web-guidelines-lint.mjs --changed --base "origin/main"` (`0` errors).
- **Rendered screenshot capture boundary:** Local headless browser capture (`375px`, `768px`, `1440px`) is not attached here (`BrowserHub :9223` offline under host paging-file pressure, and `*.vercel.app` previews sit behind Vercel SSO protection).
