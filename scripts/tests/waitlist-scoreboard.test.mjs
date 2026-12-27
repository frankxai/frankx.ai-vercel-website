import test from 'node:test'
import assert from 'node:assert/strict'
import { tally, toMarkdown } from '../waitlist/scoreboard-core.mjs'

const now = new Date('2026-11-10T12:00:00Z')
const sig = (o) => ({ productId: 'p', consent: true, position: 1, createdAt: '2026-11-09T10:00:00Z', ...o })

test('counts real signups by source, campaign, price band and urgency; test addresses excluded', () => {
  const t = tally(
    [
      sig({ email: 'a@acme.io', source: '/community', utm: { utm_source: 'linkedin', utm_campaign: 'launch' }, priceBand: '300-999', urgency: 'now' }),
      sig({ email: 'b@acme.io', source: 'starlightintelligence.academy/apply', priceBand: 'under-25' }),
      sig({ email: 'c@acme.io', source: '/community', createdAt: '2026-10-01T00:00:00Z' }),
      sig({ email: 'friemerx+waitlist-test@gmail.com', source: '/community' }),
      sig({ email: 'x@example.com', source: '/community' }),
    ],
    { now },
  )
  assert.equal(t.total, 3)
  assert.equal(t.testSignalsExcluded, 2)
  assert.equal(t.last7Days, 2)
  assert.equal(t.paidIntent, 1)
  assert.equal(t.startNow, 1)
  assert.deepEqual(t.source, [['frankx.ai/community', 2], ['academy', 1]])
  assert.deepEqual(t.campaign[0], ['none', 2])
  assert.deepEqual(t.urgency, [['not answered', 2], ['now', 1]])
})

test('an empty list reads as zero, not as an estimate', () => {
  const t = tally([], { now })
  assert.equal(t.total, 0)
  const md = toMarkdown('starlight-academy-operator-lab', t)
  assert.match(md, /\| Total signups \| 0 \|/)
  assert.doesNotMatch(md, /estimate|projected|~/i)
})

test('the scoreboard refuses a writable token: it reads only with the read-only one', async () => {
  const { spawnSync } = await import('node:child_process')
  const run = spawnSync(process.execPath, ['scripts/waitlist/scoreboard.mjs'], {
    env: { PATH: process.env.PATH, KV_REST_API_URL: 'https://kv.invalid', KV_REST_API_TOKEN: 'rw', UPSTASH_REDIS_REST_TOKEN: 'rw' },
    encoding: 'utf8',
  })
  assert.equal(run.status, 2)
  assert.match(run.stderr, /KV_REST_API_READ_ONLY_TOKEN/)
})

test('a malformed stored signal is skipped and counted, never crashes the scoreboard', async () => {
  const { parseSignals } = await import('../waitlist/scoreboard-core.mjs')
  const { signals, skipped } = parseSignals(['{"email":"a@example.com","consent":true}', '{oops', 42])
  assert.equal(signals.length, 1)
  assert.equal(skipped, 2)
})

const PRODUCTS = [
  {
    id: 'starlight-academy-operator-lab',
    stage: 'concept',
    waitlist: { enabled: true, publicCountThreshold: 50, foundingCohort: 25 },
  },
]
const TOKEN = 'test-scoreboard-token'
const ask = (route, url, token = TOKEN) =>
  route.GET(new Request(url, { headers: token ? { Authorization: `Bearer ${token}` } : {} }))
const upstash = (body, status = 200) => async () => new Response(JSON.stringify(body), { status })

test('the scoreboard route fails closed without a token and rejects a wrong bearer', async () => {
  const { createScoreboardRoute } = await import('../../lib/demand-capture/scoreboard-route.ts')
  const url = 'https://www.frankx.ai/api/waitlist/scoreboard'
  const unset = createScoreboardRoute({ products: PRODUCTS, token: '', kvConfig: () => ({ url: 'https://kv.invalid', token: 'r' }) })
  assert.equal((await ask(unset, url, 'anything')).status, 503)

  const route = createScoreboardRoute({ products: PRODUCTS, token: TOKEN, kvConfig: () => ({ url: 'https://kv.invalid', token: 'r' }) })
  assert.equal((await ask(route, url, '')).status, 401)
  assert.equal((await ask(route, url, 'wrong')).status, 401)
})

test('the scoreboard route reads signals and returns counts only, never addresses', async () => {
  const { createScoreboardRoute } = await import('../../lib/demand-capture/scoreboard-route.ts')
  const rows = [
    'waitlist:starlight-academy-operator-lab:1',
    JSON.stringify(sig({ email: 'buyer@acme.io', source: '/community', utm: { utm_source: 'linkedin', utm_campaign: 'launch' }, priceBand: '300-999', urgency: 'now' })),
    'waitlist:starlight-academy-operator-lab:2',
    JSON.stringify(sig({ email: 'second@acme.io', source: 'starlightintelligence.academy/apply' })),
  ]
  let seen
  const fetchImpl = async (input, init) => {
    seen = { input, init }
    return new Response(JSON.stringify({ result: rows }), { status: 200 })
  }
  const route = createScoreboardRoute({
    products: PRODUCTS,
    token: TOKEN,
    kvConfig: () => ({ url: 'https://kv.invalid', token: 'read-token' }),
    fetchImpl,
  })
  // productId omitted: defaults to the first configured product
  const res = await ask(route, 'https://www.frankx.ai/api/waitlist/scoreboard')
  assert.equal(res.status, 200)
  assert.match(res.headers.get('content-type') ?? '', /^text\/markdown/)
  assert.equal(res.headers.get('cache-control'), 'no-store')
  const md = await res.text()
  assert.match(md, /^## Waitlist scoreboard: starlight-academy-operator-lab/m)
  assert.match(md, /\| Total signups \| 2 \|/)
  assert.match(md, /\| Would start now \| 1 \|/)
  assert.doesNotMatch(md, /buyer@acme\.io|second@acme\.io/)
  assert.equal(seen.input, 'https://kv.invalid')
  assert.equal(seen.init.method, 'POST')
  assert.equal(seen.init.headers.Authorization, 'Bearer read-token')
  assert.deepEqual(JSON.parse(seen.init.body), ['hgetall', 'waitlist:starlight-academy-operator-lab:signals'])
})

test('the scoreboard route answers 404 for an unknown product and 502 when the store refuses', async () => {
  const { createScoreboardRoute } = await import('../../lib/demand-capture/scoreboard-route.ts')
  const url = 'https://www.frankx.ai/api/waitlist/scoreboard?productId=starlight-academy-operator-lab'
  let fetchImpl = upstash({ result: [] })
  const route = createScoreboardRoute({ products: PRODUCTS, token: TOKEN, kvConfig: () => ({ url: 'https://kv.invalid', token: 'r' }), fetchImpl })
  const missing = await ask(route, 'https://www.frankx.ai/api/waitlist/scoreboard?productId=not-a-product')
  assert.equal(missing.status, 404)

  const refused = createScoreboardRoute({
    products: PRODUCTS,
    token: TOKEN,
    kvConfig: () => ({ url: 'https://kv.invalid', token: 'r' }),
    fetchImpl: upstash({ error: 'WRONGPASS invalid or missing auth token' }),
  })
  assert.equal((await ask(refused, url)).status, 502)

  const down = createScoreboardRoute({
    products: PRODUCTS,
    token: TOKEN,
    kvConfig: () => ({ url: 'https://kv.invalid', token: 'r' }),
    fetchImpl: async () => {
      throw new Error('network down')
    },
  })
  assert.equal((await ask(down, url)).status, 502)

  const noStore = createScoreboardRoute({
    products: PRODUCTS,
    token: TOKEN,
    kvConfig: () => ({ url: '', token: '' }),
    fetchImpl,
  })
  assert.equal((await ask(noStore, url)).status, 503)
})

test('the daily workflow calls the token-guarded route, not the database, and holds no KV secret', async () => {
  const { readFileSync } = await import('node:fs')
  const workflow = readFileSync('.github/workflows/waitlist-scoreboard.yml', 'utf8')
  assert.match(workflow, /secrets\.WAITLIST_SCOREBOARD_TOKEN/)
  assert.match(workflow, /https:\/\/www\.frankx\.ai\/api\/waitlist\/scoreboard/)
  assert.doesNotMatch(workflow, /KV_REST_API|UPSTASH_REDIS_REST/)
  assert.doesNotMatch(workflow, /scripts\/waitlist\/scoreboard\.mjs/)
})
