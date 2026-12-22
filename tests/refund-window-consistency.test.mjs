import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

test('pricing and the refund policy advertise the same 30-day window for digital kits and cohorts', () => {
  const pricing = fs.readFileSync('app/pricing/page.tsx', 'utf8')
  const refund = fs.readFileSync('app/legal/refund/page.tsx', 'utf8')

  assert.ok(
    pricing.includes('30-day refund window on digital kits and cohorts starting on delivery date or cohort kickoff'),
    'pricing must keep the 30-day digital kits and cohorts promise',
  )
  assert.ok(pricing.includes('href="/legal/refund"'), 'pricing must link the refund policy beside the promise')
  assert.ok(
    refund.includes('30-day refund window starting on the delivery date or cohort kickoff'),
    'refund policy must state the same 30-day window for digital kits and cohorts',
  )
  assert.ok(
    refund.includes('never on the pre-sell checkout day'),
    'refund policy must keep the pre-sell checkout boundary',
  )
})

test('no page contradicts the 30-day window for kits, templates and cohorts', () => {
  const pages = [
    'app/terms/page.tsx',
    'app/build/template-pack/page.tsx',
    'app/ai-architecture/templates/page.tsx',
    'app/cohorts/page.tsx',
    'app/pricing/page.tsx',
  ]
  for (const page of pages) {
    const text = fs.readFileSync(page, 'utf8')
    assert.match(text, /30[ -]days?/, `${page} must state the 30-day window`)
    assert.doesNotMatch(text, /14-day (no-questions )?refund|cannot offer refunds|are non-refundable/, page)
  }
})

test('the extra cohort month is bounded and never promises income', () => {
  const refund = fs.readFileSync('app/legal/refund/page.tsx', 'utf8')
  for (const term of ['four weekly group reviews', 'within 14 days of the last session', 'once per seat', 'not a promise of income']) {
    assert.ok(refund.includes(term), `refund policy must keep: ${term}`)
  }
})
