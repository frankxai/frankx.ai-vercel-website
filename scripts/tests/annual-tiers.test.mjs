import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { GOLD, PLATINUM, canSplitGold, euro, goldPrice, yearPriceIsOpen } from '../../data/annual-tiers.ts'

const read = (path) => readFileSync(path, 'utf8')
const page = read('app/gold-and-platinum/page.tsx')

test('the Gold price rises at midnight in Amsterdam', () => {
  assert.equal(goldPrice(new Date('2026-12-31T22:59:59Z')), 10_000)
  assert.equal(goldPrice(new Date('2026-12-31T23:00:00Z')), 11_988)
  assert.equal(yearPriceIsOpen(new Date('2027-01-05T12:00:00Z')), false)
})

test('paying in two halves ends when the second half is due', () => {
  assert.equal(canSplitGold(new Date('2027-03-31T21:59:59Z')), true)
  assert.equal(canSplitGold(new Date('2027-03-31T22:00:00Z')), false)
})

test('the later price is four quarters at the live Circle price', () => {
  const circle = read('data/products.ts').match(/slug: 'founders-circle'[\s\S]*?eur: (\d+)/)
  assert.equal(GOLD.fullPrice, Number(circle[1]) * 4)
  assert.ok(page.includes(euro(Number(circle[1]))))
})

test('the page states what the data promises', () => {
  assert.equal(GOLD.places, 6)
  assert.equal(page.match(/I take six Gold clients in 2027/g).length, 2)
  assert.equal(PLATINUM.places, 1)
  assert.ok(page.includes('One place in 2027.'))
  assert.equal(PLATINUM.sponsored, 2)
  assert.ok(page.includes('Two Gold years to give away'))
  assert.match(page, /export const dynamic = 'force-dynamic'/)
})

test('the form never reports a dropped application as sent', () => {
  const form = read('components/gold-platinum/ApplyForm.tsx')
  assert.match(form, /if \(!res\.ok \|\| !json\.ok\) throw/)
  assert.match(read('app/api/intake/route.ts'), /ok: false, code: SPAM_CHECK_CODE/)
  assert.doesNotMatch(form, /name="website"/)
})
