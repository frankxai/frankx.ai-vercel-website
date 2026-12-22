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
