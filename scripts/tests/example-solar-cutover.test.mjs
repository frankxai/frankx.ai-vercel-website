import test from 'node:test'
import assert from 'node:assert/strict'
import {
  EXAMPLE_SOLAR_FIXTURE,
  isValidIsoDate,
  reconcileSolarCutover,
} from '../../lib/ai-architecture/example-solar-cutover.mjs'

function cloneFixture() {
  return structuredClone(EXAMPLE_SOLAR_FIXTURE)
}

test('clean Example Solar GmbH baseline passes with valid lifecycle transitions', () => {
  const result = reconcileSolarCutover(cloneFixture())
  assert.equal(result.ok, true)
  assert.deepEqual(result.findings, [])
  assert.deepEqual(result.checked, {
    legacyInvoices: 2,
    erpOpenings: 1,
    shopEvents: 3,
  })
})

test('blocks missing_odoo_opening when open legacy invoice lacks ERP opening', () => {
  const data = cloneFixture()
  data.erpOpenings = []
  const result = reconcileSolarCutover(data)
  assert.equal(result.ok, false)
  assert.equal(result.findings.some((f) => f.code === 'missing_odoo_opening' && f.action === 'block_cutover'), true)
})

test('blocks open_balance_mismatch when minor units differ', () => {
  const data = cloneFixture()
  data.erpOpenings[0].openMinor = 425100
  const result = reconcileSolarCutover(data)
  assert.equal(result.ok, false)
  assert.equal(result.findings.some((f) => f.code === 'open_balance_mismatch' && f.action === 'block_cutover'), true)
})

test('blocks currency_mismatch when USD opening matches EUR legacy invoice', () => {
  const data = cloneFixture()
  data.erpOpenings[0].currency = 'USD'
  const result = reconcileSolarCutover(data)
  assert.equal(result.ok, false)
  assert.equal(result.findings.some((f) => f.code === 'currency_mismatch' && f.action === 'block_cutover'), true)
})

test('blocks closed_invoice_reopened when closed legacy invoice appears in ERP openings', () => {
  const data = cloneFixture()
  data.erpOpenings.push({
    invoiceId: 'INV-DEMO-1002',
    openingDate: '2026-12-27',
    currency: 'EUR',
    openMinor: 0,
  })
  const result = reconcileSolarCutover(data)
  assert.equal(result.ok, false)
  assert.equal(result.findings.some((f) => f.code === 'closed_invoice_reopened' && f.action === 'block_cutover'), true)
})

test('rejects replayed_shop_event on duplicate eventId', () => {
  const data = cloneFixture()
  data.shopEvents.push({ ...data.shopEvents[1] })
  const result = reconcileSolarCutover(data)
  assert.equal(result.ok, false)
  assert.equal(result.findings.some((f) => f.code === 'replayed_shop_event' && f.action === 'reject_replay'), true)
})

test('blocks and escalates duplicate_order_approval when second approval alters totalMinor', () => {
  const data = cloneFixture()
  data.shopEvents.push({
    eventId: 'evt-demo-04',
    orderKey: 'shopify:demo-site:demo-order',
    type: 'order_approved',
    eventDate: '2026-12-23',
    currency: 'EUR',
    totalMinor: 205000,
  })
  const result = reconcileSolarCutover(data)
  assert.equal(result.ok, false)
  assert.equal(result.findings.some((f) => f.code === 'duplicate_order_approval' && f.action === 'block_and_escalate'), true)
})

test('rejects impossible calendar dates, fractional minor units, and non-.invalid emails', () => {
  assert.equal(isValidIsoDate('2026-02-30'), false)
  assert.equal(isValidIsoDate('2026-12-27'), true)

  const badDate = cloneFixture()
  badDate.legacyInvoices[0].issuedDate = '2026-02-30'
  assert.throws(() => reconcileSolarCutover(badDate), /Invalid legacy invoice issuedDate/)

  const fractional = cloneFixture()
  fractional.erpOpenings[0].openMinor = 12.5
  assert.throws(() => reconcileSolarCutover(fractional), /integer minor unit/)

  const realEmail = cloneFixture()
  realEmail.legacyInvoices[0].contactEmail = 'ops@example.com'
  assert.throws(() => reconcileSolarCutover(realEmail), /non-\.invalid/)
})
