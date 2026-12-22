import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { startNextServer, stopManagedProcess } from './helpers/managed-next-process.mjs'
import { renderedProblems } from './helpers/studio-homepage-rules.mjs'

// #1369: the homepage server HTML is the first thing every visitor downloads.
// This byte budget is a ratchet on what production ships, not on a plain `next start` build.
// Vercel changes the same HTML in four ways (www.frankx.ai, 2026-12-14, 311,752 B for the build
// `next start` renders as 299,001 B, so +12,751 B):
// - skew protection appends `&amp;dpl=dpl_<28>` (41 B) to every /_next/image URL of a public
//   image: 270 today. /_next/image URLs of static imports (url=%2F_next%2Fstatic...) get no dpl
//   but gain an encoded `immutable%2F` (12 B): 18 today.
// - it appends `?dpl=dpl_<28>` (37 B) to public-folder assets in src/srcSet (unoptimized
//   images and svgs): 20 today. Public hrefs (icons, feeds, page links) are not tagged.
// - it adds `data-dpl-id="dpl_<28>"` (47 B) to <html>.
// - /_next/static asset URLs gain an `immutable/` segment (10 B): 66 today.
// productionBytes() adds those four to the local size: 311,734 B for that build, 18 B under the
// deployed page (the rest is longer production asset hashes).
// Measured on grok-box after #1369 pass 2: 283,672 B local, 296,435 B production-equivalent
// (pass 1: 299,001 / 311,734 B; main 934ad2e5: 323,040 B local). The budget sits ~3% above
// the production-equivalent size, so growth needs a deliberate budget change in review.
// Lower it whenever a change makes the page lighter. Target from the issue: < 140 KB.
export const HOMEPAGE_HTML_BUDGET_BYTES = 305_000

const DPL_ID_BYTES = 28
const IMAGE_DPL_BYTES = '&amp;dpl=dpl_'.length + DPL_ID_BYTES // 41 B per public /_next/image URL
const STATIC_IMPORT_IMAGE_BYTES = 'immutable%2F'.length // 12 B per static-import /_next/image URL
const PUBLIC_ASSET_DPL_BYTES = '?dpl=dpl_'.length + DPL_ID_BYTES // 37 B per public-folder src
const DPL_DATA_ATTR_BYTES = ' data-dpl-id="dpl_"'.length + DPL_ID_BYTES // 47 B on <html>
const IMMUTABLE_SEGMENT_BYTES = 'immutable/'.length // 10 B per /_next/static asset URL

/** Public-folder files referenced from src/srcSet (not /_next, not protocol-relative). */
export function publicAssetSources(html) {
  let count = 0
  for (const match of html.matchAll(/\s(?:src|srcSet|srcset)="([^"]*)"/g)) {
    for (const candidate of match[1].split(',')) {
      const url = candidate.trim().split(/\s+/)[0]
      if (/^\/(?!\/|_next\/)[^?#\s]*\.[a-z0-9]+$/i.test(url)) count++
    }
  }
  return count
}

/** Local `next start` HTML size plus what Vercel adds when it serves the same page. */
export function productionBytes(html) {
  const imageUrls = html.match(/\/_next\/image\?url=/g)?.length ?? 0
  const staticImportImages = html.match(/\/_next\/image\?url=%2F_next%2Fstatic%2F/g)?.length ?? 0
  const staticAssets = html.match(/\/_next\/static\/(?:chunks|media)\//g)?.length ?? 0
  return (
    Buffer.byteLength(html) +
    (imageUrls - staticImportImages) * IMAGE_DPL_BYTES +
    staticImportImages * STATIC_IMPORT_IMAGE_BYTES +
    publicAssetSources(html) * PUBLIC_ASSET_DPL_BYTES +
    staticAssets * IMMUTABLE_SEGMENT_BYTES +
    DPL_DATA_ATTR_BYTES
  )
}

const port = Number(process.env.HTML_BUDGET_PORT || 4360)
const origin = 'http://127.0.0.1:' + port
const pause = (ms) => new Promise((done) => setTimeout(done, ms))

test('homepage server HTML stays inside its byte budget', async () => {
  const server = startNextServer({ cwd: process.cwd(), port })
  try {
    let html
    const deadline = Date.now() + 90_000
    for (;;) {
      try {
        const response = await fetch(origin + '/', { signal: AbortSignal.timeout(10_000), cache: 'no-store' })
        if (response.ok) { html = await response.text(); break }
      } catch { /* booting */ }
      assert.ok(Date.now() < deadline, 'next start did not answer within 90s')
      assert.equal(server.exitCode, null, 'next start exited early')
      await pause(1_000)
    }
    const local = Buffer.byteLength(html)
    const bytes = productionBytes(html)
    console.log('homepage HTML: ' + local + ' B local, ' + bytes + ' B production-equivalent (budget ' + HOMEPAGE_HTML_BUDGET_BYTES + ' B)')
    assert.ok(bytes <= HOMEPAGE_HTML_BUDGET_BYTES, 'homepage HTML is ' + bytes + ' B production-equivalent (' + local + ' B local), over the ' + HOMEPAGE_HTML_BUDGET_BYTES + ' B budget (#1369)')
    if (/<HomeStudio\b/.test(readFileSync('app/page.tsx', 'utf8'))) {
      const questions = [...readFileSync('app/page.tsx', 'utf8').matchAll(/question: '((?:[^'\\]|\\.)*)'/g)].map((m) => m[1].replace(/\\'/g, "'"))
      const release = readFileSync('data/homepage-featured-release.ts', 'utf8').match(/\btitle: '([^']+)'/)[1]
      assert.deepEqual(renderedProblems(html, { questions, release }), [])
      return
    }
    // The Mind Palace rooms render once for every breakpoint, not once per breakpoint.
    const rooms = html.match(/data-palace-room=""/g)?.length ?? html.match(/data-palace-room/g)?.length ?? 0
    assert.equal(rooms, 9, 'expected 9 Mind Palace room cards in the HTML, found ' + rooms)
  } finally {
    await stopManagedProcess(server)
  }
})
