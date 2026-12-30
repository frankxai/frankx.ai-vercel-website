import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { EXAMPLE, examplePayback, PRIVATE_SESSION } from '../../data/private-session.ts'
import { buildServicesLlmsSection } from '../../lib/services-llms.ts'

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')

test('the example adds up, and the claim about four in ten holds', () => {
  assert.deepEqual(examplePayback(), { saved: 30, checking: 16, hours: 14, monthlyEur: 630, months: 24 })
  const worse = examplePayback({ ...EXAMPLE, usableShare: 0.4 })
  assert.ok(worse.checking / worse.saved >= 0.8 && worse.hours > 0)
})

test('one price for the session everywhere it is sold', () => {
  assert.equal(PRIVATE_SESSION.price, `€${PRIVATE_SESSION.priceEur} including VAT`)
  assert.match(read('app/pricing/page.tsx'), /price: PRIVATE_SESSION\.price/)
  assert.ok(buildServicesLlmsSection('https://example.com').includes(PRIVATE_SESSION.price))
  const page = read('app/coaching/page.tsx') + read('app/coaching/faqs.ts')
  for (const old of ['Builder Sprint', 'Architect Residency', 'Apply for Coaching']) assert.ok(!page.includes(old), old)
})

test('/pricing sells one cohort, the Orchestrator Lab, at the price of its own page', () => {
  const pricing = read('app/pricing/page.tsx')
  assert.ok(!pricing.includes('1,450') && !pricing.includes('2,250') && !pricing.includes('Academy'))
  assert.match(pricing, /€1,490 plus VAT/)
  assert.match(read('data/orchestrator-lab.ts'), /€1,490 plus VAT/)
})

test('the request form uses the shared intake, asks for consent and recovers from the spam check', () => {
  const form = read('components/coaching/SessionRequestForm.tsx')
  assert.match(form, /fetch\('\/api\/intake'/)
  assert.match(form, /name="consent" type="checkbox" required/)
  assert.match(form, /clearSpamCheck\(form, json\.code\)/)
})

test('every name in a desktop menu group belongs to a menu item', () => {
  const nav = read('components/NavigationMega.tsx')
  const names = new Set([...nav.matchAll(/name: (['"])(.*?)\1/g)].map((m) => m[2]))
  const grouped = [...nav.matchAll(/items: \[('[^\]]*')\]/g)].flatMap((m) => [...m[1].matchAll(/'([^']+)'/g)].map((n) => n[1]))
  assert.ok(grouped.includes('Private session'))
  assert.deepEqual(grouped.filter((n) => !names.has(n)), [])
})
