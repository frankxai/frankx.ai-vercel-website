// Every hosted-checkout offer ships closed, and opening one needs both a
// "for sale" status and a known https checkout host.
//
//   node --experimental-strip-types --test scripts/tests/external-offers.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { EXTERNAL_OFFERS, openExternalOffer } from '../../lib/external-offers.ts'

test('every registered offer is closed in source', () => {
  for (const [slug, offer] of Object.entries(EXTERNAL_OFFERS)) {
    assert.equal(openExternalOffer(slug), null, `${slug} must ship closed`)
    assert.ok(!offer.status.toLowerCase().startsWith('for sale'))
  }
})

test('unknown slug returns null', () => {
  assert.equal(openExternalOffer('does-not-exist'), null)
})

test('an open offer on a known host is returned', () => {
  const slug = 'agentic-architecture-field-guide-founding'
  const original = EXTERNAL_OFFERS[slug]
  try {
    EXTERNAL_OFFERS[slug] = { ...original, status: 'for sale (test)' }
    assert.equal(openExternalOffer(slug)?.href, original.href)
  } finally {
    EXTERNAL_OFFERS[slug] = original
  }
})

test('an open offer on an unknown or plain-http host stays closed', () => {
  const slug = 'agentic-architecture-field-guide-founding'
  const original = EXTERNAL_OFFERS[slug]
  try {
    for (const href of ['https://evil.example/pay', 'http://buy.polar.sh/x', 'not a url']) {
      EXTERNAL_OFFERS[slug] = { ...original, status: 'for sale', href }
      assert.equal(openExternalOffer(slug), null, href)
    }
  } finally {
    EXTERNAL_OFFERS[slug] = original
  }
})
