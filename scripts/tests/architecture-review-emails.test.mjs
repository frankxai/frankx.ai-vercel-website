import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import test from 'node:test'
import ts from 'typescript'

import * as decisions from '../../lib/ai-architect/decisions.ts'
import * as emails from '../../lib/ai-architect/review-emails.ts'
import * as spamCheck from '../../lib/intake-spam-check.ts'

const require = createRequire(import.meta.url)
const KEY = 'test-key'
const OPEN = { model: 0, loop: 0, trust: 2, run: 2 }
const PAID_OFF = { name: 'Guide', price: '€79', checkoutUrl: null }
const PAID_ON = { ...PAID_OFF, checkoutUrl: 'https://example.com/checkout' }
const uuid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
const NEXT = {
  NextRequest: class {},
  NextResponse: { json: (body, init = {}) => ({ body, status: init.status ?? 200 }) },
}

// Runs the real route file. Only the framework, unrelated templates and the network are replaced.
function load(path, fetchStub, { reviewAllowed = true } = {}) {
  const source = readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: 'ES2022' } })
  const imports = {
    'next/server': NEXT,
    '@/lib/ai-architect/decisions': decisions,
    '@/lib/ai-architect/review-emails': emails,
    '@/lib/ai-team-guide/emails': {},
    '@/lib/intake-spam-check': spamCheck,
    '@/lib/field-guide': { FIELD_GUIDE: PAID_OFF },
    '@/lib/email-templates': {},
    '@/lib/email-templates-welcome': { welcomeEmail1: () => assert.fail('newsletter welcome must not be sent') },
    '@/lib/email-templates-ikigai': {},
    '@/lib/email-templates-inner-circle': {},
    '@/lib/email-templates-mvu': {},
    '@/lib/diagnostic/waitlist-intents': { sanitizeIntent: () => undefined },
    '@/lib/ratelimit': {
      emailRatelimit: { limit: async () => ({ success: true }) },
      reviewResultRatelimit: { limit: async () => ({ success: reviewAllowed }) },
      getClientIdentifier: () => 'c',
    },
    '@/lib/seo': { siteConfig: { url: 'https://www.frankx.ai' } },
  }
  const module = { exports: {} }
  const previous = process.env.RESEND_API_KEY
  process.env.RESEND_API_KEY = KEY
  try {
    new Function('require', 'module', 'exports', 'fetch', outputText)(
      (id) => (Object.hasOwn(imports, id) ? imports[id] : require(id)), module, module.exports, fetchStub)
  } finally {
    if (previous === undefined) delete process.env.RESEND_API_KEY
    else process.env.RESEND_API_KEY = previous
  }
  return module.exports
}

async function signup({ contactStatus = 201, failEmail = () => false, failCancel = () => false, reviewAllowed = true, body = {} } = {}) {
  const calls = []
  let n = 0
  const route = load('app/api/subscribe/route.ts', async (url, options = {}) => {
    const call = { url: String(url), method: options.method, body: options.body ? JSON.parse(options.body) : undefined }
    calls.push(call)
    const reply = (status, json) => ({ ok: status < 300, status, json: async () => json })
    if (call.url.includes('growth-capture')) return reply(200, { accepted: true })
    if (call.url.endsWith('/contacts')) return reply(contactStatus, { id: 'contact' })
    if (call.url === 'https://api.resend.com/emails') {
      n += 1
      return failEmail(n) ? reply(500, {}) : reply(200, { id: uuid(n) })
    }
    if (call.url.endsWith('/cancel')) return reply(failCancel(call.url.split('/').at(-2)) ? 500 : 200, {})
    return reply(200, {})
  }, { reviewAllowed })
  const response = await route.POST({
    url: 'https://www.frankx.ai/api/subscribe',
    headers: new Headers(),
    json: async () => ({ email: 'ada@example.invalid', listType: 'architecture-review', source: 'ai-architect-review', review: OPEN, ...body }),
  })
  return {
    response,
    calls,
    sent: calls.filter((c) => c.url === 'https://api.resend.com/emails').map((c) => c.body),
    cancelled: calls.filter((c) => c.url.endsWith('/cancel')).map((c) => c.url.split('/').at(-2)),
  }
}

const stopIds = (email) => {
  const link = email.text.match(/https:\S+stop-emails\S+/)?.[0]
  if (!link) return null
  const q = new URL(link).searchParams
  return emails.readStopIds(q.get('ids'), q.get('sig'), KEY)
}

test('a new signup gets the result now and three follow-ups on days 2, 5 and 9', async () => {
  const { response, calls, sent } = await signup()
  assert.equal(response.status, 200)
  assert.equal(response.body.followUps, true)
  assert.equal(sent.length, 4)
  const days = sent.slice(0, 3).map((e) => Math.round((Date.parse(e.scheduled_at) - Date.now()) / 86_400_000))
  assert.deepEqual(days, [9, 5, 2])
  assert.equal(sent[3].scheduled_at, undefined)
  assert.match(sent[3].text, /Trust boundary OPEN|OPEN/)
  assert.match(sent[3].subject, /fix ".+" first/)
  const capture = calls.find((c) => c.url.includes('growth-capture')).body
  assert.equal(capture.program, 'frankx-ai-architect')
  assert.equal(capture.metadata.list_type, 'architecture-review')
  assert.ok(!JSON.stringify(capture).includes('"review"'), 'answers are not stored with the lead')
  const topics = calls.find((c) => c.method === 'PATCH').body.topics
  assert.ok(topics.every((t) => t.subscription === 'opt_out'), 'no newsletter opt-in')
})

test('each email can stop exactly the emails after it', async () => {
  const { sent } = await signup()
  const [day9, day5, day2, result] = sent
  assert.deepEqual(stopIds(result), [uuid(3), uuid(2), uuid(1)])
  assert.deepEqual(stopIds(day2), [uuid(2), uuid(1)])
  assert.deepEqual(stopIds(day5), [uuid(1)])
  assert.equal(stopIds(day9), null)
  // /newsletter does nothing for an address already on file, so the last email must not send them there.
  assert.match(day9.text, /\/newsletter\/preferences$/m)
  assert.doesNotMatch(day9.text, /\/newsletter$/m)
  assert.match(result.headers['List-Unsubscribe'], /stop-emails/)
})

test('somebody already on file gets the result only, and no topic changes', async () => {
  const { response, calls, sent } = await signup({ contactStatus: 409 })
  assert.equal(response.body.followUps, false)
  assert.equal(response.body.duplicate, true)
  assert.equal(sent.length, 1)
  assert.doesNotMatch(sent[0].text, /Three more emails/)
  assert.ok(!calls.some((c) => c.method === 'PATCH'))
})

test('an address on file that already got its daily results gets no more email', async () => {
  const { response, sent } = await signup({ contactStatus: 409, reviewAllowed: false })
  assert.equal(response.status, 429)
  assert.equal(sent.length, 0)
})

test('when scheduling fails, the series is cancelled and the result still goes out', async () => {
  const { response, sent, cancelled } = await signup({ failEmail: (n) => n === 2 })
  assert.equal(response.status, 200)
  assert.equal(response.body.followUps, false)
  assert.deepEqual(cancelled, [uuid(1)])
  assert.doesNotMatch(sent.at(-1).text, /Three more emails/)
})

test('a follow-up that cannot be cancelled is disclosed and can still be stopped', async () => {
  const { response, sent, cancelled } = await signup({ failEmail: (n) => n === 3, failCancel: (id) => id === uuid(1) })
  assert.equal(response.status, 200)
  assert.equal(response.body.followUps, false)
  assert.deepEqual(cancelled, [uuid(2), uuid(1), uuid(1)], 'only the failed cancellation is tried again')
  const result = sent.at(-1)
  assert.deepEqual(stopIds(result), [uuid(1)])
  assert.match(result.text, /may still arrive/)
  assert.doesNotMatch(result.text, /only email|Three more emails/)
})

test('when the result cannot be sent, nothing stays scheduled and the page is told', async () => {
  const { response, cancelled } = await signup({ failEmail: (n) => n === 4 })
  assert.equal(response.status, 502)
  assert.equal(cancelled.length, 3)
})

test('only option positions are accepted as answers', async () => {
  const { sent } = await signup({ body: { review: { ...OPEN, model: '<b>hello</b>' } } })
  assert.doesNotMatch(sent.at(-1).text, /hello/)
  assert.match(sent.at(-1).text, /Here are the four checks/)
})

test('the Field Guide appears only once its checkout is open', () => {
  const all = (paid) => emails.reviewFollowUps(paid).map((s) => s.build(null).text).join('\n')
  assert.doesNotMatch(all(PAID_OFF), /€79|Guide/)
  assert.match(all(PAID_ON), /€79/)
  assert.match(all(PAID_ON), /example\.com\/checkout/)
})

test('the stop link asks on open, stops on submit, and rejects a changed link', async () => {
  const url = emails.buildStopUrl([uuid(1), uuid(2)], KEY)
  const hits = []
  const ok = async (u, o = {}) => { hits.push(`${o.method ?? 'GET'} ${u}`); return { ok: true, json: async () => ({}) } }
  const route = load('app/api/ai-architect/stop-emails/route.ts', ok)
  assert.equal((await route.GET({ url })).status, 200)
  assert.equal(hits.length, 0, 'opening the link must not cancel anything')
  assert.equal((await route.POST({ url })).status, 200)
  assert.deepEqual(hits, [1, 2].map((n) => `POST https://api.resend.com/emails/${uuid(n)}/cancel`))
  assert.equal((await route.POST({ url: url.replace(uuid(2), uuid(3)) })).status, 400)
  assert.equal(hits.length, 2)
})

test('an email already delivered counts as stopped; one still scheduled does not', async () => {
  const url = emails.buildStopUrl([uuid(1)], KEY)
  const withEvent = (last_event) => load('app/api/ai-architect/stop-emails/route.ts',
    async (u) => (u.endsWith('/cancel') ? { ok: false } : { ok: true, json: async () => ({ last_event }) }))
  assert.equal((await withEvent('delivered').POST({ url })).status, 200)
  assert.equal((await withEvent('scheduled').POST({ url })).status, 502)
})
