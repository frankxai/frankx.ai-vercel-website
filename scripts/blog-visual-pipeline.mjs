#!/usr/bin/env node
/**
 * blog-visual-pipeline.mjs — FrankX Studio 2027 visual pipeline CLI.
 *
 * Converts high-res PNG/JPG/MP4 master plates into LCP-safe 1600x900 WebP heroes,
 * 1200x630 OG JPG social cards, and vis.provenance.v1 JSON sidecars, or audits
 * all indexed blog hero assets against size, manifest, and uniqueness budgets.
 *
 * Usage:
 *   node scripts/blog-visual-pipeline.mjs --audit
 *   node scripts/blog-visual-pipeline.mjs --ingest <src> --out <webp> --asset </images/...> [--og <jpg>] [--og-asset </images/...>] [--characters mini-frank,core-cast] [--dam-target <path>] [--rights <state>] [--crop-y 0.5] [--max-kb 220]
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const ROOT = process.cwd()
const TODAY = new Date().toISOString().slice(0, 10)
const MAX_HERO_KB = 300
const WARN_HERO_KB = 250

function parseArgs(argv) {
  const args = {}
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i]
    if (!token.startsWith('--')) continue
    const key = token.slice(2)
    const next = argv[i + 1]
    if (!next || next.startsWith('--')) {
      args[key] = true
    } else {
      args[key] = next
      i++
    }
  }
  return args
}

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex')
}

function ensureDir(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
}

function encodeWebp({ src, out, width = 1600, height = 900, cropY = 0.5, maxKb = 220, startQuality = 82, isVideo = false, seekSec = 1, allowOverBudget = false }) {
  ensureDir(out)
  const yExpr = `max(0\\,(ih-oh)*${cropY.toFixed(2)})`
  const vf = `scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height}:(iw-ow)/2:${yExpr},setsar=1`
  let q = startQuality
  let sizeKb = Infinity
  while (q >= 48) {
    const ffArgs = ['-y', '-loglevel', 'error']
    if (isVideo) ffArgs.push('-ss', String(seekSec))
    ffArgs.push('-i', src)
    if (isVideo) ffArgs.push('-frames:v', '1')
    ffArgs.push('-vf', vf, '-c:v', 'libwebp', '-quality', String(q), '-compression_level', '6', out)
    execFileSync('ffmpeg', ffArgs, { stdio: 'inherit' })
    sizeKb = +(fs.statSync(out).size / 1024).toFixed(1)
    if (sizeKb <= maxKb) break
    q -= 6
  }
  if (sizeKb > maxKb && !allowOverBudget) {
    throw new Error(`WebP exceeded budget for ${out}: ${sizeKb} KB > ${maxKb} KB (pass --allow-over-budget to override)`)
  }
  return { sizeKb, quality: q, dimensions: `${width}x${height}`, transform: `pure_${width}x${height}_y${cropY}` }
}

function encodeOgJpg({ src, out, width = 1200, height = 630, cropY = 0.5, maxKb = 110, isVideo = false, seekSec = 1, allowOverBudget = false }) {
  ensureDir(out)
  const yExpr = `max(0\\,(ih-oh)*${cropY.toFixed(2)})`
  const vf = `scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height}:(iw-ow)/2:${yExpr},setsar=1`
  let qscale = 4
  let sizeKb = Infinity
  while (qscale <= 18) {
    const ffArgs = ['-y', '-loglevel', 'error']
    if (isVideo) ffArgs.push('-ss', String(seekSec))
    ffArgs.push('-i', src)
    if (isVideo) ffArgs.push('-frames:v', '1')
    ffArgs.push('-vf', vf, '-q:v', String(qscale), out)
    execFileSync('ffmpeg', ffArgs, { stdio: 'inherit' })
    sizeKb = +(fs.statSync(out).size / 1024).toFixed(1)
    if (sizeKb <= maxKb) break
    qscale += 1
  }
  if (sizeKb > maxKb && !allowOverBudget) {
    throw new Error(`OG JPG exceeded budget for ${out}: ${sizeKb} KB > ${maxKb} KB (pass --allow-over-budget to override)`)
  }
  return { sizeKb, qscale, dimensions: `${width}x${height}`, transform: `og_${width}x${height}_y${cropY}` }
}

function writeProvenance({ out, asset, src, format, dimensions, sizeKb, transform, characters, license, rightsState, damTarget, publicationState }) {
  const sidecar = {
    schema: 'vis.provenance.v1',
    brand: 'frankx',
    asset,
    source_file: path.basename(src),
    source_sha256: sha256File(src),
    rendition_sha256: sha256File(out),
    format,
    dimensions,
    size_kb: sizeKb,
    transform,
    characters,
    license,
    rights_state: rightsState,
    publication_state: publicationState,
    dam_target: damTarget,
    created_at: TODAY,
    tool: 'ffmpeg-libwebp-pipeline',
  }
  fs.writeFileSync(`${out}.vis.provenance.json`, JSON.stringify(sidecar, null, 2) + '\n', 'utf8')
  return sidecar
}

function stringArg(val, fallback) {
  return typeof val === 'string' && val.trim() ? val.trim() : fallback
}

function runIngest(args) {
  const stringFlags = ['ingest', 'out', 'asset', 'og', 'og-asset', 'characters', 'license', 'rights', 'pub-state', 'dam-target']
  for (const flag of stringFlags) {
    if (args[flag] === true) {
      console.error(`Flag --${flag} requires a non-empty string value.`)
      process.exit(1)
    }
  }
  const src = stringArg(args.ingest, '')
  const out = stringArg(args.out, '')
  const asset = stringArg(args.asset, '')
  if (!src || !out || !asset) {
    console.error('Usage: --ingest <src> --out <webp> --asset </images/...>')
    process.exit(1)
  }
  if (!fs.existsSync(src)) {
    console.error(`Source file missing: ${src}`)
    process.exit(1)
  }
  const isVideo = /\.(mp4|mov|webm)$/i.test(src)
  const cropY = typeof args['crop-y'] === 'string' ? Number(args['crop-y']) : 0.5
  const maxKb = typeof args['max-kb'] === 'string' ? Number(args['max-kb']) : 220
  const allowOverBudget = Boolean(args['allow-over-budget'])
  const characters = stringArg(args.characters, 'mini-frank')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  const license = stringArg(args.license, 'unverified')
  const rightsState = stringArg(args.rights, 'unverified_import')
  const publicationState = stringArg(args['pub-state'], 'staging_unapproved')
  if (publicationState === 'approved_editorial_master' && (license === 'unverified' || rightsState === 'unverified_import')) {
    console.error('Refusing approved_editorial_master without explicit --license and --rights provenance.')
    process.exit(1)
  }
  const damTarget =
    args['dam-target'] ||
    `gdrive:04 — Brands, Products & Media Engine/DAM/02_APPROVED_MASTERS/blog-2027/${path.basename(src)}`

  const heroMeta = encodeWebp({ src, out, cropY, maxKb, isVideo, allowOverBudget })
  writeProvenance({
    out,
    asset,
    src,
    format: 'webp',
    dimensions: heroMeta.dimensions,
    sizeKb: heroMeta.sizeKb,
    transform: heroMeta.transform,
    characters,
    license,
    rightsState,
    damTarget,
    publicationState,
  })
  console.log(`HERO OK: ${out} (${heroMeta.sizeKb} KB, q=${heroMeta.quality})`)

  if (args.og && args['og-asset']) {
    const ogMeta = encodeOgJpg({ src, out: args.og, cropY, isVideo, allowOverBudget })
    writeProvenance({
      out: args.og,
      asset: args['og-asset'],
      src,
      format: 'jpg',
      dimensions: ogMeta.dimensions,
      sizeKb: ogMeta.sizeKb,
      transform: ogMeta.transform,
      characters,
      license,
      rightsState,
      damTarget,
      publicationState,
    })
    console.log(`OG OK:   ${args.og} (${ogMeta.sizeKb} KB, qscale=${ogMeta.qscale})`)
  }
}

async function runAudit() {
  const { default: matter } = await import('gray-matter')
  const blogDir = path.join(ROOT, 'content', 'blog')
  const manifestPath = path.join(ROOT, 'data', 'blog-hero-manifest.json')
  const manifest = new Set(JSON.parse(fs.readFileSync(manifestPath, 'utf8')))
  const files = fs.readdirSync(blogDir).filter((f) => f.endsWith('.mdx')).sort()

  const overBudget = []
  const warningBudget = []
  const missingFiles = []
  const missingManifest = []
  const hashToSlugs = new Map()
  let indexedCount = 0

  for (const file of files) {
    const slug = file.replace(/\.mdx$/, '')
    const raw = fs.readFileSync(path.join(blogDir, file), 'utf8')
    const { data } = matter(raw)
    if (data.draft === true || data.noindex === true) continue
    indexedCount++

    const img = typeof data.image === 'string' ? data.image : ''
    if (!img) {
      missingFiles.push({ slug, image: '(none)' })
      continue
    }
    if (img.startsWith('/images/blog/') && !manifest.has(img)) {
      missingManifest.push({ slug, image: img })
    }
    const diskPath = path.join(ROOT, 'public', img.replace(/^\//, ''))
    if (!fs.existsSync(diskPath)) {
      missingFiles.push({ slug, image: img })
      continue
    }
    const sizeKb = +(fs.statSync(diskPath).size / 1024).toFixed(1)
    if (sizeKb >= 1500) {
      overBudget.push({ slug, image: img, sizeKb })
    } else if (sizeKb > MAX_HERO_KB) {
      warningBudget.push({ slug, image: img, sizeKb })
    }

    const hash = sha256File(diskPath)
    if (!hashToSlugs.has(hash)) hashToSlugs.set(hash, [])
    hashToSlugs.get(hash).push({ slug, image: img })
  }

  const sharedBytes = [...hashToSlugs.entries()]
    .filter(([, list]) => list.length > 1)
    .map(([hash, list]) => ({ sha256: hash.slice(0, 12), count: list.length, slugs: list.map((x) => x.slug) }))

  console.log('=== Blog visual pipeline audit ===')
  console.log(
    JSON.stringify(
      {
        indexedCount,
        missingFiles: missingFiles.length,
        missingManifest: missingManifest.length,
        over1500Kb: overBudget.length,
        between300And1500Kb: warningBudget.length,
        warnThresholdKb: WARN_HERO_KB,
        sharedByteGroups: sharedBytes.length,
      },
      null,
      2
    )
  )

  if (overBudget.length) {
    console.error('HEAVY_HEROES_GE_1500KB:', JSON.stringify(overBudget, null, 2))
  }
  if (missingFiles.length) {
    console.error('MISSING_FILES:', JSON.stringify(missingFiles, null, 2))
  }
  if (missingManifest.length) {
    console.error('MISSING_MANIFEST:', JSON.stringify(missingManifest, null, 2))
  }
  if (sharedBytes.length) {
    console.log('SHARED_BYTE_GROUPS (informational):', JSON.stringify(sharedBytes.slice(0, 12), null, 2))
  }
  if (warningBudget.length) {
    console.log('HEROES_300_TO_1500KB (next optimization batch):', warningBudget.length)
  }

  if (overBudget.length || missingFiles.length || missingManifest.length) {
    process.exit(1)
  }
  console.log('PASS: zero indexed heroes >= 1.5 MB, zero missing files, zero manifest gaps')
}

const args = parseArgs(process.argv.slice(2))
if (args.ingest) {
  runIngest(args)
} else {
  await runAudit()
}
