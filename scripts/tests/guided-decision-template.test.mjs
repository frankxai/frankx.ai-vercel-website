import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { register } from 'node:module'
import test from 'node:test'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
register('./support/app-module-hooks.mjs', import.meta.url)
const T = '../../templates/guided-decision'
const { config } = await import(`${T}/lib/guided-decision/config.ts`)
const { check, fromHash, reader, toHash, toMarkdown } = await import(`${T}/lib/guided-decision/engine.ts`)
const { createServer, POST } = await import(`${T}/app/api/guided-decision/mcp/route.ts`)
const { scoreTools } = await import('./vendor/mcp-doctor-score.ts')

const combos = config.questions.reduce((all, q) => all.flatMap((a) => (q.kind === 'choice' ? q.options.map((o) => o.id) : [q.min, q.start, q.max]).map((v) => ({ ...a, [q.id]: v }))), [{}])

test('every combination of answers gives a whole result, and one of them says no', () => {
  const offers = new Set()
  for (const a of combos) {
    const r = config.decide(reader(check(config, a)))
    assert.doesNotMatch([JSON.stringify(r), toMarkdown(config, a)].join(), /NaN|undefined|Infinity/)
    assert.ok(config.offers.some((o) => o.id === r.offer))
    offers.add(r.offer)
    assert.deepEqual(fromHash(config, toHash(a)), { answers: a, ask: null })
  }
  assert.deepEqual([...offers].sort(), ['free', 'review', 'service'])
})

test('answers outside the limits are refused', () => {
  const a = combos[0]
  for (const bad of [{ ...a, hours: 0 }, { ...a, hours: 'x' }, { ...a, who: 'boss' }, { ...a, late: undefined }, {}]) assert.equal(check(config, bad), null)
  assert.equal(fromHash(config, `${toHash(a)}&ask=nothing`).ask, null)
  assert.equal(fromHash(config, `${toHash(a)}&ask=review`).ask, 'review')
})

test('its MCP server meets the same quality bar as ours and never sends anything', async () => {
  const [ct, st] = InMemoryTransport.createLinkedPair()
  const client = new Client({ name: 'c', version: '0' })
  await createServer().connect(st)
  await client.connect(ct)
  const { tools } = await client.listTools()
  const report = scoreTools(tools, config.service)
  assert.equal(report.percent, 100, JSON.stringify(report.criteria.filter((c) => c.points < 2)))
  const a = { who: 'me', hours: 10, rate: 60, late: 'never' }
  const r = (await client.callTool({ name: 'books_decide', arguments: a })).structuredContent
  assert.equal(r.nextStep.name, 'I do your books every month')
  const req = (await client.callTool({ name: 'books_prepare_request', arguments: { ...a, offer: 'service' } })).structuredContent
  assert.equal(req.sent, false)
  assert.equal(fromHash(config, new URL(req.url).hash).ask, 'service')
  await client.close()
  const res = await POST(new Request('http://x/', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }) }))
  assert.equal((await res.json()).result.tools.length, 2)
})

test('the packed template is current and holds nothing private', () => {
  execFileSync('node', ['scripts/build-guided-decision.mjs', '--check'])
  const packed = readFileSync('public/r/guided-decision.json', 'utf8')
  assert.doesNotMatch(packed, /Oracle|€300|2,900|process\.env|@\/lib\/(sessions|decide)/)
})
