import test from 'node:test'
import assert from 'node:assert/strict'
import { label, readStoreReply, ScoreboardStoreError, tally, toMarkdown } from '../waitlist/scoreboard-core.mjs'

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
  const badFields = [
    { email: 'a@example.com', priceBand: { toString: 1 } },
    { email: 'a@example.com', urgency: 7 },
    { email: 'a@example.com', createdAt: ['x'] },
    { email: 'a@example.com', utm: { utm_source: { nested: true } } },
    { email: 'a@example.com', utm: ['utm_source', 'x'] },
  ].map((row) => JSON.stringify(row))
  const { signals, skipped } = parseSignals([
    '{"email":"a@example.com","consent":true}',
    '{oops',
    42,
    ...badFields,
  ])
  assert.equal(signals.length, 1)
  assert.equal(skipped, 2 + badFields.length)
})

const PRODUCTS = [
  {
    id: 'starlight-academy-operator-lab',
    stage: 'concept',
    waitlist: { enabled: true, publicCountThreshold: 0, foundingCohort: 25 },
  },
]
const THRESHOLDED = [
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
  assert.match(workflow, /::stop-commands::/)
})

test('visitor-controlled source and UTM text is escaped, redacted and never starts a workflow command line', () => {
  const hostileSource = 'x\n::warning::injected\n![i](https://evil.test/p.png)'
  const t = tally(
    [
      sig({
        email: 'buyer@acme.io',
        source: hostileSource,
        utm: { utm_source: 'jane@acme.io', utm_campaign: '<img src=x onerror=1>|pipe`tick' },
        priceBand: '<b>300-999</b>',
        urgency: 'https://evil.test/click',
      }),
    ],
    { now },
  )
  const md = toMarkdown('starlight-academy-operator-lab', t, { skipped: 2 })
  assert.doesNotMatch(md, /^::/m, 'no rendered line may begin with a workflow command')
  assert.doesNotMatch(md, /jane@acme\.io/, 'email shapes never render')
  assert.doesNotMatch(md, /!\[i\]/, 'markdown image syntax never renders')
  assert.doesNotMatch(md, /<img|<b>/, 'HTML tags never render')
  assert.doesNotMatch(md, /`/)
  assert.doesNotMatch(md, /evil\.test|https?:\/\//, 'visitor URLs never render as links')
  assert.deepEqual(t.source, [['other', 1]])
  assert.deepEqual(t.campaign, [['other', 1]])
  assert.deepEqual(t.priceBand, [['other', 1]])
  assert.deepEqual(t.urgency, [['other', 1]])
  assert.match(md, /\| Skipped malformed rows \| 2 \|/)
  // Escape bars inside cells leave the table structure intact: each row has 2 columns.
  const rows = md.split('\n').filter((line) => line.startsWith('|') && !line.startsWith('| ---'))
  for (const row of rows) {
    assert.equal(row.replace(/\\\|/g, '').split('|').length, 4, `row keeps two cells: ${row}`)
  }
})

test('label() allows only plain labels and groups every other visitor value as other', async () => {
  const { cell } = await import('../waitlist/scoreboard-core.mjs')
  for (const ok of ['linkedin/launch', 'linkedin/spring_launch', 'r1_bridge', '300-999', 'not answered', '2026-11-09', 'frankx.ai/community', 'academy']) {
    assert.equal(label(ok), ok)
  }
  const hostile = [
    'https://evil.test/p',
    'www.evil.test',
    '//evil.test',
    'javascript:alert(1)',
    'evil.test:8443',
    '[click](https://evil.test)',
    '**bold**',
    '_em_',
    '~~strike~~',
    'name[at]evil.test',
    'jane＠acme.io',
    'jane%40acme.io',
    '"jane@acme.io"',
    '<b>x</b>',
    'x|y',
    '`tick`',
    'a@b.co',
    '',
  ]
  for (const value of hostile) {
    const out = label(value)
    assert.ok(out === 'other' || out === 'unknown', `expected safe grouping for ${JSON.stringify(value)}, got ${out}`)
  }
  // cell() is the second layer for text that does not go through label().
  const escaped = cell('x\n::warning::injected https://evil.test ![i](x) **b** _e_ ~s~ `t` a@b.co')
  assert.doesNotMatch(escaped, /https?:\/\//)
  assert.doesNotMatch(escaped, /\*\*|_|~~|`|!\[/)
  assert.doesNotMatch(escaped, /a@b\.co/)
})

test('readStoreReply refuses odd-length arrays and rows that are not real signups', () => {
  assert.throws(() => readStoreReply({ result: ['k1'] }), ScoreboardStoreError)
  assert.throws(() => readStoreReply({ result: ['k1', '[]', 'k2', '{}'] }), ScoreboardStoreError)
  assert.throws(() => readStoreReply({ result: ['k1', JSON.stringify({ email: 'a@acme.io', source: 7 })] }), ScoreboardStoreError)
  const ok = readStoreReply({ result: ['k1', JSON.stringify({ email: 'a@acme.io' }), 'k2', '{oops'] })
  assert.equal(ok.signals.length, 1)
  assert.equal(ok.skipped, 1)
})

test('the local CLI exits non-zero on a store outage instead of reporting zero signups', async () => {
  const { spawn } = await import('node:child_process')
  const { createServer } = await import('node:http')
  const bodies = ['{}', 'not json', JSON.stringify({ result: 7 }), JSON.stringify({ result: ['k1'] }), JSON.stringify({ error: 'WRONGPASS' })]
  let current = '{}'
  const server = createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(current)
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  try {
    const { port } = server.address()
    for (const expected of bodies) {
      current = expected
      const run = await new Promise((resolve) => {
        const child = spawn(process.execPath, ['scripts/waitlist/scoreboard.mjs'], {
          env: { ...process.env, KV_REST_API_URL: `http://127.0.0.1:${port}`, KV_REST_API_READ_ONLY_TOKEN: 'ro-token' },
        })
        let stdout = ''
        let stderr = ''
        child.stdout.on('data', (d) => (stdout += d))
        child.stderr.on('data', (d) => (stderr += d))
        child.on('close', (status) => resolve({ status, stdout, stderr }))
      })
      assert.equal(run.status, 1, `outage ${expected} must exit non-zero`)
      assert.doesNotMatch(run.stdout, /Total signups/, 'no zero count may be printed')
      assert.match(run.stderr, /No numbers reported/)
      assert.doesNotMatch(run.stderr, /ro-token/, 'the read token is never echoed')
    }
  } finally {
    server.close()
  }
})

test('below the publicCountThreshold the route withholds counts and bands, like /api/waitlist', async () => {
  const { createScoreboardRoute } = await import('../../lib/demand-capture/scoreboard-route.ts')
  const url = 'https://www.frankx.ai/api/waitlist/scoreboard?productId=starlight-academy-operator-lab'
  const build = (count) => {
    const rows = []
    for (let i = 0; i < count; i++) {
      rows.push(`waitlist:starlight-academy-operator-lab:${i}`)
      rows.push(JSON.stringify(sig({ email: `buyer${i}@acme.io`, source: '/community', priceBand: '300-999', urgency: 'now' })))
    }
    return createScoreboardRoute({
      products: THRESHOLDED,
      token: TOKEN,
      kvConfig: () => ({ url: 'https://kv.invalid', token: 'read-token' }),
      fetchImpl: upstash({ result: rows }),
    })
  }
  const below = await ask(build(3), url)
  assert.equal(below.status, 200)
  const belowMd = await below.text()
  assert.match(belowMd, /withheld until this product reaches its public count threshold of 50/)
  assert.doesNotMatch(belowMd, /Total signups|buyer\d+@acme\.io|300-999|Source|Urgency/)
  assert.equal(below.headers.get('cache-control'), 'no-store')

  const at = await ask(build(50), url)
  assert.equal(at.status, 200)
  const atMd = await at.text()
  assert.match(atMd, /\| Total signups \| 50 \|/)

  // A missing or invalid threshold withholds, matching publicState().
  for (const bad of [undefined, null, Number.NaN, 'fifty', -1]) {
    const rows = [
      'waitlist:starlight-academy-operator-lab:0',
      JSON.stringify(sig({ email: 'buyer@acme.io', source: '/community', priceBand: '300-999', urgency: 'now' })),
    ]
    const route = createScoreboardRoute({
      products: [
        {
          id: 'starlight-academy-operator-lab',
          stage: 'concept',
          waitlist: { enabled: true, publicCountThreshold: bad, foundingCohort: 25 },
        },
      ],
      token: TOKEN,
      kvConfig: () => ({ url: 'https://kv.invalid', token: 'read-token' }),
      fetchImpl: upstash({ result: rows }),
    })
    const res = await ask(route, url)
    assert.equal(res.status, 200)
    const md = await res.text()
    assert.match(md, /Detailed counts are withheld/, `threshold ${String(bad)} must withhold`)
    assert.doesNotMatch(md, /Total signups|300-999/)
  }
})

test('a fetch error message that echoes the store token is not logged', async () => {
  const { createScoreboardRoute } = await import('../../lib/demand-capture/scoreboard-route.ts')
  const url = 'https://www.frankx.ai/api/waitlist/scoreboard'
  const route = createScoreboardRoute({
    products: PRODUCTS,
    token: TOKEN,
    kvConfig: () => ({ url: 'https://kv.invalid', token: 'super-secret-kv-token' }),
    fetchImpl: async () => {
      throw new Error('invalid header: Bearer super-secret-kv-token')
    },
  })
  const errors = []
  const original = console.error
  console.error = (...args) => errors.push(args.join(' '))
  try {
    const res = await ask(route, url)
    assert.equal(res.status, 502)
  } finally {
    console.error = original
  }
  assert.ok(errors.some((line) => line.includes('Error')))
  for (const line of errors) assert.doesNotMatch(line, /super-secret-kv-token/)
})

test('the scoreboard route treats a malformed, missing-result or non-2xx store reply as 502, never zero', async () => {
  const { createScoreboardRoute } = await import('../../lib/demand-capture/scoreboard-route.ts')
  const url = 'https://www.frankx.ai/api/waitlist/scoreboard?productId=starlight-academy-operator-lab'
  const build = (fetchImpl) =>
    createScoreboardRoute({ products: PRODUCTS, token: TOKEN, kvConfig: () => ({ url: 'https://kv.invalid', token: 'read-token' }), fetchImpl })

  const cases = [
    ['non-JSON 200', async () => new Response('<html>oops</html>', { status: 200 })],
    ['empty object', upstash({})],
    ['scalar result', upstash({ result: 42 })],
    ['string result', upstash({ result: 'nope' })],
    ['odd-length array result', upstash({ result: ['k1'] })],
    ['non-2xx with a valid body', upstash({ result: [] }, 500)],
    ['error envelope on 200', upstash({ error: 'WRONGPASS' }, 200)],
    ['all rows malformed', upstash({ result: ['k1', '{oops', 'k2', 7] })],
    ['empty arrays and objects are not signups', upstash({ result: ['k1', '[]', 'k2', '{}', 'k3', '{"email":"","source":"/x"}'] })],
    ['non-string source is not a signup', upstash({ result: ['k1', JSON.stringify({ email: 'a@acme.io', source: { href: '/x' } })] })],
  ]
  const errors = []
  const original = console.error
  console.error = (...args) => errors.push(args.join(' '))
  try {
    for (const [label, fetchImpl] of cases) {
      const res = await ask(build(fetchImpl), url)
      assert.equal(res.status, 502, label)
      const text = await res.text()
      assert.doesNotMatch(text, new RegExp(`${TOKEN}|read-token`), `${label}: body must not leak a token`)
      assert.equal(res.headers.get('cache-control'), 'no-store', label)
    }
  } finally {
    console.error = original
  }
  assert.ok(errors.length >= cases.length)
  for (const line of errors) assert.doesNotMatch(line, new RegExp(`${TOKEN}|read-token`), 'logs must not leak a token')

  const emptyHash = await ask(build(upstash({ result: null })), url)
  assert.equal(emptyHash.status, 200)
  assert.match(await emptyHash.text(), /\| Total signups \| 0 \|/)

  const partial = await ask(build(upstash({ result: ['k1', '{oops', 'k2', JSON.stringify(sig({ email: 'a@acme.io', source: '/community' }))] })), url)
  assert.equal(partial.status, 200)
  const partialMd = await partial.text()
  assert.match(partialMd, /\| Total signups \| 1 \|/)
  assert.match(partialMd, /\| Skipped malformed rows \| 1 \|/)
})

test('the scoreboard route rejects non-bearer auth, honours the env token, prefers a read-only KV token, and bounds the store call', async () => {
  const { createScoreboardRoute } = await import('../../lib/demand-capture/scoreboard-route.ts')
  const url = 'https://www.frankx.ai/api/waitlist/scoreboard'
  const route = createScoreboardRoute({ products: PRODUCTS, token: TOKEN, kvConfig: () => ({ url: 'https://kv.invalid', token: 'read-token' }), fetchImpl: upstash({ result: [] }) })
  for (const header of [`Basic ${TOKEN}`, 'Bearer', `Bearer ${TOKEN} extra`, TOKEN]) {
    const res = await route.GET(new Request(url, { headers: { Authorization: header } }))
    assert.equal(res.status, 401, header)
  }

  const saved = { ...process.env }
  try {
    process.env.WAITLIST_SCOREBOARD_TOKEN = TOKEN
    process.env.KV_REST_API_URL = 'https://kv.invalid'
    process.env.KV_REST_API_TOKEN = 'rw-token'
    process.env.UPSTASH_REDIS_REST_URL = 'https://kv.invalid'
    process.env.UPSTASH_REDIS_REST_TOKEN = 'rw-token'
    delete process.env.KV_REST_API_READ_ONLY_TOKEN
    delete process.env.UPSTASH_REDIS_REST_READ_ONLY_TOKEN
    let seen
    const envRoute = createScoreboardRoute({
      products: PRODUCTS,
      fetchImpl: async (input, init) => {
        seen = init
        return new Response(JSON.stringify({ result: [] }), { status: 200 })
      },
    })
    assert.equal((await ask(envRoute, url)).status, 200)
    assert.equal(seen.headers.Authorization, 'Bearer rw-token')
    assert.ok(seen.signal instanceof AbortSignal, 'store call carries an abort signal')

    process.env.UPSTASH_REDIS_REST_READ_ONLY_TOKEN = 'ro-token'
    assert.equal((await ask(envRoute, url)).status, 200)
    assert.equal(seen.headers.Authorization, 'Bearer ro-token', 'read-only token preferred when present')

    delete process.env.WAITLIST_SCOREBOARD_TOKEN
    assert.equal((await ask(envRoute, url)).status, 503, 'default env token path fails closed when unset')
  } finally {
    for (const key of Object.keys(process.env)) if (!(key in saved)) delete process.env[key]
    Object.assign(process.env, saved)
  }
})
