import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import test from 'node:test'
import ts from 'typescript'

import * as reviewEmails from '../../lib/ai-architect/review-emails.ts'
import * as emails from '../../lib/ai-team-guide/emails.ts'
import { AI_TEAM_GUIDE, RESULTS } from '../../lib/ai-team-guide/guide.ts'

const require = createRequire(import.meta.url)
const repoFile = (path) => new URL(`../../${path}`, import.meta.url)
const KEY = 'test-key'
const NEWSLETTER = 'b613f6ff-9c56-4b4c-86df-9217843c5d78'
const uuid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`

// Runs the real subscribe route. Only the framework, unrelated templates and the network are replaced.
async function ask({ contactStatus = 201, allowed = true, body = {} } = {}) {
  const calls = []
  const limitKeys = []
  let n = 0
  const fetchStub = async (url, options = {}) => {
    const call = { url: String(url), method: options.method, body: options.body ? JSON.parse(options.body) : undefined }
    calls.push(call)
    const reply = (status, json) => ({ ok: status < 300, status, json: async () => json })
    if (call.url.includes('growth-capture')) return reply(200, { accepted: true })
    if (call.url.endsWith('/contacts')) return reply(contactStatus, { id: 'contact' })
    if (call.url === 'https://api.resend.com/emails') return reply(200, { id: uuid((n += 1)) })
    return reply(200, {})
  }
  const imports = {
    'next/server': {
      NextRequest: class {},
      NextResponse: { json: (json, init = {}) => ({ body: json, status: init.status ?? 200 }) },
    },
    '@/lib/ai-architect/decisions': { readAnswers: () => assert.fail('the guide has no review answers') },
    '@/lib/ai-architect/review-emails': reviewEmails,
    '@/lib/ai-team-guide/emails': emails,
    '@/lib/intake-spam-check': {},
    '@/lib/field-guide': {},
    '@/lib/email-templates': {},
    '@/lib/email-templates-welcome': { welcomeEmail1: () => assert.fail('newsletter welcome must not be sent') },
    '@/lib/email-templates-ikigai': {},
    '@/lib/email-templates-inner-circle': {},
    '@/lib/email-templates-mvu': {},
    '@/lib/diagnostic/waitlist-intents': { sanitizeIntent: () => undefined },
    '@/lib/ratelimit': {
      emailRatelimit: { limit: async () => ({ success: true }) },
      reviewResultRatelimit: { limit: async (key) => (limitKeys.push(key), { success: allowed }) },
      getClientIdentifier: () => 'c',
    },
    '@/lib/seo': { siteConfig: { url: 'https://www.frankx.ai' } },
  }
  const { outputText } = ts.transpileModule(readFileSync(repoFile('app/api/subscribe/route.ts'), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: 'ES2022' },
  })
  const loaded = { exports: {} }
  const previous = process.env.RESEND_API_KEY
  process.env.RESEND_API_KEY = KEY
  try {
    new Function('require', 'module', 'exports', 'fetch', outputText)(
      (id) => (Object.hasOwn(imports, id) ? imports[id] : require(id)), loaded, loaded.exports, fetchStub)
  } finally {
    if (previous === undefined) delete process.env.RESEND_API_KEY
    else process.env.RESEND_API_KEY = previous
  }
  const response = await loaded.exports.POST({
    url: 'https://www.frankx.ai/api/subscribe',
    headers: new Headers(),
    json: async () => ({ email: 'ada@example.invalid', listType: 'ai-team-guide', source: 'ai-team-guide', ...body }),
  })
  return {
    response,
    calls,
    limitKeys,
    sent: calls.filter((c) => c.url === 'https://api.resend.com/emails').map((c) => c.body),
    topics: calls.find((c) => c.method === 'PATCH')?.body.topics,
  }
}

const optedIn = (topics) => topics.filter((t) => t.subscription === 'opt_in').map((t) => t.id)

test('a new reader gets the guide now and two follow-ups, and no newsletter', async () => {
  const { response, sent, topics, calls } = await ask()
  assert.equal(response.status, 200)
  assert.equal(response.body.followUps, true)
  const [day5, day2, now] = sent
  assert.equal(sent.length, 3)
  assert.deepEqual(
    [day5, day2].map((e) => Math.round((Date.parse(e.scheduled_at) - Date.now()) / 86_400_000)), [5, 2])
  assert.equal(now.scheduled_at, undefined)
  assert.match(now.text, /build-your-first-ai-team\.pdf/)
  assert.match(now.text, /Stop the remaining emails: https/)
  assert.match(day2.headers['List-Unsubscribe'], /stop-emails/)
  assert.match(day5.text, /No more emails follow/)
  assert.deepEqual(optedIn(topics), [])
  const capture = calls.find((c) => c.url.includes('growth-capture')).body
  assert.equal(capture.program, 'frankx-ai-architect')
  assert.equal(capture.metadata.list_type, 'ai-team-guide')
})

test('only a ticked box adds the newsletter', async () => {
  assert.deepEqual(optedIn((await ask({ body: { newsletter: true } })).topics), [NEWSLETTER])
  for (const newsletter of [false, 'true', 1]) {
    assert.deepEqual(optedIn((await ask({ body: { newsletter } })).topics), [])
  }
  const other = await ask({ body: { newsletter: true, listType: 'premium-packs' } }).catch(() => null)
  assert.ok(other, 'other lists ignore the field')
})

test('somebody already on file gets the guide only, and their choices stay as they are', async () => {
  const { response, sent, topics, limitKeys } = await ask({ contactStatus: 409, body: { newsletter: true } })
  assert.equal(response.body.duplicate, true)
  assert.equal(response.body.followUps, false)
  assert.equal(sent.length, 1)
  assert.doesNotMatch(sent[0].text, /Two more emails/)
  assert.equal(topics, undefined)
  assert.match(limitKeys[0], /^ai-team-guide:[0-9a-f]{64}$/)
  const limited = await ask({ contactStatus: 409, allowed: false })
  assert.equal(limited.response.status, 429)
  assert.match(limited.response.body.error, /guide/)
  assert.equal(limited.sent.length, 0)
})

test('the numbers on the page and in the emails match the published data', () => {
  const data = JSON.parse(readFileSync(repoFile(`public${AI_TEAM_GUIDE.data}`), 'utf8'))
  const median = (values) => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)]
  const mean = (values) => values.reduce((a, b) => a + b, 0) / values.length
  const setups = [...new Set(data.letter.runs.map((r) => r.setup))]
  assert.equal(setups.length, RESULTS.length)
  RESULTS.forEach((row, i) => {
    const runs = data.letter.runs.filter((r) => r.setup === setups[i])
    assert.equal(runs.length, 5)
    assert.equal(runs.filter((r) => r.clean).length, row.clean, setups[i])
    assert.ok(Math.abs(median(runs.map((r) => r.seconds)) - row.seconds) < 1, setups[i])
    const digits = row.cost.split('.')[1].length
    assert.equal(mean(runs.map((r) => r.cost_usd)).toFixed(digits), row.cost.slice(1), setups[i])
  })
  const claims = Object.groupBy(data.claims.runs, (r) => r.setup)
  assert.ok(data.claims.runs.every((r) => r.found === 30 && r.false_alarms.length === 0))
  const [one, six] = Object.values(claims).map((runs) => ({
    seconds: median(runs.map((r) => r.seconds)), cost: mean(runs.map((r) => r.cost_usd)) }))
  assert.equal(Math.round(one.seconds), 18)
  assert.equal(Math.round(six.seconds), 7)
  assert.equal(one.cost.toFixed(2), '0.03')
  assert.equal(six.cost.toFixed(2), '0.05')
  assert.equal(Math.round((six.cost / one.cost - 1) * 10), 7)
})

test('the PDF that every email links to is in the repository', () => {
  assert.ok(existsSync(repoFile(`public${AI_TEAM_GUIDE.file}`)), `add public${AI_TEAM_GUIDE.file} before release`)
})
