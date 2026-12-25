#!/usr/bin/env node
/**
 * stage-r2-media-offload.mjs
 *
 * Deterministic inventory, SHA-256 manifest builder, and fail-closed staging CLI
 * for offloading `public/` media/binary assets from frankx.ai-vercel-website
 * to Cloudflare R2 / starlight-dam (`https://media.starlightintelligence.ai/frankx/...`).
 *
 * Safety invariants:
 *   - Defaults to `--dry-run` (0 uploads, 0 deletions, 0 working-tree mutations).
 *   - Never deletes local files in `public/` (no unlink/rm code path exists).
 *   - `--apply` fails closed unless `--confirm-bucket <bucket>` matches `--bucket`
 *     AND required R2 or DAM endpoint credentials are present in the environment.
 *
 * Usage:
 *   node scripts/stage-r2-media-offload.mjs --dry-run
 *   node scripts/stage-r2-media-offload.mjs --dry-run --json > manifest.json
 *   node scripts/stage-r2-media-offload.mjs --dry-run --manifest C:/tmp/frankx-media-manifest.json
 *   node scripts/stage-r2-media-offload.mjs --apply --confirm-bucket starlight-media-public --limit 25
 */

import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { createReadStream, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const REPO_ROOT = resolve(__dirname, '..')
const DEFAULT_PUBLIC_DIR = join(REPO_ROOT, 'public')

const DEFAULT_BUCKET = 'starlight-media-public'
const DEFAULT_BASE_URL = 'https://media.starlightintelligence.ai'
const DEFAULT_PREFIX = 'frankx'

const CORE_TARGET_EXTENSIONS = new Set([
  '.png',
  '.webp',
  '.jpg',
  '.jpeg',
  '.gif',
  '.svg',
  '.mp3',
  '.wav',
  '.mp4',
  '.pdf',
  '.woff2',
])

const EXTRA_MEDIA_EXTENSIONS = new Set(['.avif'])

const MEDIA_DIRS = new Set(['images', 'audio', 'videos'])

// starlight-dam's `originBucket` selectors mapped to the R2 buckets this account
// actually binds. Unknown bucket names fail closed before any upload starts.
const DAM_TARGETS = {
  'starlight-media-public': { originBucket: 'public', visibility: 'public' },
  'starlight-media-private': { originBucket: 'private', visibility: 'private' },
  'starlight-media-archive': { originBucket: 'archive', visibility: 'private' },
}

const MIME_BY_EXT = {
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.md': 'text/markdown',
  '.csv': 'text/csv',
  '.vtt': 'text/vtt',
}

// Paths with build-time coupling or privacy constraints in next.config.mjs.
const NOINDEX_BOOK_FILES = new Set([
  'books/david-and-the-song-inside-his-name.pdf',
  'books/david-und-das-lied-in-seinem-namen.pdf',
])

function printHelp() {
  console.log(`stage-r2-media-offload.mjs — Deterministic R2 / DAM media offload stager

Options:
  --dry-run                Inventory & hash only (default; 0 uploads, 0 deletions)
  --apply                  Execute uploads (requires --confirm-bucket + credentials)
  --confirm-bucket <name>  Must match --bucket before --apply proceeds
  --bucket <name>          Target R2 bucket (default: ${DEFAULT_BUCKET})
  --base-url <url>         Target delivery base (default: ${DEFAULT_BASE_URL})
  --prefix <prefix>        Target key/URL prefix (default: ${DEFAULT_PREFIX})
  --mode <r2|dam>          Upload transport for --apply: r2 (wrangler) or dam (/ingest) (default: r2)
  --public-dir <path>      Override public directory (default: ./public)
  --manifest <path>        Write full deterministic JSON manifest to <path>
  --json                   Print full JSON manifest to stdout (instead of human table)
  --strict-extensions      Include only the 11 core extensions (exclude .avif)
  --include-sidecars       Also include non-binary sidecars (.md/.json/.csv/.vtt) in media dirs
  --limit <n>              Process at most <n> files (useful for staged batches)
  --min-size-kb <n>        Only include files >= <n> KiB (default: 0)
  --help, -h               Show this help`)
}

export function parseArgs(argv) {
  if (argv.includes('--help') || argv.includes('-h')) {
    return { help: true }
  }
  const hasApply = argv.includes('--apply')
  const hasDryRun = argv.includes('--dry-run')
  if (hasApply && hasDryRun) {
    throw new Error('Pass either --dry-run or --apply, not both.')
  }

  const readOpt = (flag, fallback) => {
    const eq = argv.find((a) => a.startsWith(`${flag}=`))
    if (eq) return eq.slice(flag.length + 1)
    const idx = argv.indexOf(flag)
    if (idx !== -1 && argv[idx + 1] && !argv[idx + 1].startsWith('--')) {
      return argv[idx + 1]
    }
    return fallback
  }

  const bucket = readOpt('--bucket', DEFAULT_BUCKET)
  const confirmBucket = readOpt('--confirm-bucket', '')
  const baseUrl = readOpt('--base-url', DEFAULT_BASE_URL).replace(/\/+$/, '')
  const prefix = readOpt('--prefix', DEFAULT_PREFIX).replace(/^\/+|\/+$/g, '')
  const mode = readOpt('--mode', 'r2').toLowerCase()
  if (mode !== 'r2' && mode !== 'dam') {
    throw new Error(`Invalid --mode "${mode}". Expected "r2" or "dam".`)
  }
  const publicDir = resolve(readOpt('--public-dir', DEFAULT_PUBLIC_DIR))
  const manifestPath = readOpt('--manifest', '')
  const limitRaw = readOpt('--limit', '')
  const limit = limitRaw ? Number.parseInt(limitRaw, 10) : Infinity
  if (limitRaw && (!Number.isFinite(limit) || limit <= 0)) {
    throw new Error(`Invalid --limit "${limitRaw}". Expected positive integer.`)
  }
  const minSizeKbRaw = readOpt('--min-size-kb', '0')
  const minSizeKb = Number.parseFloat(minSizeKbRaw)
  if (!Number.isFinite(minSizeKb) || minSizeKb < 0) {
    throw new Error(`Invalid --min-size-kb "${minSizeKbRaw}".`)
  }

  return {
    help: false,
    dryRun: !hasApply,
    apply: hasApply,
    bucket,
    confirmBucket,
    baseUrl,
    prefix,
    mode,
    publicDir,
    manifestPath: manifestPath ? resolve(manifestPath) : '',
    jsonStdout: argv.includes('--json'),
    strictExtensions: argv.includes('--strict-extensions'),
    includeSidecars: argv.includes('--include-sidecars'),
    limit,
    minSizeBytes: Math.round(minSizeKb * 1024),
  }
}

function slugify(value) {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 72) || 'asset'
  )
}

function encodeUriPath(relPath) {
  return relPath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/')
}

async function sha256File(filePath) {
  return new Promise((resolveHash, rejectHash) => {
    const hash = createHash('sha256')
    const stream = createReadStream(filePath)
    stream.on('data', (chunk) => hash.update(chunk))
    stream.on('error', rejectHash)
    stream.on('end', () => resolveHash(hash.digest('hex')))
  })
}

function collectCandidatePaths(rootDir) {
  if (!existsSync(rootDir)) {
    throw new Error(`Public directory does not exist: ${rootDir}`)
  }
  const discovered = []
  const walk = (dir) => {
    const entries = readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
      a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
    )
    for (const entry of entries) {
      const fullPath = join(dir, entry.name)
      if (entry.isDirectory()) {
        walk(fullPath)
      } else if (entry.isFile()) {
        const relPath = relative(rootDir, fullPath).replace(/\\/g, '/')
        discovered.push({ fullPath, relPath })
      }
    }
  }
  walk(rootDir)
  discovered.sort((a, b) => (a.relPath < b.relPath ? -1 : a.relPath > b.relPath ? 1 : 0))
  return discovered
}

function classifyAsset(relPath, options) {
  const ext = extname(relPath).toLowerCase()
  const topDir = relPath.includes('/') ? relPath.split('/')[0] : '(root)'
  const inMediaDir = MEDIA_DIRS.has(topDir)
  const isCoreExt = CORE_TARGET_EXTENSIONS.has(ext)
  const isExtraMediaExt = !options.strictExtensions && EXTRA_MEDIA_EXTENSIONS.has(ext)

  if (isCoreExt || isExtraMediaExt) {
    return { include: true, kind: isCoreExt ? 'core-media' : 'extra-media', ext, topDir }
  }
  if (inMediaDir) {
    if (options.includeSidecars) {
      return { include: true, kind: 'media-dir-sidecar', ext, topDir }
    }
    return { include: false, reason: 'media-dir-sidecar', ext, topDir }
  }
  return { include: false, reason: 'non-media', ext, topDir }
}

function detectFlags(relPath) {
  const flags = []
  if (relPath.startsWith('books/family/') || NOINDEX_BOOK_FILES.has(relPath)) {
    flags.push('noindex-private-book')
  }
  if (relPath.startsWith('images/friends/joei/')) {
    flags.push('next-output-tracing-include')
  }
  return flags
}

function formatMiB(bytes) {
  return Number((bytes / (1024 * 1024)).toFixed(2))
}

function formatMB(bytes) {
  return Number((bytes / 1_000_000).toFixed(2))
}

function buildDamKeyHint(prefix, sha256, relPath, mtimeMs) {
  const ext = extname(relPath).toLowerCase().replace(/^\./, '') || 'bin'
  const baseName = relPath.slice(relPath.lastIndexOf('/') + 1, relPath.length - (ext ? ext.length + 1 : 0))
  const d = new Date(mtimeMs)
  const yyyy = String(d.getUTCFullYear())
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0')
  return `${prefix}/${yyyy}/${mm}/${sha256.slice(0, 2)}/${sha256}/${slugify(baseName)}.${ext}`
}

async function buildInventory(options) {
  const allFiles = collectCandidatePaths(options.publicDir)

  const byTopDir = {}
  const byExtension = {}
  const skippedSidecars = { count: 0, bytes: 0, byExtension: {} }
  const coreOnly = { count: 0, bytes: 0 }
  const flagged = { noindexPrivateBooks: 0, nextOutputTracingIncludes: 0 }

  const candidates = []
  for (const file of allFiles) {
    const stat = statSync(file.fullPath)
    const cls = classifyAsset(file.relPath, options)
    if (!cls.include) {
      if (cls.reason === 'media-dir-sidecar') {
        skippedSidecars.count += 1
        skippedSidecars.bytes += stat.size
        const extKey = cls.ext || '(none)'
        skippedSidecars.byExtension[extKey] = (skippedSidecars.byExtension[extKey] ?? 0) + 1
      }
      continue
    }
    if (stat.size < options.minSizeBytes) continue
    candidates.push({ ...file, stat, cls })
  }

  const selected = Number.isFinite(options.limit) ? candidates.slice(0, options.limit) : candidates
  const entries = []
  let totalBytes = 0

  for (const item of selected) {
    const sha256 = await sha256File(item.fullPath)
    const r2Key = `${options.prefix}/${item.relPath}`
    const targetUrl = `${options.baseUrl}/${options.prefix}/${encodeUriPath(item.relPath)}`
    const contentType = MIME_BY_EXT[item.cls.ext] ?? 'application/octet-stream'
    const flags = detectFlags(item.relPath)

    if (flags.includes('noindex-private-book')) flagged.noindexPrivateBooks += 1
    if (flags.includes('next-output-tracing-include')) flagged.nextOutputTracingIncludes += 1

    totalBytes += item.stat.size
    if (CORE_TARGET_EXTENSIONS.has(item.cls.ext)) {
      coreOnly.count += 1
      coreOnly.bytes += item.stat.size
    }

    byTopDir[item.cls.topDir] = byTopDir[item.cls.topDir] ?? { count: 0, bytes: 0 }
    byTopDir[item.cls.topDir].count += 1
    byTopDir[item.cls.topDir].bytes += item.stat.size

    const extKey = item.cls.ext || '(none)'
    byExtension[extKey] = byExtension[extKey] ?? { count: 0, bytes: 0 }
    byExtension[extKey].count += 1
    byExtension[extKey].bytes += item.stat.size

    entries.push({
      relPath: item.relPath,
      publicPath: `/${item.relPath}`,
      topDir: item.cls.topDir,
      ext: extKey,
      contentType,
      bytes: item.stat.size,
      sha256,
      r2Bucket: options.bucket,
      r2Key,
      targetUrl,
      damIngestKeyHint: buildDamKeyHint(options.prefix, sha256, item.relPath, item.stat.mtimeMs),
      flags,
    })
  }

  // Enrich aggregate tables with human MB/MiB sorted by bytes descending.
  const sortAggregate = (record) =>
    Object.fromEntries(
      Object.entries(record)
        .sort(([, a], [, b]) => b.bytes - a.bytes)
        .map(([k, v]) => [k, { count: v.count, bytes: v.bytes, mib: formatMiB(v.bytes), mb: formatMB(v.bytes) }]),
    )

  return {
    schemaVersion: '1.0.0',
    mode: options.dryRun ? 'dry-run' : 'apply',
    publicDir: options.publicDir,
    target: {
      bucket: options.bucket,
      baseUrl: options.baseUrl,
      prefix: options.prefix,
      uploadTransport: options.mode,
    },
    counts: {
      publicTotalFilesScanned: allFiles.length,
      matchedTotalFiles: candidates.length,
      selectedFiles: entries.length,
      totalBytes,
      totalMiB: formatMiB(totalBytes),
      totalMB: formatMB(totalBytes),
      coreExtensionsFiles: coreOnly.count,
      coreExtensionsBytes: coreOnly.bytes,
      coreExtensionsMiB: formatMiB(coreOnly.bytes),
      coreExtensionsMB: formatMB(coreOnly.bytes),
      skippedMediaDirSidecars: skippedSidecars,
      flagged,
    },
    byTopDir: sortAggregate(byTopDir),
    byExtension: sortAggregate(byExtension),
    actions: {
      uploads: 0,
      skippedExisting: 0,
      failed: 0,
      deletions: 0,
    },
    entries,
  }
}

function validateApplyGate(options) {
  if (!options.confirmBucket || options.confirmBucket !== options.bucket) {
    throw new Error(
      `Fail-closed: --apply requires --confirm-bucket ${options.bucket} (received "${options.confirmBucket || ''}").`,
    )
  }
  if (options.mode === 'dam') {
    const damUrl = (process.env.DAM_URL ?? '').trim()
    const damToken = (process.env.DAM_TOKEN ?? '').trim()
    if (!damUrl || !damToken) {
      throw new Error('Fail-closed: --mode dam requires DAM_URL and DAM_TOKEN environment variables.')
    }
    const damTarget = DAM_TARGETS[options.bucket]
    if (!damTarget) {
      throw new Error(
        `Fail-closed: --mode dam does not support bucket "${options.bucket}". Supported buckets: ${Object.keys(DAM_TARGETS).join(', ')}.`,
      )
    }
    return { damUrl: damUrl.replace(/\/+$/, ''), damToken, ...damTarget }
  }
  const hasCfToken = Boolean((process.env.CLOUDFLARE_API_TOKEN ?? '').trim())
  const hasS3Creds = Boolean(
    (process.env.R2_ACCESS_KEY_ID ?? '').trim() &&
      (process.env.R2_SECRET_ACCESS_KEY ?? '').trim() &&
      (process.env.R2_ENDPOINT ?? process.env.CLOUDFLARE_ACCOUNT_ID ?? '').trim(),
  )
  if (!hasCfToken && !hasS3Creds) {
    throw new Error(
      'Fail-closed: --mode r2 requires CLOUDFLARE_API_TOKEN (for wrangler) or R2_ACCESS_KEY_ID + R2_SECRET_ACCESS_KEY + R2_ENDPOINT/CLOUDFLARE_ACCOUNT_ID.',
    )
  }
  return { hasCfToken, hasS3Creds }
}

async function remoteContentState(entry) {
  let head
  try {
    head = await fetch(entry.targetUrl, { method: 'HEAD', signal: AbortSignal.timeout(10_000) })
  } catch {
    return { exists: false, matches: false }
  }
  if (head.status !== 200) return { exists: false, matches: false }
  const declaredHeader = head.headers.get('content-length')
  const declaredBytes = declaredHeader === null ? null : Number.parseInt(declaredHeader, 10)
  const contentEncoding = (head.headers.get('content-encoding') ?? '').trim().toLowerCase()
  if (
    (!contentEncoding || contentEncoding === 'identity') &&
    declaredBytes !== null &&
    Number.isFinite(declaredBytes) &&
    declaredBytes !== entry.bytes
  ) {
    return {
      exists: true,
      matches: false,
      reason: `remote Content-Length ${declaredBytes} differs from manifest ${entry.bytes}`,
    }
  }
  let res
  try {
    res = await fetch(entry.targetUrl, { signal: AbortSignal.timeout(60_000) })
  } catch (error) {
    return {
      exists: true,
      matches: false,
      reason: `remote verification failed: ${error instanceof Error ? error.message : String(error)}`,
    }
  }
  if (!res.ok || !res.body) {
    return { exists: true, matches: false, reason: `remote verification GET returned HTTP ${res.status}` }
  }
  const hash = createHash('sha256')
  let bytes = 0
  try {
    for await (const chunk of res.body) {
      bytes += chunk.byteLength
      hash.update(chunk)
    }
  } catch (error) {
    return {
      exists: true,
      matches: false,
      reason: `remote body read failed: ${error instanceof Error ? error.message : String(error)}`,
    }
  }
  const sha256 = hash.digest('hex')
  if (bytes !== entry.bytes || sha256 !== entry.sha256) {
    return {
      exists: true,
      matches: false,
      reason: `remote bytes differ (sha256 ${sha256.slice(0, 12)}..., ${bytes} B; manifest ${entry.sha256.slice(0, 12)}..., ${entry.bytes} B)`,
    }
  }
  return { exists: true, matches: true }
}

async function applyUploads(manifest, options, creds) {
  if (options.mode === 'dam') {
    const { readFileSync } = await import('node:fs')
    for (const entry of manifest.entries) {
      if (entry.flags.includes('noindex-private-book')) {
        manifest.actions.skippedExisting += 1
        continue
      }
      try {
        const bytes = readFileSync(join(options.publicDir, entry.relPath))
        const res = await fetch(`${creds.damUrl}/ingest`, {
          method: 'POST',
          headers: {
            authorization: `Bearer ${creds.damToken}`,
            'content-type': 'application/json',
          },
          body: JSON.stringify({
            brand: options.prefix,
            originBucket: creds.originBucket,
            visibility: creds.visibility,
            source: 'migration:frankx.ai-vercel-website',
            filename: entry.relPath.split('/').pop(),
            collection: entry.topDir,
            contentBase64: bytes.toString('base64'),
          }),
          signal: AbortSignal.timeout(60_000),
        })
        let body = null
        try {
          body = await res.json()
        } catch {
          body = null
        }
        if (!res.ok) {
          manifest.actions.failed += 1
          entry.error = `DAM ingest failed: HTTP ${res.status}${body?.error ? ` (${body.error})` : ''}`
          continue
        }
        const asset = body && typeof body === 'object' ? body.asset : null
        if (
          !asset ||
          typeof asset.id !== 'string' ||
          !asset.id ||
          typeof asset.origin_key !== 'string' ||
          !asset.origin_key
        ) {
          manifest.actions.failed += 1
          entry.error = 'DAM ingest succeeded without asset.id and asset.origin_key; delivery mapping was not recorded.'
          continue
        }
        manifest.actions.uploads += 1
        entry.damAssetId = asset.id
        entry.damKey = asset.origin_key
        entry.damDeliveryUrl = `${options.baseUrl}/o/${encodeURIComponent(asset.id)}`
        entry.damBucket = typeof asset.origin_bucket === 'string' ? asset.origin_bucket : creds.originBucket
        entry.damVisibility = typeof asset.visibility === 'string' ? asset.visibility : creds.visibility
        if (typeof body.deduped === 'boolean') entry.damDeduped = body.deduped
      } catch (error) {
        manifest.actions.failed += 1
        entry.error = `DAM request failed: ${error instanceof Error ? error.message : String(error)}`
      }
    }
    return
  }

  for (const entry of manifest.entries) {
    if (entry.flags.includes('noindex-private-book')) {
      manifest.actions.skippedExisting += 1
      continue
    }
    const remote = await remoteContentState(entry)
    if (remote.matches) {
      manifest.actions.skippedExisting += 1
      continue
    }
    if (remote.exists) {
      manifest.actions.failed += 1
      entry.error = `Remote object conflict: ${remote.reason}. Resolve the differing remote object before retrying.`
      continue
    }
    try {
      execFileSync(
        'wrangler',
        [
          'r2',
          'object',
          'put',
          `${entry.r2Bucket}/${entry.r2Key}`,
          '--file',
          join(options.publicDir, entry.relPath),
          '--remote',
          '--content-type',
          entry.contentType,
        ],
        { stdio: 'inherit' },
      )
      manifest.actions.uploads += 1
    } catch (error) {
      manifest.actions.failed += 1
      entry.error = `R2 upload failed: ${error instanceof Error ? error.message : String(error)}`
    }
  }
}

function printHumanSummary(manifest) {
  const c = manifest.counts
  console.log('=== frankx.ai R2 / DAM Media Offload Stager ===')
  console.log(`Mode             : ${manifest.mode.toUpperCase()} (0 local deletions enforced)`)
  console.log(`Public Dir       : ${manifest.publicDir}`)
  console.log(`Target Bucket    : ${manifest.target.bucket}`)
  console.log(`Target Base URL  : ${manifest.target.baseUrl}/${manifest.target.prefix}/...`)
  console.log('')
  console.log(
    `Scanned public/  : ${c.publicTotalFilesScanned} total files -> ${c.selectedFiles} media/binary assets selected`,
  )
  console.log(
    `Total Payload    : ${c.totalBytes} bytes (${c.totalMiB} MiB / ${c.totalMB} MB)`,
  )
  console.log(
    `Core 11-Ext Set  : ${c.coreExtensionsFiles} files (${c.coreExtensionsMiB} MiB / ${c.coreExtensionsMB} MB)`,
  )
  console.log(
    `Skipped Sidecars : ${c.skippedMediaDirSidecars.count} non-binary files in images/audio/videos (${formatMiB(c.skippedMediaDirSidecars.bytes)} MiB)`,
  )
  console.log(
    `Flagged Couplings: ${c.flagged.noindexPrivateBooks} noindex private books, ${c.flagged.nextOutputTracingIncludes} next.config outputFileTracingIncludes`,
  )
  console.log('')
  console.log('By Top Directory:')
  for (const [dir, stats] of Object.entries(manifest.byTopDir)) {
    console.log(
      `  ${dir.padEnd(20)} ${String(stats.count).padStart(5)} files   ${String(stats.mib).padStart(8)} MiB  (${stats.mb} MB)`,
    )
  }
  console.log('')
  console.log('By Extension:')
  for (const [ext, stats] of Object.entries(manifest.byExtension)) {
    console.log(
      `  ${ext.padEnd(20)} ${String(stats.count).padStart(5)} files   ${String(stats.mib).padStart(8)} MiB  (${stats.mb} MB)`,
    )
  }
  console.log('')
  console.log('Sample Deterministic Mappings (first 5):')
  for (const item of manifest.entries.slice(0, 5)) {
    console.log(
      `  ${item.publicPath} (${item.bytes} B, sha256:${item.sha256.slice(0, 12)}...) -> ${item.targetUrl}`,
    )
  }
  console.log('')
  const failedEntries = manifest.entries.filter((item) => item.error)
  if (failedEntries.length) {
    console.log('Failures / conflicts (first 10):')
    for (const item of failedEntries.slice(0, 10)) {
      console.log(`  ${item.publicPath}: ${item.error}`)
    }
    console.log('')
  }
  console.log(
    `Receipt          : uploads=${manifest.actions.uploads}, skippedExisting=${manifest.actions.skippedExisting}, failed=${manifest.actions.failed}, deletions=${manifest.actions.deletions}`,
  )
}

async function main() {
  const options = parseArgs(process.argv.slice(2))
  if (options.help) {
    printHelp()
    return 0
  }

  const applyCreds = options.apply ? validateApplyGate(options) : null
  const manifest = await buildInventory(options)
  let applyError = null
  if (options.apply) {
    try {
      await applyUploads(manifest, options, applyCreds)
    } catch (error) {
      applyError = error
    }
  }

  if (options.manifestPath) {
    mkdirSync(dirname(options.manifestPath), { recursive: true })
    writeFileSync(options.manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')
  }
  if (applyError) throw applyError

  if (options.jsonStdout) {
    process.stdout.write(`${JSON.stringify(manifest, null, 2)}\n`)
  } else {
    printHumanSummary(manifest)
    if (options.manifestPath) {
      console.log(`Manifest JSON    : ${options.manifestPath}`)
    }
  }

  return manifest.actions.failed > 0 ? 1 : 0
}

if (process.argv[1] && resolve(process.argv[1]) === __filename) {
  try {
    // Set exitCode rather than calling process.exit(): on Windows, exiting while
    // a fetch keep-alive socket is closing aborts Node with a libuv assertion.
    process.exitCode = await main()
  } catch (error) {
    console.error(`Error: ${error instanceof Error ? error.message : String(error)}`)
    process.exitCode = 2
  }
}
