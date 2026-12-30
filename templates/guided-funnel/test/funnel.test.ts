import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'

import { contrast, isFree, parseFunnel, type Funnel } from '../src/config.js'
import { enquiry, openOffers, recommend } from '../src/recommend.js'
import { renderLlms, renderOffers, renderPage } from '../src/render.js'
import { createServer } from '../src/server.js'

const raw = () => JSON.parse(readFileSync('funnel.json', 'utf8')) as Funnel
const funnel = parseFunnel(raw())
const answers = funnel.paths.flatMap((path) => path.answers)
const broken = (change: (copy: Funnel) => void) => {
  const copy = raw()
  change(copy)
  return () => parseFunnel(copy)
}

test('mistakes in the file are refused with a sentence that says what to change', () => {
  assert.throws(broken((f) => { f.paths[0]!.answers[0]!.offer = 'gold' }), /names the offer "gold", which does not exist/)
  assert.throws(broken((f) => { f.offers[1]!.id = 'checklist' }), /used twice/)
  assert.throws(broken((f) => { f.offers[0]!.price = '€5' }), /No answer leads to a free offer/)
  assert.throws(broken((f) => { f.offers[1]!.url = 'javascript:alert(1)' }), /full https address/)
  assert.throws(broken((f) => { f.offers[1]!.closes = '2030-01-01' }), /Add afterClosing/)
  assert.throws(broken((f) => { f.page.color = '#ffff00' }), /too light/)
})

test('an offer closes on its day and the fallback takes over', () => {
  const copy = raw()
  copy.offers[1]!.closes = '2030-01-01'
  for (const answer of copy.paths.flatMap((path) => path.answers)) {
    if (answer.offer === 'catch-up') answer.afterClosing = { offer: 'monthly', title: 'Start fresh', because: 'Catch-up has closed.' }
  }
  const dated = parseFunnel(copy)
  assert.equal(recommend(dated, 'months-behind', new Date('2029-12-31T23:59:59Z'))!.offer.id, 'catch-up')
  const after = new Date('2030-01-01T00:00:00Z')
  assert.equal(recommend(dated, 'months-behind', after)!.offer.id, 'monthly')
  assert.equal(recommend(dated, 'months-behind', after)!.later, null)
  assert.ok(!openOffers(dated, after).some((offer) => offer.id === 'catch-up'))
  assert.ok(!renderPage(dated, after).includes('€450') && !renderLlms(dated, after).includes('€450'))
})

test('every proposal and price is in the page, and text from the file cannot become markup', () => {
  const html = renderPage(funnel)
  for (const answer of answers) assert.ok(html.includes(`data-answer="${answer.id}"`))
  for (const offer of openOffers(funnel)) assert.ok(html.includes(offer.price) && renderOffers(funnel).includes(offer.price) && renderLlms(funnel).includes(offer.price))
  const copy = raw()
  copy.offers[1]!.name = '</script><script>alert(1)</script>'
  assert.ok(!renderPage(parseFunnel(copy)).includes('<script>alert'))
})

test('an enquiry keeps the words, line breaks and signs of the person', () => {
  const { url } = enquiry(funnel, funnel.offers[1]!, 'Two shops & one café?\nStart in May.')
  assert.equal(new URL(url).searchParams.get('body')!.trim(), 'Two shops & one café?\nStart in May.')
})

test('helpers: free prices and contrast', () => {
  for (const price of ['Free', 'Free to ask', '€0', '0']) assert.equal(isFree(price), true, price)
  for (const price of ['€450', 'From €10', '€0.99', 'Freedom plan €9']) assert.equal(isFree(price), false, price)
  assert.equal(Math.round(contrast('#000000')), 21)
})

test('the MCP server gives the same proposal as the page and sends nothing', async () => {
  const [near, far] = InMemoryTransport.createLinkedPair()
  const server = createServer(funnel)
  const client = new Client({ name: 'test', version: '0' })
  await Promise.all([server.connect(far), client.connect(near)])
  try {
    const { tools } = await client.listTools()
    assert.deepEqual(tools.map((tool) => tool.name), ['list_offers', 'recommend_offer', 'prepare_enquiry'])
    assert.ok(tools.every((tool) => tool.annotations?.readOnlyHint))
    for (const answer of answers) {
      const reply = await client.callTool({ name: 'recommend_offer', arguments: { answer: answer.id } })
      assert.deepEqual(reply.structuredContent, JSON.parse(JSON.stringify(recommend(funnel, answer.id))))
    }
    const ready = await client.callTool({ name: 'prepare_enquiry', arguments: { offer: 'catch-up', words: 'I am three months behind with my shop.' } })
    assert.equal((ready.structuredContent as { sent: boolean }).sent, false)
    const wrong = await client.callTool({ name: 'recommend_offer', arguments: { answer: 'anything' } })
    assert.equal(wrong.isError, true)
  } finally {
    await client.close()
  }
})
