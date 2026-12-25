import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { pricingFacts, productNode, renderAiCatalog, renderServerCard } from '../../ax/render/index.mjs'
import { validateManifest } from '../../ax/render/validate.mjs'
import { frankxServerCard, SERVER_CARD_URL } from '../../lib/mcp-server-card.ts'

const source = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8')
const site = JSON.parse(source('ax/site.json'))
const pricing = source('app/pricing/page.tsx')

test('a quarterly engagement is still quarterly after regeneration', () => {
  assert.ok(validateManifest(site).ok)
  assert.match(pricing, /€2,997 \/ quarter/)
  assert.match(pricingFacts(site).find(row => row.plan.includes('Circle')).price, /€2997 per quarter/)
  assert.match(pricingFacts(site).find(row => row.plan === 'Architecture Sprint').price, /^From /)
  assert.match(source('ax/answer.html'), /€2997 per quarter/)
  assert.doesNotMatch(source('components/ax/ax-data.ts'), /€2997 one-time|download immediately|schema.org\/InStock/)
})

test('the pricing page retains its own cards without a duplicate raw table', () => {
  assert.doesNotMatch(pricing, /AxAnswerBlock|AX_ANSWER_HTML/)
  assert.match(pricing, /no card is charged today/i)
  assert.match(site.answer.setupTime, /does not deliver/)
})

test('a live site alone never establishes checkout availability', () => {
  assert.equal(productNode(site).offers, undefined)
  const copy = structuredClone(site)
  const item = copy.pricing.plans.find(plan => plan.price === 49)
  item.availability = 'InStock'
  const offers = productNode(copy).offers
  assert.deepEqual(offers.map(offer => offer.name), [item.name])
  assert.equal(offers[0].availability, 'https://schema.org/InStock')
  copy.status = 'parked'
  assert.equal(productNode(copy).offers, undefined)
})

test('the catalogue describes the canonical card and leaves argument discovery to tools/list', () => {
  const catalog = renderAiCatalog(site)
  assert.equal(catalog.resources.find(r => r.rel === 'mcp-server-card').href, SERVER_CARD_URL)
  assert.equal(catalog.resources.some(r => r.rel === 'structured-data'), false)
  assert.equal('tools' in frankxServerCard(), false)
  assert.equal('tools' in renderServerCard(site), false)
  assert.match(source('lib/ax-catalog.ts'), /frankxServerCard as axServerCardDocument/)
})

for (const path of ['ai-catalog.json', 'mcp/server-card.json']) {
  test(path + ' allows conditional read preflights', () => {
    const route = source('app/.well-known/' + path + '/route.ts')
    assert.match(route, /Access-Control-Allow-Headers[^\n]+If-None-Match/i)
    assert.match(route, /request.headers.get\('if-none-match'\)/)
  })
}
