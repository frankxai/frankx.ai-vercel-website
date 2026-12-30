#!/usr/bin/env node
/**
 * audit-blog-hygiene.mjs — enforces structural, SEO, and curation invariants
 * across content/blog/*.mdx without touching protected FRANK_PATHS files.
 *
 * Usage: node scripts/audit-blog-hygiene.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'

const ROOT = process.cwd()
const BLOG_DIR = path.join(ROOT, 'content', 'blog')
const VALID_LANES = new Set(['editorial', 'buyer-guide', 'deals', 'archive'])
const HERO_MANIFEST = new Set(
  JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'blog-hero-manifest.json'), 'utf8'))
)

const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith('.mdx')).sort()

const stats = {
  total: files.length,
  editorial: 0,
  buyerGuide: 0,
  deals: 0,
  archiveNoindex: 0,
  featured: 0,
  flagship: 0,
}

const errors = []
const warnings = []

function stripFencedBlocks(body) {
  return body.replace(/```[\s\S]*?```/g, '')
}

for (const file of files) {
  const slug = file.replace(/\.mdx$/, '')
  const raw = fs.readFileSync(path.join(BLOG_DIR, file), 'utf8')
  const { data, content } = matter(raw)

  if (data.lane !== undefined && !VALID_LANES.has(data.lane)) {
    errors.push(`[invalid-lane] ${slug}: unexpected lane "${data.lane}"`)
  }
  const lane = data.lane || 'editorial'
  const isNoindex = data.noindex === true
  const isUnlisted = data.unlisted === true
  const isDraft = data.draft === true

  if (isDraft) continue

  if (lane === 'archive' && !isNoindex) {
    errors.push(`[archive-missing-noindex] ${slug}: lane "archive" requires noindex: true`)
  }
  if ((lane === 'buyer-guide' || lane === 'deals') && !isNoindex && !isUnlisted) {
    errors.push(`[commercial-not-unlisted] ${slug}: lane "${lane}" requires unlisted: true`)
  }

  if (isNoindex) stats.archiveNoindex++
  else if (lane === 'deals') stats.deals++
  else if (lane === 'buyer-guide') stats.buyerGuide++
  else stats.editorial++

  if (data.featured === true && !isNoindex && !isUnlisted) stats.featured++
  if (data.flagship === true && !isNoindex) stats.flagship++

  // Structural checks apply strictly to indexed posts
  if (!isNoindex) {
    const cleanBody = stripFencedBlocks(content)
    const bodyH1 = cleanBody.match(/^#\s+.+$/m)
    if (bodyH1) {
      errors.push(`[dup-h1] ${slug}: body contains H1 "${bodyH1[0].slice(0, 60)}"`)
    }

    if (
      data.tldr &&
      (/^#{1,4}\s+TL;DR\b/im.test(cleanBody) ||
        /^\*\*TL;DR\b/im.test(cleanBody) ||
        /^>\s*\*\*TL;DR\b/im.test(cleanBody))
    ) {
      errors.push(`[dup-tldr] ${slug}: body TL;DR duplicates frontmatter tldr`)
    }

    if (
      data.architectNote &&
      typeof data.architectNote === 'object' &&
      !String(data.architectNote.recommendation || '').trim()
    ) {
      errors.push(`[empty-architect-note] ${slug}: architectNote.recommendation is empty`)
    }

    if (!data.image || typeof data.image !== 'string') {
      errors.push(`[missing-image] ${slug}: indexed post lacks frontmatter image`)
    } else if (data.image.startsWith('/images/blog/') && !HERO_MANIFEST.has(data.image)) {
      errors.push(`[unlisted-manifest-hero] ${slug}: ${data.image} missing from blog-hero-manifest.json`)
    }

    if (data.thumbnailHook && /,\s*(?:not|never)\b/i.test(String(data.thumbnailHook))) {
      errors.push(`[hook-contrast-formula] ${slug}: thumbnailHook uses prohibited contrast formula "${data.thumbnailHook}"`)
    }

    if (data.title && data.title.length > 75) {
      warnings.push(`[long-title] ${slug}: ${data.title.length} chars`)
    }
    if (data.description && (data.description.length < 40 || data.description.length > 175)) {
      warnings.push(`[desc-len] ${slug}: ${data.description.length} chars`)
    }
  } else {
    // Every noindex archive post must also stay unlisted from /blog showcase
    if (!isUnlisted) {
      errors.push(`[noindex-not-unlisted] ${slug}: noindex post should also set unlisted: true`)
    }

    // Dedicated App Router pages override [slug]/page.tsx metadata, so they must also set index: false
    const dedicatedPagePath = path.join(ROOT, 'app', 'blog', slug, 'page.tsx')
    if (fs.existsSync(dedicatedPagePath)) {
      const dedicatedSrc = fs.readFileSync(dedicatedPagePath, 'utf8')
      if (!/\bindex\s*:\s*false\b/.test(dedicatedSrc)) {
        errors.push(`[dedicated-route-noindex] ${slug}: app/blog/${slug}/page.tsx lacks robots index: false`)
      }
    }
  }
}

// Validate blogDomainMap slugs resolve against lib/research/domains.ts (both double- and single-quoted slugs)
const domainsSrc = fs.readFileSync(path.join(ROOT, 'lib', 'research', 'domains.ts'), 'utf8')
const validDomainSlugs = new Set(
  [...domainsSrc.matchAll(/(?:"slug"|\bslug)\s*:\s*["']([^"']+)["']/g)].map((m) => m[1])
)
const domainMapSrc = fs.readFileSync(path.join(ROOT, 'lib', 'research', 'blog-domain-map.ts'), 'utf8')
const domainMapBlock = domainMapSrc.match(/export const blogDomainMap[\s\S]*?=\s*\{([\s\S]*?)\n\}/)
if (!domainMapBlock) {
  errors.push('[domain-map-parse] Could not parse blogDomainMap in lib/research/blog-domain-map.ts')
} else {
  for (const entry of domainMapBlock[1].matchAll(/'([^']+)'\s*:\s*\[([^\]]*)\]/g)) {
    const blogSlug = entry[1]
    for (const ref of entry[2].matchAll(/'([^']+)'/g)) {
      const domainSlug = ref[1]
      if (!validDomainSlugs.has(domainSlug)) {
        errors.push(`[invalid-research-domain] ${blogSlug}: "${domainSlug}" missing from lib/research/domains.ts`)
      }
    }
  }
}

if (stats.featured > 12) {
  errors.push(`[featured-cap] ${stats.featured} featured posts (max allowed: 12)`)
}

console.log('=== BLOG HYGIENE AUDIT ===')
console.log(JSON.stringify(stats, null, 2))
console.log(`Warnings: ${warnings.length}`)
if (warnings.length) {
  for (const w of warnings.slice(0, 15)) console.log('  WARN', w)
  if (warnings.length > 15) console.log(`  ...and ${warnings.length - 15} more warnings`)
}

if (errors.length) {
  console.error(`\nERRORS (${errors.length}):`)
  for (const e of errors.slice(0, 40)) console.error('  ERR', e)
  if (errors.length > 40) console.error(`  ...and ${errors.length - 40} more errors`)
  process.exit(1)
}

console.log('\nPASS: blog hygiene audit clean (0 errors)')
