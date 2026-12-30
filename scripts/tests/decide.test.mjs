import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { register } from 'node:module'
import test from 'node:test'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
register('./support/app-module-hooks.mjs', import.meta.url)
const { EXPECTED, HARM, WORK } = await import('../../lib/decide/config.ts')
const { askFromHash, brief, CASES, fromHash, guessCheck, insight, mostAt, needAt, savesAt, toHash, toMarkdown, toSummary } = await import('../../lib/decide/decision.ts')
const { OFFERS, OPINION, openOffers, opinionOpen, others, suggest } = await import('../../lib/decide/offers.ts')
const { times } = await import('../../lib/decide/times.ts')
const { registerDecisionTools } = await import('../../lib/mcp/decision-tools.ts')
const { passMark } = await import('../../lib/twenty-cases/test.ts')

const PARTS = { work: 'quotes', tasks: 120, minutes: 25, hourly: 45, price: 15000, running: 0, harm: 'money', check: 8 }
const ALL = { opinion: true, session: true, sprint: true }
const CLOSED = { opinion: false, session: false, sprint: false }
const PROD = { VERCEL_ENV: 'production' }

test('the parts company gets the same pass mark as every other tool on the site', () => {
  const b = brief(PARTS)
  assert.equal(b.value, 2250) // 120 x 25 / 60 x 45
  assert.equal(b.need, 12)
  assert.equal(b.need, passMark({ tasks: 120, minutes: 25, hourly: 45, price: 15000, running: 0, check: 8 }, 24).need)
})

test('paying the most the brief allows still earns itself back at the expected score, and a little more does not', () => {
  for (const w of WORK) for (const h of HARM) {
    const a = { work: w.id, ...w.start, price: null, running: 0, harm: h.id }
    const most = mostAt(a, EXPECTED)
    if (most === 0) { assert.ok(savesAt(a, EXPECTED) <= 0 || savesAt(a, EXPECTED) * 24 < 1); continue }
    assert.ok(needAt(a, most) <= EXPECTED, `${w.id} ${h.id}: ${most} needs ${needAt(a, most)}`)
    assert.ok(needAt(a, most * 1.25) > EXPECTED - 1)
  }
})

test('every combination gives a whole brief: no broken number, no question in a headline, no empty line', () => {
  const seen = new Set()
  for (const w of WORK) for (const h of HARM) for (const tasks of [1, 40, 3000]) for (const price of [null, 0, 500, 9000, 400000]) for (const running of [0, 250]) {
    if (price === 0 && running === 0) continue
    const a = { work: w.id, ...w.start, tasks, price, running, harm: h.id }
    const b = brief(a)
    seen.add(b.kind)
    const text = [b.headline, b.why, b.stop, ...b.steps, ...b.ask, toMarkdown(a, b), toSummary(a, b), insight.volume(a), insight.time(a), insight.cost(a)].join('\n')
    assert.doesNotMatch(text, /NaN|undefined|null|Infinity|€-|—/, JSON.stringify(a))
    assert.doesNotMatch(b.headline, /\?/)
    assert.ok(toSummary(a, b).length <= 1400)
    assert.ok(b.need === null || (b.need >= 1 && b.need <= CASES))
    const s = suggest(a, b, ALL)
    // Never sell help on a purchase the brief advises against.
    if (b.kind === 'small') assert.equal(s.offer, 'none')
    if (b.kind === 'no') assert.equal(s.offer, 'test')
    if (b.kind === 'no' || b.kind === 'small') assert.deepEqual(others(s.offer, ALL, b.kind), [])
    if (b.need !== null && b.clear !== null) assert.ok(b.clear >= b.need)
  }
  assert.deepEqual([...seen].sort(), ['budget', 'hard', 'likely', 'maybe', 'no', 'small'])
})

test('a link brings back the same answers, and a broken one is refused', () => {
  for (const a of [PARTS, { ...PARTS, price: null, check: null }, { ...PARTS, running: 99.5 }]) assert.deepEqual(fromHash(toHash(a)), a)
  for (const bad of ['', '#x', '#work=quotes', toHash(PARTS).replace('tasks=120', 'tasks=-1'), toHash(PARTS).replace('quotes', '__proto__'), toHash(PARTS).replace('money', 'x'), toHash(PARTS).replace('15000', 'abc')]) assert.equal(fromHash(bad), null, bad)
  assert.deepEqual(askFromHash(`${toHash(PARTS)}&ask=session&at=a,b,c,d`), { offer: 'session', at: ['a', 'b', 'c'] })
  assert.equal(askFromHash(toHash(PARTS)), null)
})

test('checking never takes longer than the guess for the risk, and rises with it', () => {
  const minutes = HARM.map((h) => guessCheck(60, h.id))
  assert.deepEqual(minutes, [...minutes].sort((a, b) => a - b))
  assert.ok(minutes.at(-1) <= 30)
})

test('the suggestion climbs with the money at stake and never names a closed offer', () => {
  const at = (price, open = ALL) => { const a = { ...PARTS, tasks: 1200, price }; return suggest(a, brief(a), open).offer }
  assert.deepEqual([500, 2000, 15000, 30000].map((p) => at(p)), ['test', 'opinion', 'session', 'sprint'])
  assert.equal(at(30000, { ...ALL, sprint: false }), 'session')
  assert.equal(at(30000, CLOSED), 'test')
  assert.deepEqual(others('test', CLOSED, 'maybe'), [])
  assert.deepEqual(others('session', ALL, 'maybe').map((o) => o.id), ['test', 'opinion', 'sprint'])
})

test('in production the second opinion stays shut until Frank has approved its price and its terms', () => {
  const env = { ...PROD, SESSION_OFFERS_OPEN: 'true', OPINION_OPEN: 'true', SPRINT_OPEN: 'true' }
  assert.equal(opinionOpen(env), false)
  const yes = { by: 'Frank Riemer', on: '2027-01-01', record: 'test' }
  assert.equal(opinionOpen(env, { price: yes, terms: null }), false)
  assert.equal(opinionOpen(env, { price: yes, terms: yes }), true)
  assert.equal(opinionOpen({ ...env, OPINION_OPEN: undefined }, { price: yes, terms: yes }), false)
  assert.deepEqual(openOffers(PROD), CLOSED)
  assert.match(OFFERS.opinion.price, new RegExp(`${OPINION.priceEur}`))
})

test('times are the approved hours in Amsterdam, on both sides of the clock change', () => {
  for (const from of ['2026-12-30', '2027-03-22', '2027-10-26']) {
    const days = times(new Date(`${from}T10:00:00Z`))
    assert.equal(days.length, 6)
    for (const d of days) for (const t of d.starts) {
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', weekday: 'short', hour: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(t)).map((x) => [x.type, x.value]))
      assert.ok(['Tue', 'Wed', 'Thu'].includes(p.weekday), t)
      assert.ok(['14', '15', '16'].includes(p.hour), `${t} is ${p.hour}`)
      assert.ok(new Date(t) - new Date(`${from}T10:00:00Z`) > 2 * 86_400_000, 'room for a reply in two working days')
    }
  }
})

async function withTools(env, fn) {
  const [ct, st] = InMemoryTransport.createLinkedPair()
  const server = new McpServer({ name: 't', version: '0' })
  registerDecisionTools(server, env)
  server.registerTool('noop', { description: 'x', inputSchema: {} }, async () => ({ content: [] }))
  const client = new Client({ name: 'c', version: '0' })
  await server.connect(st)
  await client.connect(ct)
  try { return await fn(client) } finally { await client.close() }
}
const names = async (client) => (await client.listTools()).tools.map((t) => t.name).filter((n) => n !== 'noop').sort()

test('agents see nothing of a closed page and never the name or price of a closed offer', async () => {
  await withTools(PROD, async (c) => assert.deepEqual(await names(c), []))
  await withTools({ ...PROD, RESOURCE_STUDIO_OPEN: 'true' }, async (c) => assert.deepEqual(await names(c), ['frankx_decide_ai_purchase', 'frankx_score_ai_test']))
  await withTools({ ...PROD, RESOURCE_STUDIO_OPEN: 'true', SESSION_OFFERS_OPEN: 'true' }, async (c) => {
    const text = JSON.stringify((await c.listTools()).tools)
    assert.match(text, /€300/)
    assert.doesNotMatch(text, /2,900|sprint|€79|opinion/i)
    const r = await c.callTool({ name: 'frankx_decide_ai_purchase', arguments: { ...PARTS, tasks: 1200, price: 40000 } })
    assert.doesNotMatch(JSON.stringify(r), /2,900|€79/)
  })
})

test('an agent gets the same brief as a visitor, and a booking link that a person still has to send', () => withTools({}, async (c) => {
  const { check, ...rest } = PARTS
  const r = (await c.callTool({ name: 'frankx_decide_ai_purchase', arguments: { ...rest, check } })).structuredContent
  assert.equal(r.headline, brief(PARTS).headline)
  assert.deepEqual(fromHash(new URL(r.url).hash), PARTS)
  const first = (await c.callTool({ name: 'frankx_prepare_booking', arguments: { ...PARTS, offer: 'session' } })).structuredContent
  assert.equal(first.sent, false)
  const picked = first.freeTimes.slice(0, 2)
  const second = (await c.callTool({ name: 'frankx_prepare_booking', arguments: { ...PARTS, offer: 'session', at: picked } })).structuredContent
  assert.deepEqual(askFromHash(new URL(second.url).hash), { offer: 'session', at: picked })
  const bad = await c.callTool({ name: 'frankx_prepare_booking', arguments: { ...PARTS, offer: 'session', at: ['2020-01-01T00:00:00Z'] } })
  assert.equal(bad.isError, true)
  const score = (await c.callTool({ name: 'frankx_score_ai_test', arguments: { tasks: 120, minutes: 25, hourly: 45, price: 15000, check: 8, results: Array.from({ length: 20 }, (_, i) => ({ result: i < 13 ? 'usable' : i === 13 ? 'damage' : 'rewrite' })) } })).structuredContent
  assert.equal(score.verdict, 'damage')
  assert.equal(score.needOf20, 12)
}))

test('the agent tools send nothing: no request, no key, no storage', () => {
  const src = readFileSync(new URL('../../lib/mcp/decision-tools.ts', import.meta.url), 'utf8')
  assert.doesNotMatch(src, /fetch\(|resend|writeFile|\/api\/intake|API_KEY/i)
})
