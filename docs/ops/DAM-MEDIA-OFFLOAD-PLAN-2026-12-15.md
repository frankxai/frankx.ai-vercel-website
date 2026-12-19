# DAM / Cloudflare R2 Media Offload Plan — `frankx.ai-vercel-website`

- **Date:** 2026-12-15
- **Baseline commit (`origin/main`):** `ca1307277412133eeb80ddb5e6db1af0cc9eabe6`
- **Staging CLI:** [`scripts/stage-r2-media-offload.mjs`](../../scripts/stage-r2-media-offload.mjs)
- **Target delivery origin:** `https://media.starlightintelligence.ai/frankx/...` (backed by `starlight-dam` Worker + R2 bucket `starlight-media-public`)
- **Posture:** Dry-run staging and cutover runbook only. Zero uploads, zero deletions, and zero Next.js/Vercel config mutations in this PR.

---

## 1. Executive Summary

`frankx.ai-vercel-website/public/` currently tracks **2,652 files** totaling **1,253,011,000 bytes (1,194.96 MiB / 1,253.01 MB)** in Git and Vercel deployment artifacts. Of that total, **2,325 media/binary files** totaling **1,201,487,468 bytes (1,145.83 MiB / 1,201.49 MB)** are candidates for offload to Cloudflare R2 (`starlight-media-public`) via `starlight-dam`.

Offloading `public/` media out of Git and Vercel static bundles:
- Eliminates ~1.15 GiB of static binary payload from every Vercel deployment and git clone.
- Serves immutable assets from Cloudflare's edge with zero R2 egress via `starlight-dam` (`media.starlightintelligence.ai`).
- Preserves zero-downtime rollback because `public/` remains untouched in Git throughout R2 upload, verification, and canary cutover.

---

## 2. Exact `public/` Inventory Breakdown

Measured deterministically with `node scripts/stage-r2-media-offload.mjs --dry-run` on `ca1307277412133eeb80ddb5e6db1af0cc9eabe6`:

| Scope | Files | Bytes | MiB (1024^2) | MB (1000^2) |
|---|---:|---:|---:|---:|
| Total `public/` tree | 2,652 | 1,253,011,000 | 1,194.96 | 1,253.01 |
| **Selected offload set** (11 core extensions + `.avif`) | **2,325** | **1,201,487,468** | **1,145.83** | **1,201.49** |
| Core 11-extension subset (`.png .webp .jpg .jpeg .gif .svg .mp3 .wav .mp4 .pdf .woff2`) | 2,292 | 1,198,944,652 | 1,143.40 | 1,198.94 |
| Extra `.avif` images in `public/images/` | 33 | 2,542,816 | 2.43 | 2.54 |
| Skipped non-binary sidecars in `images/`, `audio/`, `videos/` (`.md`, `.json`, `.csv`, `.vtt`) | 63 | 334,686 | 0.32 | 0.33 |
| Other non-media files outside offload set (`.html`, `.js`, `.css`, `.zip`, `.md`, `.json`, etc.) | 264 | 51,188,846 | 48.82 | 51.19 |

### 2.1 `public/images/` vs Other `public/` Subdirectories

| Top Directory | Files | Bytes | MiB | MB | Notes |
|---|---:|---:|---:|---:|---|
| `public/images/` | 2,173 | 1,092,258,122 | 1,041.66 | 1,092.26 | Includes 4 `images/friends/joei/*` files referenced by `next.config.mjs` `outputFileTracingIncludes` |
| `public/products/` | 10 | 45,455,748 | 43.35 | 45.46 | Product PDFs |
| `public/research/` | 76 | 26,120,476 | 24.91 | 26.12 | Research visuals and PDFs |
| `public/books/` | 9 | 9,434,752 | 9.00 | 9.43 | **2 files flagged `noindex-private-book`** (never upload to public bucket) |
| `(root)` (`public/*.png`, `*.webp`, `*.svg`) | 17 | 8,104,498 | 7.73 | 8.10 | Root hero images, icons, `apple-touch-icon.png` |
| `public/audio/` | 1 | 6,198,813 | 5.91 | 6.20 | MP3 audio track |
| `public/social/` | 16 | 5,311,496 | 5.07 | 5.31 | Social share cards/graphics |
| `public/videos/` | 3 | 4,638,498 | 4.42 | 4.64 | MP4 videos (`1` `.vtt` caption sidecar skipped by default) |
| `public/downloads/` | 12 | 3,773,695 | 3.60 | 3.77 | Downloadable PDFs/assets |
| `public/education/` | 3 | 96,904 | 0.09 | 0.10 | `.woff2` webfont files |
| `public/students-workshop/` | 3 | 71,181 | 0.07 | 0.07 | Workshop assets |
| `public/brand/` | 2 | 23,285 | 0.02 | 0.02 | Brand SVG/image marks |
| **Total (`images/` = 93.46% of files, 90.91% of bytes)** | **2,325** | **1,201,487,468** | **1,145.83** | **1,201.49** | |

### 2.2 Breakdown by Extension

| Extension | Files | Bytes | MiB | MB |
|---|---:|---:|---:|---:|
| `.png` | 888 | 917,663,605 | 875.15 | 917.66 |
| `.jpg` | 205 | 137,542,021 | 131.17 | 137.54 |
| `.webp` | 388 | 62,836,227 | 59.93 | 62.84 |
| `.pdf` | 31 | 58,664,195 | 55.95 | 58.66 |
| `.jpeg` | 314 | 7,875,383 | 7.51 | 7.88 |
| `.mp3` | 1 | 6,198,813 | 5.91 | 6.20 |
| `.mp4` | 3 | 4,638,498 | 4.42 | 4.64 |
| `.svg` | 459 | 3,429,006 | 3.27 | 3.43 |
| `.avif` | 33 | 2,542,816 | 2.43 | 2.54 |
| `.woff2` | 3 | 96,904 | 0.09 | 0.10 |
| **Total** | **2,325** | **1,201,487,468** | **1,145.83** | **1,201.49** |

---

## 3. `starlight-dam` & `media.starlightintelligence.ai` Verification

Verified directly against `C:\Users\frank\starlight\repos\starlight-dam`:

1. **Delivery hostname (`wrangler.jsonc`)**: `media.starlightintelligence.ai` is configured as a **Worker custom domain** on `starlight-dam` (`custom_domain: true`), **not** an R2 custom domain (R2 custom domains on this Cloudflare account return Error 1014). Every request to `media.starlightintelligence.ai` is handled by the `starlight-dam` Worker reading R2 via bindings with zero egress.
2. **Bound R2 buckets (`src/keys.ts`)**:
   - `BUCKET_PUBLIC` -> `starlight-media-public`
   - `BUCKET_PRIVATE` -> `starlight-media-private`
   - `BUCKET_ARCHIVE` -> `starlight-media-archive`
3. **Current Worker routes (`src/index.ts`, `src/deliver.ts`)**:
   - `GET /o/:id` — origin passthrough by D1 asset ID (`Cache-Control: public, max-age=31536000, immutable` for public assets).
   - `GET /t/:spec/:name` — transform/redirect endpoint (`:name` accepts `:id.:ext` or `<brand>/<collection>/<slug>.<ext>`).
   - `POST /ingest` — content-addressed upload using key `{brand}/{yyyy}/{mm}/{sha[:2]}/{sha}/{slug}.{ext}`.
   - `POST /admin/adopt` — indexes pre-existing R2 keys (e.g., `frankx/...`) into D1 `assets` in place without moving bytes.
4. **Actionable routing prerequisite before URL-swap cutover**:
   - `starlight-dam/src/index.ts` does **not** currently mount a raw key passthrough route at `/frankx/*`.
   - Before flipping Next.js rewrites to `https://media.starlightintelligence.ai/frankx/:path*`, choose one of two verified options:
     - **Option A (Recommended for 1:1 path rewrites):** Add a public-only read-through handler in `starlight-dam` for `GET /frankx/*` reading `env.BUCKET_PUBLIC.get(path.slice(1))` with `Cache-Control: public, max-age=31536000, immutable` and `X-Content-Type-Options: nosniff`, plus run `POST /admin/adopt` on `bucket: "public", prefix: "frankx/"` so all 2,323 public assets are also catalogued in D1 `starlight-dam-db`.
     - **Option B (ID-mapped rewrite):** Upload via `POST /ingest` (or adopt after R2 upload) and rewrite/replace URLs using the D1 `/o/:id` or `/t/:spec/:name` URLs emitted in the manifest.

---

## 4. Hard Couplings & Privacy Exclusions Found in `next.config.mjs`

1. **`images.remotePatterns` (`next.config.mjs`):** Currently allows `pub-c6eda2cf920d4e4ea9c6a38fb9dfe0d3.r2.dev` and `vbmwpibfe0yzx3fd.public.blob.vercel-storage.com`, **not** `media.starlightintelligence.ai`. Any `<Image src="https://media.starlightintelligence.ai/...">` without adding that host to `remotePatterns` will fail in production with `400 INVALID_IMAGE_OPTIMIZE_REQUEST` (enforced by `npm run images:check`).
2. **`outputFileTracingIncludes` (`next.config.mjs` line 86):**
   - `'/downloads/joei-story-studio.zip': ['./public/images/friends/joei/*']` (4 files).
   - **Rule:** Keep `./public/images/friends/joei/*` in Git until `/downloads/joei-story-studio.zip` fetches from R2/DAM or is prebuilt.
3. **Private / `noindex` books (`next.config.mjs` lines 253-276):**
   - `public/books/david-and-the-song-inside-his-name.pdf` and `public/books/david-und-das-lied-in-seinem-namen.pdf` carry `X-Robots-Tag: noindex, nofollow, noarchive`.
   - `stage-r2-media-offload.mjs` flags both as `noindex-private-book` and **skips them automatically** during `--apply` to `starlight-media-public` so private family books never become publicly addressable on `BUCKET_PUBLIC`.
4. **CSP headers (`next.config.mjs`):** `img-src 'self' data: blob: https: http:` and `media-src 'self' https:` already permit `https://media.starlightintelligence.ai`. Note that `/palace/:path*` uses a stricter `img-src 'self' data: blob:` CSP and must either keep its assets local or add `https://media.starlightintelligence.ai` to `/palace`'s `img-src`.

---

## 5. Staged Cutover & Rollback Checklist

### Phase 1 — Deterministic Manifest (Zero Side Effects)
- [x] Run `node scripts/stage-r2-media-offload.mjs --dry-run` (0 uploads, 0 deletions).
- [ ] Generate full SHA-256 manifest outside git working tree:
  ```powershell
  node scripts/stage-r2-media-offload.mjs --dry-run --manifest C:\tmp\frankx-r2-manifest-2026-12-15.json
  ```

### Phase 2 — Staged Upload & `starlight-dam` Verification (Human-Gated)
- [ ] Confirm `starlight-dam` serves `GET /frankx/*` (Option A) or confirm `/o/:id` mapping (Option B).
- [ ] Run canary upload (first 25 assets) with explicit bucket confirmation:
  ```powershell
  node scripts/stage-r2-media-offload.mjs --apply --confirm-bucket starlight-media-public --limit 25
  ```
- [ ] Verify HTTP `200`, `Content-Type`, `ETag`, and `Content-Length` parity against the SHA-256 manifest on canary URLs.
- [ ] Run full idempotent upload (`--apply --confirm-bucket starlight-media-public`) and run `POST /admin/adopt` on `starlight-dam` (`prefix: "frankx/", bucket: "public"`).

### Phase 3 — Next.js Cutover (Separate PR)
- [ ] Add `https://media.starlightintelligence.ai` to `images.remotePatterns` in `next.config.mjs` and run `npm run images:check`.
- [ ] Add `https://media.starlightintelligence.ai` to `/palace/:path*` `img-src` if `/palace` references offloaded assets.
- [ ] Configure Next.js `rewrites()` (`beforeFiles` or `afterFiles`) or gradual URL swap for `/images/:path*` -> `https://media.starlightintelligence.ai/frankx/images/:path*` (excluding `friends/joei/*` until bundle route is decoupled).
- [ ] Run `npm run type-check`, `npm run build`, and `preview-qa/Preview` across representative image-heavy routes (`/`, `/blog`, `/music`, `/products`, `/research`, `/gallery`).

### Phase 4 — Post-Bake Cleanup (Only After 48h Green Production)
- [ ] Verify 48 hours of production traffic with zero `404` spikes (`/api/404/agent`) and `preview-qa/Production` green.
- [ ] Keep `public/apple-touch-icon.png`, `public/favicon*`, `public/icon-*`, `public/images/friends/joei/*`, and `public/books/david-*.pdf` locally unless explicitly migrated.
- [ ] Remove verified offloaded files from `public/` in a dedicated cleanup PR.

### Rollback Guarantee
1. **Before Phase 4:** Every asset remains intact in Git `public/` and on Vercel. Rolling back `next.config.mjs` rewrites or URL references restores 100% local origin serving in a single revert commit with zero data loss.
2. **After Phase 4:** Assets remain immutable in `starlight-media-public` with SHA-256 manifest provenance (`--manifest`) and can be restored to `public/` or re-routed at the `starlight-dam` Worker without re-generating a single file.
