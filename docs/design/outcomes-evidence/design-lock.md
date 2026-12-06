# Public Outcomes & Self-Service Ledger (/outcomes)

The route `/outcomes` owns the public self-service showcase on `frankx.ai`, backed by `data/outcomes-snapshot.json` and validated by `scripts/tests/outcomes-snapshot.test.mjs`.

## Design contract & visual tokens

- **Design constitution revision:** `e25fab4c5a0dac2ea8c7b91e9397972f5af4b454`
- **Palette & containers:** `#090a0d` base background, `#111216/90` cards with `border-white/[0.08]`, emerald accent (`border-emerald-500/30 bg-emerald-500/10`) reserved strictly for `Verified` tags, and amber (`border-amber-500/30 bg-amber-500/10`) reserved strictly for `Target model` tags.
- **First paint & motion hygiene:** Pure Server Component (`opacity: 0` traps forbidden, `transition-all` forbidden, explicit `focus-visible:outline` on interactive links).
- **Content separation:** Every record declares `basis: "verified" | "target"`; public repository links only (private repositories blocked by unit test).

## Responsive layout & verification posture

- **Breakpoints:** `375px` stacked single-column, `768px` (`sm:grid-cols-2`) two-column funnel grid, `1440px` desktop three/four-column cards.
- **Automated gates:** `scripts/tests/outcomes-snapshot.test.mjs` (`3/3` pass), `scripts/audit-marketing-claims.mjs --strict` (`0` findings), and `.claude/ci/web-guidelines-lint.mjs` (`0` errors).
- **Rendered screenshot capture boundary:** Local headless browser screenshot capture (`375px`, `768px`, `1440px`) and `axe`/`lighthouse` runs remain pending (`browseros-neo` offline on `127.0.0.1:9010`, `BrowserHub :9223` offline under memory floor, and anonymous HTTP fetches on `*.vercel.app` previews hit Vercel SSO protection). Visual PNG capture and Lighthouse/axe remain an explicit pre-merge verification item.
