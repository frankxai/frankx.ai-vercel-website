import assert from 'node:assert/strict'
import test from 'node:test'
import { startNextServer, stopManagedProcess } from './helpers/managed-next-process.mjs'

// #1369: the homepage server HTML is the first thing every visitor downloads.
// This byte budget is a ratchet on what production ships, not on a plain `next start` build.
// Vercel adds three things to the same HTML: a skew-protection `dpl=dpl_...` query on every
// /_next/image URL and a few static assets, a `data-dpl-id` attribute on <html>, and an
// `immutable/` path segment on /_next/static assets. On 2026-12-14 www.frankx.ai served
// 311,752 B for the build that `next start` renders as 299,001 B: +12,751 B, made of
// 11,810 B of dpl queries (270 x 41 B on image URLs, 20 x 37 B on svgs), 47 B of data-dpl-id,
// 660 B of immutable/ (66 asset URLs x 10 B) and ~234 B of longer asset hashes.
// productionBytes() adds the first three to the local size, so the number compared with the
// budget tracks the deployed page: it estimated 311,516 B for that build (-236 B, -0.08%).
// Measured on grok-box after #1369 pass 2: 283,672 B local, 296,217 B production-equivalent
// (pass 1: 299,001 / 311,516 B; main 934ad2e5: 323,040 B local). The budget sits ~3% above
// the production-equivalent size, so growth needs a deliberate budget change in review.
// Lower it whenever a change makes the page lighter. Target from the issue: < 140 KB.
export const HOMEPAGE_HTML_BUDGET_BYTES = 305_000

const DPL_ID_BYTES = 28
const DPL_IMAGE_QUERY_BYTES = '&amp;dpl=dpl_'.length + DPL_ID_BYTES // 41 B per /_next/image URL
const DPL_DATA_ATTR_BYTES = ' data-dpl-id="dpl_"'.length + DPL_ID_BYTES // 47 B on <html>
const IMMUTABLE_SEGMENT_BYTES = 'immutable/'.length // 10 B per /_next/static asset URL

/** Local `next start` HTML size plus what Vercel adds when it serves the same page. */
export function productionBytes(html) {
  const imageUrls = html.match(/\/_next\/image\?url=/g)?.length ?? 0
  const staticAssets = html.match(/\/_next\/static\/(?:chunks|media)\//g)?.length ?? 0
  return Buffer.byteLength(html) + imageUrls * DPL_IMAGE_QUERY_BYTES + staticAssets * IMMUTABLE_SEGMENT_BYTES + DPL_DATA_ATTR_BYTES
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
    // The Mind Palace rooms render once for every breakpoint, not once per breakpoint.
    const rooms = html.match(/data-palace-room=""/g)?.length ?? html.match(/data-palace-room/g)?.length ?? 0
    assert.equal(rooms, 9, 'expected 9 Mind Palace room cards in the HTML, found ' + rooms)
  } finally {
    await stopManagedProcess(server)
  }
})
