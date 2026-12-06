#!/usr/bin/env node
/**
 * Download renders for the original gallery collections (lib/gallery/originals.ts),
 * resize them to web masters and record their sizes, so they publish.
 *
 * Usage:
 *   node scripts/gallery/ingest-originals.mjs <manifest.json> [--collection horizons]
 *
 * The manifest is { items: [{ slug, collection, url }] }. Source URLs stay out of
 * the repo. Each image is written to the src listed in originals.ts as a JPEG at
 * most 1920px wide and under 1 MiB (the Media Guard limit), and its
 * [width, height] goes into data/gallery-image-dimensions.json.
 */

import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const MAX_WIDTH = 1920
const MAX_BYTES = 1024 * 1024 - 32 * 1024

// sharp ships with Next.js; resolve it from there rather than adding a dependency.
const requireFromNext = createRequire(createRequire(import.meta.url).resolve('next/package.json'))
const sharp = requireFromNext('sharp')

const [manifestPath, ...rest] = process.argv.slice(2)
if (!manifestPath) {
  console.error('Usage: node scripts/gallery/ingest-originals.mjs <manifest.json> [--collection <id>]')
  process.exit(1)
}
const onlyCollection = rest[0] === '--collection' ? rest[1] : null

// Read src paths from originals.ts without a TypeScript toolchain.
const originalsSource = await readFile(join(ROOT, 'lib/gallery/originals.ts'), 'utf8')
const srcBySlug = new Map(
  [...originalsSource.matchAll(/slug: '([^']+)',\s*collection: '([^']+)',\s*src: '([^']+)'/g)].map((m) => [
    `${m[2]}/${m[1]}`,
    m[3],
  ]),
)

const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
const dimensionsPath = join(ROOT, 'data/gallery-image-dimensions.json')
const dimensions = JSON.parse(await readFile(dimensionsPath, 'utf8'))

let failures = 0
for (const item of manifest.items) {
  if (onlyCollection && item.collection !== onlyCollection) continue
  const src = srcBySlug.get(`${item.collection}/${item.slug}`)
  if (!src) {
    console.error(`skip ${item.collection}/${item.slug}: not in lib/gallery/originals.ts`)
    failures++
    continue
  }

  const response = await fetch(item.url)
  if (!response.ok) {
    console.error(`fail ${item.slug}: HTTP ${response.status}`)
    failures++
    continue
  }
  const input = Buffer.from(await response.arrayBuffer())

  let quality = 84
  let output
  let info
  do {
    ;({ data: output, info } = await sharp(input)
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .jpeg({ quality, mozjpeg: true, progressive: true })
      .toBuffer({ resolveWithObject: true }))
    quality -= 6
  } while (output.length > MAX_BYTES && quality >= 50)

  if (output.length > MAX_BYTES) {
    console.error(`fail ${item.slug}: still ${output.length} bytes at the lowest quality`)
    failures++
    continue
  }

  const target = join(ROOT, 'public', src)
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, output)
  dimensions[src] = [info.width, info.height]
  console.log(`ok   ${src} ${info.width}x${info.height} ${(output.length / 1024).toFixed(0)} KiB q${quality + 6}`)
}

await writeFile(dimensionsPath, JSON.stringify(dimensions, null, 2))
process.exit(failures ? 1 : 0)
