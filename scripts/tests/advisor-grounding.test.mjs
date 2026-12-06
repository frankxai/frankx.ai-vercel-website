import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import {
  EXCLUDED_PREFIXES,
  availabilityOf,
  costUsd,
  isPublicRoute,
  listOffers,
  searchRoutes,
} from '../../lib/advisor/grounding.ts'

const routes = JSON.parse(readFileSync(new URL('../../data/route-index.json', import.meta.url), 'utf8')).routes
const products = JSON.parse(readFileSync(new URL('../../data/products.json', import.meta.url), 'utf8'))
const checkoutSource = readFileSync(new URL('../../lib/checkout-products.ts', import.meta.url), 'utf8')
const NOT_FOR_SALE = 'pre-stage (not for sale)'

// Rebuild the checkout registry from source so the test fails if a product opens
// or closes without the advisor's availability following it.
const checkout = {}
for (const m of checkoutSource.matchAll(/"([a-z0-9-]+)":\s*\{[^}]*?status:\s*(NOT_FOR_SALE|"[^"]*")/g)) {
  checkout[m[1]] = { status: m[2] === 'NOT_FOR_SALE' ? NOT_FOR_SALE : m[2].slice(1, -1) }
}

test('checkout registry parsed from source', () => {
  assert.ok(Object.keys(checkout).length >= 5)
})

test('family, private and internal surfaces never appear in search', () => {
  for (const q of ['family papa oma tree', 'dashboard admin ops', 'prototype design lab', 'friends valentines']) {
    for (const hit of searchRoutes(routes, q, 8)) {
      assert.ok(isPublicRoute(hit.href), `${hit.href} leaked for "${q}"`)
    }
  }
  for (const prefix of EXCLUDED_PREFIXES) {
    assert.equal(isPublicRoute(`${prefix}/anything`), false)
    assert.equal(isPublicRoute(prefix), false)
  }
  assert.equal(isPublicRoute('/opsx'), true, 'prefix match must respect path segments')
})

// Hard-coded here, not read from the module, so dropping a prefix there fails here.
const SENSITIVE = ['/familie', '/family', '/papa', '/friends', '/dashboard', '/admin', '/checkout']

test('every sensitive route stays hidden even when searched by its own title', () => {
  const sensitive = routes.filter((r) => SENSITIVE.some((p) => r.href === p || r.href.startsWith(`${p}/`)))
  assert.ok(sensitive.length > 10, 'fixture: route index should contain sensitive routes')
  for (const r of sensitive) {
    assert.equal(isPublicRoute(r.href), false, r.href)
    for (const hit of searchRoutes(routes, `${r.title} ${r.href.replace(/\//g, ' ')}`, 8)) {
      assert.ok(!SENSITIVE.some((p) => hit.href === p || hit.href.startsWith(`${p}/`)), `${hit.href} leaked`)
    }
  }
})

test('search returns real, relevant pages from the route index', () => {
  const hrefs = new Set(routes.map((r) => r.href))
  const hits = searchRoutes(routes, 'suno music prompts', 5)
  assert.ok(hits.length > 0)
  for (const h of hits) assert.ok(hrefs.has(h.href))
  assert.ok(hits.some((h) => /suno|music/i.test(`${h.title} ${h.href}`)))
  assert.deepEqual(searchRoutes(routes, '  ', 5), [])
})

test('a product checkout refuses is never offered as purchasable', () => {
  const offers = listOffers(products, checkout, NOT_FOR_SALE)
  for (const o of listOffers(products, checkout, NOT_FOR_SALE, 'kit system agent creator music')) offers.push(o)
  for (const o of offers) {
    const sale = checkout[o.id]
    if (sale && sale.status === NOT_FOR_SALE) assert.equal(o.availability, 'not-for-sale', o.id)
  }
  const closed = Object.keys(checkout).find((id) => checkout[id].status === NOT_FOR_SALE && products.some((p) => p.id === id))
  assert.ok(closed, 'expected at least one closed checkout product in the catalog')
  assert.equal(availabilityOf(products.find((p) => p.id === closed), checkout, NOT_FOR_SALE), 'not-for-sale')
})

test('a free badge never overrides a closed checkout', () => {
  const product = { id: 'closed-kit', slug: 'closed-kit', name: 'Closed kit', badge: 'Free download' }
  assert.equal(availabilityOf(product, { 'closed-kit': { status: NOT_FOR_SALE } }, NOT_FOR_SALE), 'not-for-sale')
  assert.equal(availabilityOf(product, {}, NOT_FOR_SALE), 'free')
})

test('free products resolve to free and every offer links to its product page', () => {
  const free = products.find((p) => p.badge === 'Free download' && !checkout[p.id])
  assert.equal(availabilityOf(free, checkout, NOT_FOR_SALE), 'free')
  const hrefs = new Set(routes.map((r) => r.href))
  for (const o of listOffers(products, checkout, NOT_FOR_SALE)) assert.ok(hrefs.has(o.href), o.href)
})

test('cost receipt multiplies tokens by catalog price', () => {
  assert.equal(costUsd({ inputTokens: 12000, outputTokens: 600 }, { input: 0.0000001, output: 0.0000005 }), 0.0015)
  assert.equal(costUsd({}, { input: 1, output: 1 }), 0)
})
