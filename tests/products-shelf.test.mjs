import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { sortShelf } from '../lib/products/shelf.ts'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const records = JSON.parse(read('data/products.json'))
const page = read('app/products/(index)/page.tsx')
const { available, applications, planned } = sortShelf(records)

test('the Founder’s Circle takes applications and is never listed as planned', () => {
  assert.deepEqual(
    applications.map((product) => product.id),
    ['founders-circle-guild']
  )
  assert.equal(
    planned.some((product) => product.id === 'founders-circle-guild'),
    false
  )
  assert.match(page, /href="\/founders-circle\/apply"/)
})

test('every record sits in one group, apart from Arcanea and the ACOS redirect', () => {
  const sorted = [...available, ...applications, ...planned].map((product) => product.id)
  assert.equal(new Set(sorted).size, sorted.length)
  const expected = records
    .filter((product) => product.brand !== 'arcanea' && product.slug !== 'agentic-creator-os')
    .map((product) => product.id)
  assert.deepEqual([...sorted].sort(), expected.sort())
})

test('nothing on a waitlist is published as in stock', () => {
  assert.equal(available.length, 9)
  for (const product of available) {
    assert.doesNotMatch(product.offer?.ctaPrimary ?? '', /waitlist|launch list/i, product.id)
    assert.doesNotMatch(product.offer?.ctaPrimaryHref ?? '', /^\/waitlist/, product.id)
  }
  assert.match(page, /numberOfItems: available\.length/)
})

test('a record whose tiers all lead to the waitlist is planned, even when its slug is live', () => {
  const record = { id: 'x', slug: 'vibe-os', name: 'X', headline: 'X' }
  const tiers = (...hrefs) => ({ ...record, pricing: { tiers: hrefs.map((ctaHref) => ({ ctaHref })) } })
  assert.equal(sortShelf([tiers('/waitlist?intent=x', '/waitlist')]).planned.length, 1)
  assert.equal(sortShelf([tiers('/waitlist', '/products/vibe-os')]).available.length, 1)
  assert.ok(planned.some((product) => product.id === 'creation-chronicles'))
})
