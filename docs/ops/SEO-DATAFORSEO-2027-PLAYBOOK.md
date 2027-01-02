# SEO & DataForSEO 2027 operating playbook

Last updated: 2027-01-02
Owner: Frank Riemer
Scope: `content/blog/*.mdx`, `/research/*`, `/deals`, and `scripts/seo-keyword-research-pipeline.mjs`

This playbook defines the operational search workflow for `frankx.ai` in 2027. It replaces ad-hoc keyword spreadsheets and paid third-party subscriptions with a zero-dependency local pipeline, explicit content lanes, and verifiable editorial quality gates.

## 1. Google 2027 helpful content, information gain, and AI Overview architecture

Search visibility in 2027 rewards original technical utility and structured extractability. Generic summaries that repeat documentation rarely earn durable rankings or AI Overview citations.

Every indexed editorial post follows five structural rules:

1. **Original information gain.** Open with a falsifiable architecture thesis, a concrete failure mode encountered in production, or a comparison matrix that weighs real trade-offs. Avoid recapping vendor press releases without adding operator judgment.
2. **Demonstrated E-E-A-T.** Tie claims to verifiable artifacts: working scripts, repository paths, schema contracts, reproducible CLI flags, or dated primary documentation. State the author role and stewardship boundary explicitly in frontmatter where applicable.
3. **Explicit evidence boundaries.** Label illustrative math, local ratios, and conceptual sizing models clearly. Never publish invented live benchmarks, unverified 2027 pricing, fabricated savings claims, or unnamed customer logos.
4. **Extractable answer blocks.** Place a direct 40 to 70 word answer directly under each question-style H2 heading. Keep definitions, tables, and checklists self-contained so both human skimmers and AI Overview extractors quote accurate statements.
5. **Clean HTML and metadata.** Keep frontmatter `title` at 65 characters or fewer, `description` between 118 and 156 characters, zero body H1 headings (the page shell renders the H1), and zero duplicate body TL;DR blocks when frontmatter `tldr` is present.

## 2. DataForSEO MCP and API setup

Paid Semrush MCP access was removed from this estate. Keyword volume, SERP composition, and People Also Ask discovery now run through DataForSEO MCP tooling and the offline-capable REST hook inside `scripts/seo-keyword-research-pipeline.mjs`.

### Required environment variables

Set credentials in your shell environment only. Never commit keys, write them into repository files, or pass them in command logs:

- `DATAFORSEO_LOGIN`: your DataForSEO API account login email or username.
- `DATAFORSEO_PASSWORD`: your DataForSEO API password (separate from the dashboard login if configured in your DataForSEO account).

### Running live and offline lookups

- **Live SERP lookup (fails closed if env vars are unset):**
  ```bash
  node scripts/seo-keyword-research-pipeline.mjs --live-dataforseo "mcp server security architecture"
  ```
- **Offline JSON ingest (zero network calls, reproducible in CI):**
  ```bash
  node scripts/seo-keyword-research-pipeline.mjs --dataforseo-json path/to/export.json --json reports/dataforseo-summary.json
  ```
- **Local editorial audit (default offline mode):**
  ```bash
  node scripts/seo-keyword-research-pipeline.mjs --audit-local --md reports/seo-local-audit.md
  ```
- **Editorial brief generator:**
  ```bash
  node scripts/seo-keyword-research-pipeline.mjs --emit-brief mcp-protocol-production-architecture-2026 --md reports/brief.md
  ```

When using DataForSEO MCP inside an agent session, store exported JSON snapshots under your scratch or ops reporting directory before analyzing them, then commit only distilled editorial briefs and content updates.

## 3. Weekly GA4 and GSC CSV export workflow

Run this 20-minute review loop every Monday to prioritize refreshes before commissioning new articles.

### Exports to download

1. **Google Search Console (GSC):** Export the last 28 days of Performance data as CSV (both Queries and Pages tabs). Required columns: `Top queries` or `Pages`, `Clicks`, `Impressions`, `CTR`, and `Position`.
2. **Google Analytics 4 (GA4):** Export Pages and screens over the last 28 days as CSV. Required columns: `Page path`, `Views`, `Active users`, and `Average engagement time`.

### Ingest commands

```bash
node scripts/seo-keyword-research-pipeline.mjs --gsc path/to/gsc-queries.csv --json reports/gsc-opps.json
node scripts/seo-keyword-research-pipeline.mjs --ga4 path/to/ga4-pages.csv --json reports/ga4-joined.json
```

### Opportunity scoring formula

The pipeline compares actual CTR against a conservative expected CTR curve by average position:

| Average position band | Conservative expected CTR |
| --- | ---: |
| 1.0 to 1.5 | 28.0% |
| 1.6 to 2.5 | 15.0% |
| 2.6 to 3.5 | 10.0% |
| 3.6 to 5.5 | 6.5% |
| 5.6 to 7.5 | 4.2% |
| 7.6 to 10.5 | 2.8% |
| 10.6 to 15.5 | 1.5% |
| 15.6+ | 0.8% |

For each query or page:

```text
ctr_gap = max(0, expected_ctr(position) - actual_ctr)
est_missed_clicks = round(impressions * ctr_gap)
opportunity_score =
  est_missed_clicks             when 4 <= position <= 15
  round(est_missed_clicks * 0.35) otherwise
```

Triage actions from the sorted report:

- **High impression, positions 4 to 15, weak CTR:** Rewrite `title` (<=65 chars), `description` (118 to 156 chars), and `thumbnailHook` (4 to 7 words). Re-check after 21 days.
- **High impression, declining engagement time in GA4:** Inspect the first screen above the fold, verify code snippets and tables render cleanly, and add a tighter answer block under the primary H2.
- **Cannibalization cluster (>=2 posts sharing normalized title/tag/H2 bigrams):** Pick one canonical pillar slug, differentiate the supporting spoke angle, and cross-link clearly with descriptive anchor text.

## 4. Two-lane blog governance

Every file in `content/blog/*.mdx` declares an explicit `lane` enforced by `scripts/audit-blog-hygiene.mjs`:

| Lane | Indexing and listing | Purpose | Required frontmatter |
| --- | --- | --- | --- |
| `editorial` | Indexed, listed on `/blog`, included in sitemap | Deep technical architecture guides, founder notes, benchmarks, and 2027 flagship series | `lane: "editorial"`, `image`, valid `title` and `description` |
| `buyer-guide` or `deals` | Routed through `/deals`, `unlisted: true` on main `/blog` showcase | Tool comparisons, hardware shopping matrices, and partner offer guides | `lane: "buyer-guide"` or `"deals"`, `unlisted: true` |
| `archive` | HTTP 200 with `noindex, follow`, `unlisted: true`, excluded from sitemap | Historical drafts, superseded rundowns, and low-intent legacy posts preserved for backlinks | `lane: "archive"`, `noindex: true`, `unlisted: true` |

Dedicated App Router pages under `app/blog/<slug>/page.tsx` override dynamic metadata defaults; when archiving one of those slugs, set `robots: { index: false, follow: true }` in the dedicated route file as well.

## 5. Bidirectional linking graph

Internal links distribute crawl priority and help readers move from overview hubs to concrete implementation guides without orphan pages:

```text
Research Hub (/research/<domain>)
        ^                    |
        | (canonical ref)    | (hubFeaturedBlogSlugs)
        |                    v
2027 Flagship Series (/blog/*-2027) <---> Deepened Series Spokes (/blog/*)
```

- **Research Hub to Flagships and Spokes:** Register high-authority posts in `lib/research/blog-domain-map.ts` (`blogDomainMap` and `hubFeaturedBlogSlugs`). Every slug in that file must match an entry in `lib/research/domains.ts`.
- **Flagships and Spokes to Research Hubs:** Link contextually to valid hubs such as `/research/agentic-evals`, `/research/agentic-memory-architectures`, `/research/multi-agent-orchestration-swarms`, `/research/mcp-ecosystem-tool-calling`, `/research/mcp-enterprise-security-governance`, `/research/ai-factories-megawatt-datacenters`, `/research/lpu-domain-specific-inference-chips`, `/research/wafer-scale-engines-cerebras-cs3`, `/research/oci-superclusters-cloud-ai-infra`, `/research/ai-inference-optimization-runtimes`, `/research/quality-adjusted-ai-economics`, `/research/agent-skills-frameworks-l0-l5`, and `/research/context-engineering-long-context`.
- **Core 2027 Flagship quartet:** Cross-link related essays to `/blog/cost-per-verified-outcome-multi-model-routing-2027`, `/blog/maker-checker-cross-vendor-agent-verification-2027`, `/blog/eval-driven-agent-harnesses-2027`, and `/blog/context-engineering-memory-budgets-2027`.

## 6. Affiliate partner refresh cadence (45-day rule)

Commercial pages and `/deals` entries follow strict freshness hygiene:

- Every partner claim, pricing tier, or referral link must be re-verified within **45 days**.
- Record the verification date in the partner data entry or page frontmatter.
- Never fabricate active affiliate links, invent coupon codes, or leave expired discounts displayed as live offers.
- When a discount expires or vendor terms change, either update to the verified current page or remove the promotional callout until a human confirms renewal.
- Pricing changes and new affiliate contracts remain human-gated decisions.

## 7. Crew thumbnail and InfoGenius visual handoff

Visual production follows the two-layer rule documented in `data/studio-crew-dam-catalog.json`:

- **Layer 1 (raster plates):** Studio crew renders and approved photography carry mood, likeness, and spatial lighting. Keep embedded text off raster images.
- **Layer 2 (InfoGenius technical overlays):** Routing arrows, architecture labels, metrics, and comparisons live in sentence-case inline SVG components (`components/blog/ArchitectureDiagram.tsx`) or crisp `thumbnailHook` overlays (4 to 7 words, sentence case, zero contrast formulas).

### Asset pipeline commands

1. **Audit current hero inventory, file budgets, manifest registration, and duplicate hashes:**
   ```bash
   node scripts/blog-visual-pipeline.mjs --audit
   ```
2. **Ingest a new master plate into an LCP-safe 1600x900 WebP hero, 1200x630 OG JPG, and `vis.provenance.v1` JSON sidecar:**
   ```bash
   node scripts/blog-visual-pipeline.mjs \
     --ingest path/to/master.png \
     --out public/images/blog/studio-2027/<slug>-hero.webp \
     --asset /images/blog/studio-2027/<slug>-hero.webp \
     --og public/images/blog/studio-2027/<slug>-og.jpg \
     --og-asset /images/blog/studio-2027/<slug>-og.jpg \
     --characters mini-frank,core-cast
   ```

Register new `/images/blog/...` paths in `data/blog-hero-manifest.json` and update `data/studio-crew-dam-catalog.json` when assigning approved plates. Note that automated Google Drive pushes from the catalog remain paused until `rclone` OAuth scope renewal is completed by Frank.

## 8. Pre-merge quality checks

Run all applicable checks before opening or updating a content PR:

1. `node scripts/seo-keyword-research-pipeline.mjs --audit-local` (confirm title and description ranges, thin posts, and cannibalization clusters).
2. `node scripts/audit-blog-hygiene.mjs` (must exit 0 with zero errors).
3. `node scripts/blog-visual-pipeline.mjs --audit` (when images or manifest entries change).
4. Verify pure LF (`\n`) line endings, zero contrast formulas, zero four-word uppercase runs, and zero banned filler words on every modified file.
