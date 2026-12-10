# Architecture Snapshot

## Repository Map

1013 modules, 15914 symbols, grouped by area. Every module is in `facts.jsonl`, or query_facts(kind="module").

| Area | Modules | Symbols | Languages |
|------|---------|---------|-----------|
| `app` | 710 | 5221 | typescript |
| `scripts` | 29 | 3857 | python, typescript |
| `lib` | 58 | 2660 | typescript |
| `components` | 117 | 1719 | typescript |
| `.claude` | 45 | 1423 | python, typescript |
| `data` | 7 | 389 | typescript |
| `templates` | 12 | 179 | typescript |
| `content` | 8 | 105 | typescript |
| `types` | 1 | 87 | typescript |
| `emails` | 5 | 66 | typescript |
| `benchmarks` | 3 | 56 | typescript |
| `public` | 6 | 39 | typescript |
| `tests` | 1 | 37 | typescript |
| `docs` | 2 | 20 | typescript |
| `.` | 1 | 17 | typescript |
| `.shared` | 1 | 11 | python |
| `content-universe` | 1 | 11 | typescript |
| `email-templates` | 1 | 9 | typescript |
| `keystatic-frankx` | 4 | 7 | typescript |
| `hooks` | 1 | 1 | typescript |

Largest modules:
- `scripts` — 1940 symbols (python)
- `lib` — 1205 symbols (typescript)
- `scripts/tests` — 639 symbols (typescript)
- `data` — 315 symbols (typescript)
- `scripts/agents` — 213 symbols (typescript)
- `.claude/skills/gstack/browse/src` — 193 symbols (typescript)
- `components/ui` — 131 symbols (typescript)
- `.claude/skills/gstack/scripts` — 120 symbols (typescript)
- `scripts/image-ops` — 118 symbols (typescript)
- `scripts/diagrams` — 103 symbols (typescript)
- `components/blog` — 97 symbols (typescript)
- `lib/research` — 95 symbols (typescript)
- `app/music-lab/games/rhythm-duel` — 94 symbols (typescript)
- `scripts/intelligence` — 94 symbols (typescript)
- `lib/prompt-hub` — 88 symbols (typescript)
- `.claude/skills/anthropic/slack-gif-creator/core` — 87 symbols (python)
- `types` — 87 symbols (typescript)
- `scripts/workshops` — 82 symbols (typescript)
- `.claude/skills/gstack/test/helpers` — 81 symbols (typescript)
- `lib/demand-capture` — 80 symbols (typescript)

## Extraction Quality

- Files parsed: **4854** / 9086 seen (70 file(s) + 10 directory tree(s) skipped by ignore globs)
- Parse errors: 0

## Architecture Pattern

**Architecture pattern: nextjs** (confidence: 92%)

Recognised nextjs from directory names: 901 of 976 typescript modules classified — 97% of this repository's 1006 modules. Of 2356 imports between ordered layers, 2345 run inward and 11 against it (100% obey the order); the 11 are reported separately below.

Layer mapping:
- module ".claude/hooks" maps to layer "hooks"
- module "app" maps to layer "pages"
- module "app/(landing)" maps to layer "pages"
- module "app/(landing)/connect" maps to layer "pages"
- module "app/(landing)/connect/qr" maps to layer "pages"
- module "app/(rails)" maps to layer "pages"
- module "app/(rails)/canon" maps to layer "pages"
- module "app/(rails)/canon/[slug]" maps to layer "pages"
- module "app/(rails)/on-consciousness" maps to layer "pages"
- module "app/(rails)/on-consciousness/[slug]" maps to layer "pages"
- module "app/(rails)/on-consciousness/feed.xml" maps to layer "pages"
- module "app/(rails)/on-faith" maps to layer "pages"
- … and 889 more (query_insights(explainer="layers") for all)

## How to Add a Feature

This code is laid out as **nextjs**. A dependency runs from an outer layer to an inner one, so a feature is built inward:

1. **pages** — e.g. `app`
2. **components** — e.g. `components`
3. **hooks** — e.g. `.claude/hooks`
4. **lib, types** — e.g. `lib`

## Entry Points

29 handlers, 15 shown:
- **handler**: `.claude/skills/anthropic/webapp-testing/scripts/with_server.is_server_ready` (.claude/skills/anthropic/webapp-testing/scripts/with_server.py)
- **handler**: `.claude/skills/anthropic/webapp-testing/scripts/with_server.main` (.claude/skills/anthropic/webapp-testing/scripts/with_server.py)
- **handler**: `.claude/skills/gstack/browse/src.handleCookiePickerRoute` (.claude/skills/gstack/browse/src/cookie-picker-routes.ts)
- **handler**: `.claude/skills/gstack/browse/src.handleMetaCommand` (.claude/skills/gstack/browse/src/meta-commands.ts)
- **handler**: `.claude/skills/gstack/browse/src.handleReadCommand` (.claude/skills/gstack/browse/src/read-commands.ts)
- **handler**: `.claude/skills/gstack/browse/src.handleSnapshot` (.claude/skills/gstack/browse/src/snapshot.ts)
- **handler**: `.claude/skills/gstack/browse/src.handleWriteCommand` (.claude/skills/gstack/browse/src/write-commands.ts)
- **handler**: `.claude/skills/gstack/browse/src.resolveNodeServerScript` (.claude/skills/gstack/browse/src/cli.ts)
- **handler**: `.claude/skills/gstack/browse/src.resolveServerScript` (.claude/skills/gstack/browse/src/cli.ts)
- **handler**: `.claude/skills/gstack/browse/test.startTestServer` (.claude/skills/gstack/browse/test/test-server.ts)
- **handler**: `.claude/skills/webapp-testing/scripts/with_server.is_server_ready` (.claude/skills/webapp-testing/scripts/with_server.py)
- **handler**: `.claude/skills/webapp-testing/scripts/with_server.main` (.claude/skills/webapp-testing/scripts/with_server.py)
- **handler**: `app/api/mcp.handle` (app/api/mcp/route.ts)
- **handler**: `app/api/mcp/server-card.GET` (app/api/mcp/server-card/route.ts)
- **handler**: `app/api/mcp/server-card.HEAD` (app/api/mcp/server-card/route.ts)
- … and 14 more (query_facts(kind="route") for all)
- **main**: `.claude/hooks.main` (.claude/hooks/image-gen-precheck.js)
- **main**: `.claude/hooks.main` (.claude/hooks/image-gen-track.js)
- **main**: `.claude/hooks.main` (.claude/hooks/skill-activation-prompt.mjs)
- **main**: `.claude/hooks/estate-guard-gate.main` (.claude/hooks/estate-guard-gate.py)
- **main**: `.claude/hooks/estate-guard-session.main` (.claude/hooks/estate-guard-session.py)
- **main**: `.claude/hooks/estate-guard-taint.main` (.claude/hooks/estate-guard-taint.py)
- **main**: `.claude/hooks/web-excellence-gate.main` (.claude/hooks/web-excellence-gate.py)
- **main**: `.claude/hooks/web-excellence-session.main` (.claude/hooks/web-excellence-session.py)
- **main**: `.claude/hooks/web-excellence-stop.main` (.claude/hooks/web-excellence-stop.py)
- **main**: `.claude/skills/anthropic/docx/ooxml/scripts/pack.main` (.claude/skills/anthropic/docx/ooxml/scripts/pack.py)
- **main**: `.claude/skills/anthropic/docx/ooxml/scripts/validate.main` (.claude/skills/anthropic/docx/ooxml/scripts/validate.py)
- **main**: `.claude/skills/anthropic/mcp-builder/scripts/evaluation.main` (.claude/skills/anthropic/mcp-builder/scripts/evaluation.py)
- **main**: `.claude/skills/anthropic/pptx/ooxml/scripts/pack.main` (.claude/skills/anthropic/pptx/ooxml/scripts/pack.py)
- **main**: `.claude/skills/anthropic/pptx/ooxml/scripts/validate.main` (.claude/skills/anthropic/pptx/ooxml/scripts/validate.py)
- **main**: `.claude/skills/anthropic/pptx/scripts/inventory.main` (.claude/skills/anthropic/pptx/scripts/inventory.py)
- **main**: `.claude/skills/anthropic/pptx/scripts/rearrange.main` (.claude/skills/anthropic/pptx/scripts/rearrange.py)
- **main**: `.claude/skills/anthropic/pptx/scripts/replace.main` (.claude/skills/anthropic/pptx/scripts/replace.py)
- **main**: `.claude/skills/anthropic/pptx/scripts/thumbnail.main` (.claude/skills/anthropic/pptx/scripts/thumbnail.py)
- **main**: `.claude/skills/anthropic/skill-creator/scripts/init_skill.main` (.claude/skills/anthropic/skill-creator/scripts/init_skill.py)
- **main**: `.claude/skills/anthropic/skill-creator/scripts/package_skill.main` (.claude/skills/anthropic/skill-creator/scripts/package_skill.py)
- **main**: `.claude/skills/anthropic/webapp-testing/scripts/with_server.main` (.claude/skills/anthropic/webapp-testing/scripts/with_server.py)
- **main**: `.claude/skills/anthropic/xlsx/recalc.main` (.claude/skills/anthropic/xlsx/recalc.py)
- **main**: `.claude/skills/docx/ooxml/scripts/pack.main` (.claude/skills/docx/ooxml/scripts/pack.py)
- **main**: `.claude/skills/docx/ooxml/scripts/validate.main` (.claude/skills/docx/ooxml/scripts/validate.py)
- **main**: `.claude/skills/gstack/bin.main` (.claude/skills/gstack/bin/gstack-global-discover.ts)
- **main**: `.claude/skills/gstack/browse/src.main` (.claude/skills/gstack/browse/src/cli.ts)
- **main**: `.claude/skills/gstack/browse/src.main` (.claude/skills/gstack/browse/src/find-browse.ts)
- **main**: `.claude/skills/gstack/scripts.main` (.claude/skills/gstack/scripts/analytics.ts)
- **main**: `.claude/skills/mcp-builder/scripts/evaluation.main` (.claude/skills/mcp-builder/scripts/evaluation.py)
- **main**: `.claude/skills/planning-with-files/scripts/session-catchup.main` (.claude/skills/planning-with-files/scripts/session-catchup.py)
- **main**: `.claude/skills/pptx/ooxml/scripts/pack.main` (.claude/skills/pptx/ooxml/scripts/pack.py)
- **main**: `.claude/skills/pptx/ooxml/scripts/validate.main` (.claude/skills/pptx/ooxml/scripts/validate.py)
- **main**: `.claude/skills/pptx/scripts/inventory.main` (.claude/skills/pptx/scripts/inventory.py)
- **main**: `.claude/skills/pptx/scripts/rearrange.main` (.claude/skills/pptx/scripts/rearrange.py)
- **main**: `.claude/skills/pptx/scripts/replace.main` (.claude/skills/pptx/scripts/replace.py)
- **main**: `.claude/skills/pptx/scripts/thumbnail.main` (.claude/skills/pptx/scripts/thumbnail.py)
- **main**: `.claude/skills/skill-comply/scripts/run.main` (.claude/skills/skill-comply/scripts/run.py)
- **main**: `.claude/skills/skill-creator/scripts/init_skill.main` (.claude/skills/skill-creator/scripts/init_skill.py)
- **main**: `.claude/skills/skill-creator/scripts/package_skill.main` (.claude/skills/skill-creator/scripts/package_skill.py)
- **main**: `.claude/skills/ui-ux-pro-max/scripts/validate_data.main` (.claude/skills/ui-ux-pro-max/scripts/validate_data.py)
- **main**: `.claude/skills/webapp-testing/scripts/with_server.main` (.claude/skills/webapp-testing/scripts/with_server.py)
- **main**: `.claude/skills/xlsx/recalc.main` (.claude/skills/xlsx/recalc.py)
- **main**: `benchmarks/context-rot/src.main` (benchmarks/context-rot/src/bench.mjs)
- **main**: `benchmarks/retrieval-miss/src.main` (benchmarks/retrieval-miss/src/bench.mjs)
- **main**: `benchmarks/runaway-loop/src.main` (benchmarks/runaway-loop/src/bench.mjs)
- **main**: `emails.main` (emails/test-send.ts)
- **main**: `scripts.main` (scripts/add-short.mjs)
- **main**: `scripts.main` (scripts/affiliate-audit.mjs)
- **main**: `scripts.main` (scripts/ai-log-aggregator.ts)
- **main**: `scripts.main` (scripts/ai-trend-scanner.mjs)
- **main**: `scripts.main` (scripts/analytics-pull.mjs)
- **main**: `scripts.main` (scripts/api-cost-tracker.ts)
- **main**: `scripts.main` (scripts/audit-ai-slop.mjs)
- **main**: `scripts.main` (scripts/audit-site-wiring.mjs)
- **main**: `scripts.main` (scripts/autoresearch-score.mjs)
- **main**: `scripts.main` (scripts/blog-visual-operating-system.mjs)
- **main**: `scripts.main` (scripts/check-image-hosts.mjs)
- **main**: `scripts.main` (scripts/check-links.mjs)
- **main**: `scripts.main` (scripts/content-publisher.mjs)
- **main**: `scripts.main` (scripts/fetch-library-covers.mjs)
- **main**: `scripts.main` (scripts/fix-missing-methodology.mjs)
- **main**: `scripts.main` (scripts/flywheel-run.mjs)
- **main**: `scripts.main` (scripts/gen-rank.mjs)
- **main**: `scripts.main` (scripts/generate-and-upload-pdfs.mjs)
- **main**: `scripts.main` (scripts/generate-blog-inventory.mjs)
- **main**: `scripts.main` (scripts/generate-book-pdfs.mjs)
- **main**: `scripts.main` (scripts/generate-guide-images.js)
- **main**: `scripts.main` (scripts/generate-ikigai-infographics.mjs)
- **main**: `scripts.main` (scripts/generate-nano-banana-heroes.mjs)
- **main**: `scripts.main` (scripts/generate-pdfs.mjs)
- **main**: `scripts.main` (scripts/generate-repos-manifest.mjs)
- **main**: `scripts.main` (scripts/generate-schema.mjs)
- **main**: `scripts.main` (scripts/generate-search-index.mjs)
- **main**: `scripts.main` (scripts/generate-single-image.js)
- **main**: `scripts.main` (scripts/generate-sis-imagery.mjs)
- **main**: `scripts.main` (scripts/generate-soulbook-pdf.mjs)
- **main**: `scripts.main` (scripts/import-suno-tracks.mjs)
- **main**: `scripts.main` (scripts/init-inbox.mjs)
- **main**: `scripts.main` (scripts/intake-watcher.mjs)
- **main**: `scripts.main` (scripts/nb-generate.mjs)
- **main**: `scripts.main` (scripts/optimize-images.mjs)
- **main**: `scripts.main` (scripts/pre-deploy-audit.mjs)
- **main**: `scripts.main` (scripts/prebuild-cache.mjs)
- **main**: `scripts.main` (scripts/pull-vercel-analytics.mjs)
- **main**: `scripts.main` (scripts/push-daily-walk-to-prod.mjs)
- **main**: `scripts.main` (scripts/push-piano-to-prod.mjs)
- **main**: `scripts.main` (scripts/run-smoke-evals.mjs)
- **main**: `scripts.main` (scripts/send-newsletter-themes.ts)
- **main**: `scripts.main` (scripts/send-newsletter.ts)
- **main**: `scripts.main` (scripts/social-cockpit.mjs)
- **main**: `scripts.main` (scripts/sync-notion-video-inbox.mjs)
- **main**: `scripts.main` (scripts/transform-sis-receipts.mjs)
- **main**: `scripts.main` (scripts/update-dashboard.mjs)
- **main**: `scripts.main` (scripts/upload-book-pdfs-to-blob.mjs)
- **main**: `scripts.main` (scripts/upload-products-to-blob.mjs)
- **main**: `scripts.main` (scripts/upload-to-blob.mjs)
- **main**: `scripts.main` (scripts/validate-blog-frontmatter.js)
- **main**: `scripts.main` (scripts/verify-arena-receipts.mjs)
- **main**: `scripts/agents.main` (scripts/agents/locks.mjs)
- **main**: `scripts/agents.main` (scripts/agents/repo-registry.mjs)
- **main**: `scripts/build-family-storybook-pdfs.main` (scripts/build-family-storybook-pdfs.py)
- **main**: `scripts/diagrams.main` (scripts/diagrams/spec-render.mjs)
- **main**: `scripts/hooks.main` (scripts/hooks/reduce-weekly.mjs)
- **main**: `scripts/image-ops.main` (scripts/image-ops/cost-estimator.mjs)
- **main**: `scripts/image-ops.main` (scripts/image-ops/list-presets.mjs)
- **main**: `scripts/image-ops.main` (scripts/image-ops/render-blog-editorial-system.mjs)
- **main**: `scripts/image-ops.main` (scripts/image-ops/render-priority-batch.mjs)
- **main**: `scripts/learn.main` (scripts/learn/enrich-videos.mjs)
- **main**: `scripts/lib.main` (scripts/lib/acos-agy-registry.mjs)
- **main**: `scripts/music.main` (scripts/music/build-asset-registry.mjs)
- **main**: `scripts/observability.main` (scripts/observability/analytics-cli.mjs)
- **main**: `scripts/pdf-gen.main` (scripts/pdf-gen/character-design-brief.mjs)
- **main**: `scripts/search.main` (scripts/search/gsc.mjs)
- **main**: `scripts/search.main` (scripts/search/indexnow.mjs)
- **main**: `scripts/verify/run-journey.main` (scripts/verify/run-journey.py)
- **main**: `scripts/visuals.main` (scripts/visuals/architecture-of-intelligence-batch.mjs)
- **main**: `scripts/visuals.main` (scripts/visuals/optimize-hero.mjs)
- **main**: `scripts/visuals.main` (scripts/visuals/ship-flagship-via-gh-api.mjs)
- **main**: `scripts/visuals.main` (scripts/visuals/ship-via-gh-api.mjs)
- **main**: `templates/agent-payments-guard/src.main` (templates/agent-payments-guard/src/index.ts)
- **main**: `templates/mcp-server-kit/src.main` (templates/mcp-server-kit/src/index.ts)
- **main**: `templates/swarm-governance-starter/src.main` (templates/swarm-governance-starter/src/dry-run.ts)
1034 routes, 15 shown:
- **route** ALL `/.well-known/ai-catalog.json` (app/.well-known/ai-catalog.json/route.ts)
- **route** ALL `/.well-known/api-catalog` (app/.well-known/api-catalog/route.ts)
- **route** ALL `/api/404/agent` (app/api/404/agent/route.ts)
- **route** ALL `/api/404/alias` (app/api/404/alias/route.ts)
- **route** ALL `/api/404/log` (app/api/404/log/route.ts)
- **route** ALL `/api/404/match` (app/api/404/match/route.ts)
- **route** ALL `/api/[...slug]` (app/api/[...slug]/route.ts)
- **route** ALL `/api/admin/content/inventory` (app/api/admin/content/inventory/route.ts)
- **route** ALL `/api/admin/content/social` (app/api/admin/content/social/route.ts)
- **route** ALL `/api/admin/dream-100` (app/api/admin/dream-100/route.ts)
- **route** ALL `/api/admin/newsletter/inventory` (app/api/admin/newsletter/inventory/route.ts)
- **route** ALL `/api/admin/observability/analytics` (app/api/admin/observability/analytics/route.ts)
- **route** ALL `/api/admin/observability/inspect` (app/api/admin/observability/inspect/route.ts)
- **route** ALL `/api/admin/observability/search-console` (app/api/admin/observability/search-console/route.ts)
- **route** ALL `/api/admin/observability/summary` (app/api/admin/observability/summary/route.ts)
- … and 1019 more (query_facts(kind="route") for all)

## Routes

1034 routes, grouped by path prefix. query_facts(kind="route") for all of them.

| Prefix | Routes | Methods | Example |
|--------|--------|---------|----------|
| `/api` | 165 | ALL, GET, PATCH, POST | `/api` |
| `/design-lab` | 60 | GET | `/design-lab` |
| `/admin` | 27 | GET | `/admin` |
| `/music` | 27 | GET | `/music` |
| `/music-lab` | 22 | GET | `/music-lab` |
| `/research` | 21 | ALL, GET | `/research` |
| `/products` | 19 | GET | `/products` |
| `/workshops` | 18 | GET | `/workshops` |
| `/downloads` | 17 | ALL, GET | `/downloads` |
| `/ai-ops` | 14 | GET | `/ai-ops` |
| `/students` | 14 | GET | `/students` |
| `/studio` | 14 | GET | `/studio` |
| `/ai-architecture` | 13 | GET | `/ai-architecture` |
| `/soulbook` | 13 | GET | `/soulbook` |
| `/partnerships` | 12 | ALL, GET | `/partnerships` |
| `/tools` | 12 | GET | `/tools` |
| `/` | 11 | GET | `/` |
| `/books` | 11 | GET | `/books` |
| `/newsletter` | 11 | ALL, GET | `/newsletter` |
| `/alea` | 10 | GET | `/alea` |
| `/investor` | 10 | GET | `/investor` |
| `/library` | 10 | ALL, GET | `/library` |
| `/courses` | 9 | ALL, GET | `/courses` |
| `/familie` | 9 | GET | `/familie` |
| `/resources` | 9 | GET | `/resources` |
| `/gencreator` | 8 | GET | `/gencreator` |
| `/mvu` | 8 | GET | `/mvu` |
| `/gallery` | 7 | GET | `/gallery` |
| `/map` | 7 | GET | `/map` |
| `/watch` | 7 | ALL, GET | `/watch` |
| `/blog` | 6 | GET | `/blog` |
| `/collectibles` | 6 | GET | `/collectibles` |
| `/friends` | 6 | GET | `/friends` |
| `/legal` | 6 | GET | `/legal` |
| `/papa` | 6 | GET | `/papa` |
| `/valentines-day` | 6 | GET | `/valentines-day` |
| `/acos` | 5 | GET | `/acos` |
| `/allies` | 5 | GET | `/allies` |
| `/assessment` | 5 | GET | `/assessment` |
| `/experiences` | 5 | GET | `/experiences/mindvalley-university-tallinn-2026` |
| `/games` | 5 | GET | `/games` |
| `/llm-hub` | 5 | ALL, GET | `/llm-hub` |
| `/work` | 5 | GET | `/work` |
| `/assess` | 4 | GET | `/assess` |
| `/changelog` | 4 | ALL, GET | `/changelog` |
| `/dashboard` | 4 | GET | `/dashboard` |
| `/for` | 4 | GET | `/for/architects` |
| `/insights` | 4 | GET | `/insights` |
| `/journal` | 4 | ALL, GET | `/journal` |
| `/learn` | 4 | GET | `/learn` |
| `/linktree` | 4 | GET | `/linktree` |
| `/ops` | 4 | GET | `/ops` |
| `/portal` | 4 | ALL, GET | `/portal` |
| `/product-development` | 4 | GET | `/product-development` |
| `/shop` | 4 | GET | `/shop` |
| `/skills` | 4 | GET | `/skills` |
| `/vault` | 4 | GET | `/vault` |
| `/vibe` | 4 | GET | `/vibe` |
| `/year-of-the-fire-horse` | 4 | GET | `/year-of-the-fire-horse` |
| `/about` | 3 | GET | `/about` |

## Storage

| Name | Kind | Operation | File |
|------|------|-----------|------|
| `Order` | model |  | `.claude/skills/gstack/test/fixtures/review-eval-enum-diff.rb` |
| `Order` | model |  | `.claude/skills/gstack/test/fixtures/review-eval-enum.rb` |

## Dependency Rules

722 internal module dependencies. The modules that reach furthest; traverse() or query_facts(kind="dependency") for the edges themselves.

| Module | Depends on |
|--------|------------|
| `app` | 20 modules |
| `components` | 18 modules |
| `lib` | 13 modules |
| `.` | 8 modules |
| `app/admin` | 5 modules |
| `app/api` | 4 modules |
| `app/books` | 4 modules |
| `app/guides` | 4 modules |
| `app/portal` | 4 modules |
| `app/books/[bookSlug]` | 3 modules |
| `app/cloud` | 3 modules |
| `app/courses` | 3 modules |
| `app/design-lab` | 3 modules |
| `app/experiences/tallinn-2026` | 3 modules |
| `app/golden-age` | 3 modules |
| `app/linktree` | 3 modules |
| `app/mvu` | 3 modules |
| `app/newsletter` | 3 modules |
| `app/partnerships` | 3 modules |
| `app/portal/[slug]` | 3 modules |
| `app/products` | 3 modules |
| `app/work` | 3 modules |
| `scripts` | 3 modules |
| `.claude/skills/anthropic/docx` | 2 modules |
| `.claude/skills/anthropic/slack-gif-creator` | 2 modules |
| `.claude/skills/docx` | 2 modules |
| `app/(rails)/canon` | 2 modules |
| `app/acos` | 2 modules |
| `app/agent-hub` | 2 modules |
| `app/agentic-creator` | 2 modules |
| `app/ai-architecture` | 2 modules |
| `app/allies` | 2 modules |
| `app/api/404` | 2 modules |
| `app/api/content-studio` | 2 modules |
| `app/api/subscribe` | 2 modules |
| `app/api/swarm` | 2 modules |
| `app/api/voice` | 2 modules |
| `app/ask` | 2 modules |
| `app/assessment` | 2 modules |
| `app/auctions` | 2 modules |
| `app/changelog` | 2 modules |
| `app/checkout/[slug]` | 2 modules |
| `app/cloud/[slug]` | 2 modules |
| `app/design-lab/arcanea/iridescence` | 2 modules |
| `app/design-lab/arcanea/liquid-glass` | 2 modules |
| `app/ecosystem` | 2 modules |
| `app/familie/geschichte` | 2 modules |
| `app/gallery/instruments` | 2 modules |
| `app/go` | 2 modules |
| `app/investor` | 2 modules |
| `app/journal` | 2 modules |
| `app/learn` | 2 modules |
| `app/library` | 2 modules |
| `app/library/collections` | 2 modules |
| `app/llms-full.txt` | 2 modules |
| `app/llms.txt` | 2 modules |
| `app/music` | 2 modules |
| `app/music-lab` | 2 modules |
| `app/music-os` | 2 modules |
| `app/mvu/[slug]` | 2 modules |

## Critical Modules

| Module | Fan-In | Fan-Out | Criticality |
|--------|--------|---------|-------------|
| `lib/seo` | 482 | 0 | high |
| `lib` | 229 | 20 | high |
| `app` | 0 | 77 | high |
| `components` | 0 | 64 | high |
| `data` | 20 | 0 | high |
| `app/api` | 0 | 19 | high |
| `lib/rails` | 13 | 3 | high |
| `lib/products` | 12 | 0 | high |
| `.` | 0 | 11 | high |
| `app/admin` | 0 | 11 | high |

## Risk Zones

- **Cyclic dependency detected (3 modules)** (confidence: 100%): The following modules form a dependency cycle: components/analytics -> components/blog -> components/ui -> components/analytics. This can cause initialization issues, make refactoring harder, and indicates tight coupling.
- **Cyclic dependency detected (3 modules)** (confidence: 100%): The following modules form a dependency cycle: components/rails -> data/rails -> lib/rails -> components/rails. This can cause initialization issues, make refactoring harder, and indicates tight coupling.
- **Layer violation: components -> pages (nextjs)** (confidence: 80%): Module "components/flagship" (layer: components, level 2) imports module "app/api/flagship-ask" (layer: pages, level 3). Inner layers should not depend on outer layers.
- **Layer violation: components -> pages (nextjs)** (confidence: 80%): Module "components/golden-age" (layer: components, level 2) imports module "app/golden-age" (layer: pages, level 3). Inner layers should not depend on outer layers.
- **Layer violation: components -> pages (nextjs)** (confidence: 80%): Module "components/library" (layer: components, level 2) imports module "app/books" (layer: pages, level 3). Inner layers should not depend on outer layers.
- **Layer violation: lib -> components (nextjs)** (confidence: 80%): Module "lib" (layer: lib, level 0) imports module "components/seo" (layer: components, level 2). Inner layers should not depend on outer layers.
- **Layer violation: lib -> pages (nextjs)** (confidence: 80%): Module "lib/products" (layer: lib, level 0) imports module "app/books/lib" (layer: pages, level 3). Inner layers should not depend on outer layers.
- **Layer violation: lib -> components (nextjs)** (confidence: 80%): Module "lib/rails" (layer: lib, level 0) imports module "components/rails" (layer: components, level 2). Inner layers should not depend on outer layers.

---

*Generated at 2026-11-30T23:52:45Z in 2m0.2120608s. 64996 facts, 218 insights.*
