import assert from 'node:assert/strict'
import test from 'node:test'
import { startNextServer, stopManagedProcess } from './helpers/managed-next-process.mjs'

// #1369: the homepage server HTML is the first thing every visitor downloads.
// This byte budget is a ratchet: it sits 3% above the measured size
// (283,672 B on grok-box after #1369 pass 2; 299,001 B after pass 1; 323,040 B
// on main 934ad2e5), so growth needs a deliberate budget change in review.
// Lower it whenever a change makes the page lighter. Target from the issue:
// < 140 KB.
export const HOMEPAGE_HTML_BUDGET_BYTES = 292_182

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
    const bytes = Buffer.byteLength(html)
    console.log('homepage HTML: ' + bytes + ' B (budget ' + HOMEPAGE_HTML_BUDGET_BYTES + ' B)')
    assert.ok(bytes <= HOMEPAGE_HTML_BUDGET_BYTES, 'homepage HTML is ' + bytes + ' B, over the ' + HOMEPAGE_HTML_BUDGET_BYTES + ' B budget (#1369)')
    // The Mind Palace rooms render once for every breakpoint, not once per breakpoint.
    const rooms = html.match(/data-palace-room=""/g)?.length ?? html.match(/data-palace-room/g)?.length ?? 0
    assert.equal(rooms, 9, 'expected 9 Mind Palace room cards in the HTML, found ' + rooms)
  } finally {
    await stopManagedProcess(server)
  }
})
