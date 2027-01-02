# FrankX.ai

This repository contains the public source for [frankx.ai](https://frankx.ai),
Frank Riemer's website for AI architecture, creative work, books, music, research,
and digital products. The site uses the Next.js App Router, React, TypeScript, and
Tailwind CSS.

The repository is public so people can inspect the source and report problems.
Public access does not make the site, its code, or its content open source. The
root [LICENSE](LICENSE) reserves rights unless an explicit separate license
applies to a file or package directory.

![FrankX website](public/images/readme-hero.png)

## Visit the site

These top-level routes are present in the current source:

| Area            | Link                                                           |
| --------------- | -------------------------------------------------------------- |
| Home            | [frankx.ai](https://frankx.ai)                                 |
| Research        | [frankx.ai/research](https://frankx.ai/research)               |
| AI architecture | [frankx.ai/ai-architecture](https://frankx.ai/ai-architecture) |
| Cloud AI        | [frankx.ai/cloud](https://frankx.ai/cloud)                     |
| Products        | [frankx.ai/products](https://frankx.ai/products)               |
| Blog            | [frankx.ai/blog](https://frankx.ai/blog)                       |
| Books           | [frankx.ai/books](https://frankx.ai/books)                     |
| Music lab       | [frankx.ai/music-lab](https://frankx.ai/music-lab)             |
| Resources       | [frankx.ai/resources](https://frankx.ai/resources)             |
| About           | [frankx.ai/about](https://frankx.ai/about)                     |

## Repository map

- `app/` contains pages, layouts, and route handlers.
- `components/` contains shared React components.
- `content/` contains editorial content used by the site.
- `data/` contains structured content registries.
- `lib/` contains application utilities and integrations.
- `public/` contains static assets.
- `docs/` contains architecture, content, and operating documentation.

For more detail, see [the content system](docs/content-system.md) and
[the site map](docs/site-map.md).

## Local development

This project uses pnpm. The package manager and available scripts are defined in
[`package.json`](package.json), and `pnpm-lock.yaml` is the lockfile.

```bash
pnpm install
pnpm dev
```

The development server is available at `http://localhost:3000` by default.

Run the focused code checks with:

```bash
pnpm run type-check
pnpm run lint
```

Run a production build with:

```bash
pnpm run build
```

## Daily content pipeline

The daily publishing job lives in `workers/content-pipeline` and `scripts/content-pipeline`. Git stays the source of truth: a passing post is committed as MDX under `content/blog/`. Supabase holds the topic queue, draft status, sources, quality-gate results, and metrics. This repository change does not apply migrations or deploy the Worker.

Local dry-run, which writes one gated MDX file and does not publish:

```bash
node scripts/content-pipeline/write-seed.mjs
node scripts/content-pipeline/dry-run.mjs
```

### Setup checklist

1. Create a Supabase project. Apply `supabase/migrations/20270102000000_content_pipeline.sql`, then `supabase/seed/content_pipeline_30_day.sql`. Do not apply these from CI.
2. Create an R2 bucket named `frankx-content-heroes` and bind it as `HERO_BUCKET`.
3. Deploy the Worker only after secrets exist: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `AI_GATEWAY_API_KEY`, `GITHUB_TOKEN`, `INDEXNOW_KEY`. Optional: `AI_GATEWAY_BASE_URL`, `CONTENT_PIPELINE_MODEL`.
4. Keep `AUTO_PUBLISH=false` and `DRY_RUN=true` until a held draft has been reviewed. `AUTO_PUBLISH=true` is the kill switch that allows a GitHub commit.
5. Cron is `0 5 * * *` UTC, which is 06:00 in Amsterdam during winter time.
6. In Vercel, set the apex domain `frankx.ai` to redirect to `www.frankx.ai` with a permanent redirect (308). The live apex currently answers 307 from Vercel, which this repo cannot change.
7. Confirm the Google Search Console property `sc-domain:frankx.ai`.

Owner steps that stay outside this pull request: Vercel domain redirect, DNS, Supabase apply, Cloudflare deploy, and Search Console.

## Contributing

Public [bug reports](https://github.com/frankxai/frankx.ai-vercel-website/issues/new?template=bug.yml)
and [documentation feedback](https://github.com/frankxai/frankx.ai-vercel-website/issues/new?template=documentation.yml)
are welcome. Code or content contributions require agreed terms with the
maintainers before submission. To propose one, email [hello@frankx.ai](mailto:hello@frankx.ai)
with the idea and ask about contribution terms before opening a pull request.
Read [AGENTS.md](AGENTS.md) before making changes; it documents the repository's
current checks and branch process.

Do not report security vulnerabilities in a public issue. Follow the private
reporting instructions in [SECURITY.md](SECURITY.md).

## Licensing

The root [LICENSE](LICENSE) reserves rights unless an explicit separate license
applies to a file or package directory. It does not grant a general right to
copy, modify, or redistribute this repository.

Some self-contained packages have separate license files. Their licenses apply
only within their respective package directories:

- [`benchmarks/context-rot`](benchmarks/context-rot/LICENSE)
- [`benchmarks/retrieval-miss`](benchmarks/retrieval-miss/LICENSE)
- [`benchmarks/runaway-loop`](benchmarks/runaway-loop/LICENSE)
- [`templates/agent-payments-guard`](templates/agent-payments-guard/LICENSE)
- [`templates/context-kit`](templates/context-kit/LICENSE)
- [`templates/mcp-server-kit`](templates/mcp-server-kit/LICENSE)
- [`templates/multi-agent`](templates/multi-agent/LICENSE)
- [`templates/rag-starter`](templates/rag-starter/LICENSE)
- [`templates/swarm-governance-starter`](templates/swarm-governance-starter/LICENSE)

Third-party dependencies and vendored tools remain subject to their own licenses.

<!-- kernel:start v393ecb58 -->
## Built on the Omotenashi Kernel

段取り *prep* · おもてなし *serve* · 見立て *build with what you are given* · 場を読む *read the room*

Every agent turn ends with a made thing, never a status report.
Free and MIT — [read the kernel](https://github.com/frankxai/omotenashi-kernel).
<!-- kernel:end -->

The MIT notice above covers the Omotenashi Kernel only and does not relicense
this repository.
