import assert from 'node:assert/strict'
import test from 'node:test'
import { quote, summarize } from '../../lib/astra-cost.mjs'

const examples = [[{"fresh":272000,"output":10000},2.576],
  [{"fresh":272001,"output":10000},4.952016],
  [{"fresh":54000,"read":216000,"output":10000},0.9184],
  [{"fresh":54600,"read":218400,"output":10000},1.64832],
  [{"fresh":0,"write30":100000,"output":0},1],
  [{"fresh":0,"write12":100000,"output":0,"fast":true},4],
  [{"fresh":922000,"output":128000},22.432],
  [{"fresh":922001,"output":0},"RangeError"],
  [{"fresh":-1,"output":0},"TypeError"],
  [{"fresh":0,"output":128001},"RangeError"],
  [{"fresh":0,"output":1.5},"TypeError"],
  [{"fresh":0,"read":272001,"output":0},0.2176008]]
for (const [request, expected] of examples) {
  test(JSON.stringify(request), () => {
    if (typeof expected === 'number') assert.equal(quote(request), expected)
    else assert.throws(() => quote(request), { name: expected })
  })
}

test('short retention pays on the first complete reuse, long on the second', () => {
  const request = values => quote({ fresh: 0, output: 0, ...values })
  const fresh = request({ fresh: 100000 })
  const hit = request({ read: 100000 })
  const short = request({ write30: 100000 })
  const long = request({ write12: 100000 })
  assert.equal(2 * fresh, 1.60)
  assert.equal(short + hit, 1.04)
  assert.equal(long + hit, 2.04)
  assert.ok(short + hit < 2 * fresh)
  assert.ok(long + hit > 2 * fresh)
  assert.ok(long + 2 * hit < 3 * fresh)
})

const retry = [
  { request: { fresh: 54000, read: 216000, output: 10000 }, usable: false },
  { request: { fresh: 54600, read: 218400, output: 10000 }, usable: true },
]
test('keep the entire cost when no result is usable', () => {
  assert.deepEqual(summarize([]), { accepted: 0, usd: 0, perAccepted: null })
  assert.deepEqual(summarize(retry.slice(0, 1)), { accepted: 0, usd: 0.9184, perAccepted: null })
})
test('charge a rejected request and its long-context retry to the accepted result', () => {
  assert.deepEqual(summarize(retry), { accepted: 1, usd: 2.56672, perAccepted: 2.56672 })
})
test('divide by accepted results and preserve fractional costs', () => {
  const extra = { request: { fresh: 0, read: 1, output: 0, fast: true }, usable: true }
  assert.deepEqual(summarize([...retry, extra]), { accepted: 2, usd: 2.5667208, perAccepted: 1.2833604 })
})
test('reject ungraded or malformed entries', () => {
  assert.throws(() => summarize([{ request: retry[0].request }]), TypeError)
  assert.throws(() => summarize([{ request: { fresh: -1, output: 0 }, usable: false }]), TypeError)
})
