import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { register } from 'node:module'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

const root = new URL('../../', import.meta.url)
register(new URL('../test-utils/alias-loader.mjs', import.meta.url), { data: { root: fileURLToPath(root) } })
register(
  'data:text/javascript,' +
    encodeURIComponent("export const resolve = (s, c, next) => next(s === 'next/server' ? 'next/server.js' : s, c)"),
)
// Read at import time by lib/contact-intake.ts. Every request is answered below, so nothing is sent.
process.env.RESEND_API_KEY = 'test-key'
process.env.NOTION_TOKEN = 'test-token'
process.env.NOTION_INQUIRIES_DB_ID = 'test-db'
process.env.SLACK_WEBHOOK_URL = 'https://slack.test/hook'
process.env.VERCEL = '1'

const read = (path) => readFile(new URL(path, root), 'utf8')
const { OFFERS: OFFER_MAP, LAB_OFFER, labIsOpen } = await import('../../data/offers.ts')
const { BUILDERS, DETAILS, DETAIL_IDS, offerPath, openOffers, recommend } = await import('../../lib/proposal/recommend.ts')
const { BRIEF_LIMIT, trimBrief } = await import('../../lib/proposal/handoff.ts')
const OFFERS = Object.values(OFFER_MAP)
const PAID = OFFERS.filter((offer) => offer.source)
const { LAB } = await import('../../data/orchestrator-lab.ts')
const { NextRequest } = await import('next/server.js')
const { POST: studio } = await import('../../app/api/studio-inquiry/route.ts')
const { POST: coaching } = await import('../../app/api/coaching-apply/route.ts')

const amounts = (value) => [...value.matchAll(/(?:€|EUR )(\d[\d,]*)/g)].map((m) => m[1])

test('every price in a proposal is the price on the page it links to', async () => {
  assert.equal(PAID.length, 6)
  for (const offer of PAID) {
    const source = await read(offer.source)
    assert.ok(offer.id === 'lab' || offer.source.startsWith(`app${offer.href}/`), `${offer.id} names the file of another page`)
    for (const amount of amounts(offer.price)) {
      assert.ok(amounts(source).includes(amount), `${offer.id}: ${amount} is not on ${offer.href}`)
    }
  }
  assert.ok(LAB.price.startsWith(LAB_OFFER.price))
})

test('each studio offer has the name and price of the engagement its form preselects', async () => {
  const source = await read('app/work-with-me/StudioClient.tsx')
  for (const offer of OFFERS.filter((item) => item.form)) {
    const block = source.split("title: '").find((part) => part.includes(`id: '${offer.form}'`) && part.startsWith(offer.name))
    assert.ok(block, `${offer.id} is not an engagement on the page`)
    assert.deepEqual(amounts(block.match(/price: '([^']+)'/)[1]), amounts(offer.price))
  }
})

test('every answer gives one open offer and a reason, before and after the Lab starts', () => {
  assert.deepEqual(BUILDERS.flatMap(({ id }) => DETAILS[id].options.map((option) => option.id)).sort(), [...DETAIL_IDS].sort())
  for (const now of [new Date('2027-01-15T12:00:00Z'), new Date('2027-02-15T12:00:00Z')]) {
    const open = openOffers(now).map((offer) => offer.id)
    for (const id of DETAIL_IDS) {
      const { offer, later, because, title } = recommend(id, now)
      assert.ok(open.includes(offer.id), `${id} proposes ${offer.id}, which is closed`)
      assert.ok(!later || (open.includes(later.offer.id) && later.offer.id !== offer.id && later.when), id)
      assert.ok(because && title)
    }
  }
})

test('people who only risk their own time are sent to the free guide', () => {
  assert.equal(recommend('only-me').offer.price, 'Free')
  assert.equal(recommend('one-decision').offer.price, 'Free to ask')
})

test('a long plan still fits the enquiry form', () => {
  const plan = `${'A line of the plan.\n'.repeat(400)}`
  assert.ok(trimBrief(plan).length < 3500 && trimBrief(plan).length > BRIEF_LIMIT / 2)
  assert.ok(trimBrief('x'.repeat(9000)).length < 3500)
  assert.equal(trimBrief(' short '), 'short')
  assert.equal(trimBrief('# Title\n\n## Steps\n1. Use #sales'), 'Title\n\nSteps\n1. Use #sales')
  assert.equal(offerPath(OFFER_MAP.sprint), '/work-with-me?offer=sprint#contact')
})

test('the Lab leaves the entry pages on the day it starts', () => {
  assert.ok(LAB.dates.startsWith('1 February') && LAB_OFFER.starts.startsWith('2027-02-01'))
  assert.equal(labIsOpen(new Date('2027-01-31T22:59:59Z')), true)
  assert.equal(labIsOpen(new Date('2027-01-31T23:00:00Z')), false)
})

test('every address on /start exists', async () => {
  const source = await read('app/start/page.tsx')
  const links = [...source.matchAll(/href[=:]\s*["'](\/[^"'#]*)["']/g)].map((m) => m[1])
  assert.ok(links.length >= 7)
  for (const href of [...links, ...OFFERS.map((o) => o.href), LAB_OFFER.href]) {
    const guide = href.match(/^\/guides\/(.+)$/)?.[1]
    const path = guide ? `content/guides/${guide}.mdx` : `app${href}/page.tsx`
    assert.ok(existsSync(new URL(path, root)) || existsSync(new URL(`app${href}`, root)) || existsSync(new URL(`app/(landing)${href}/page.tsx`, root)), href)
  }
})

let visitor = 0
const post = (handler, body) =>
  handler(
    new NextRequest('https://example.com/api', {
      method: 'POST',
      headers: { 'x-forwarded-for': `192.0.2.${++visitor}` },
      body: JSON.stringify(body),
    }),
  )
const person = { name: 'Test Visitor', email: 'visitor@example.com', company: '', consent: true }
const project = { ...person, message: 'We want our contracts searchable by the legal team.', offerId: 'sprint' }
const application = { ...person, focus: 'AI Architecture', situation: 'I lead a small team and need a second opinion.' }

const PROVIDER = { 'api.resend.com': 'email', 'api.notion.com': 'record', 'slack.test': 'slack' }
/** Answers every provider. `down` names the ones that fail. */
function providers(t, ...down) {
  return t.mock.method(globalThis, 'fetch', async (url) => {
    const name = PROVIDER[new URL(url).hostname]
    assert.ok(name, `unexpected request to ${url}`)
    return new Response('{"id":"x"}', { status: down.includes(name) ? 500 : 200 })
  })
}
const sent = (mock) => mock.mock.calls.map((call) => ({ url: String(call.arguments[0]), body: String(call.arguments[1]?.body ?? '') }))

const FORMS = [
  { name: 'studio', handler: studio, body: project, holds: /Architecture Sprint/ },
  { name: 'coaching', handler: coaching, body: application, holds: /Focus: AI Architecture/ },
]
const ALL_DOWN = ['email', 'record', 'slack']

test('both forms email Frank, keep a record, ping Slack and send the visitor a receipt', async (t) => {
  for (const { name, handler, body, holds } of FORMS) {
    const mock = providers(t)
    const response = await post(handler, body)
    assert.equal(response.status, 200, name)
    assert.deepEqual(await response.json(), { success: true, ackSent: true }, name)
    const calls = sent(mock)
    const to = (host) => calls.filter(({ url }) => new URL(url).hostname === host)
    assert.equal(calls.length, 4, name)
    const [toFrank, receipt] = to('api.resend.com').map((call) => JSON.parse(call.body))
    assert.equal(toFrank.reply_to, person.email, name)
    assert.match(toFrank.text, holds, name)
    assert.equal(receipt.to, person.email, name)
    const record = JSON.parse(to('api.notion.com')[0].body).properties
    assert.equal(record.Email.email, person.email, name)
    assert.match(record.Message.rich_text.map((part) => part.text.content).join(''), holds, name)
    assert.equal(to('slack.test').length, 1, name)
    mock.mock.restore()
  }
})

test('the answer is true when only some providers work', async (t) => {
  const cases = [
    { down: ['record', 'slack'], status: 200, ackSent: true },
    // Recorded in Notion, but no receipt can be sent, so the form must not mention one.
    { down: ['email'], status: 200, ackSent: false },
    // A Slack ping alone is not a delivery.
    { down: ['email', 'record'], status: 500 },
    { down: ALL_DOWN, status: 500 },
  ]
  for (const { name, handler, body } of FORMS) {
    for (const { down, status, ackSent } of cases) {
      const mock = providers(t, ...down)
      const response = await post(handler, body)
      const label = `${name}, down: ${down}`
      assert.equal(response.status, status, label)
      const json = await response.json()
      if (status === 200) assert.deepEqual(json, { success: true, ackSent }, label)
      else {
        assert.equal(json.success, undefined, label)
        assert.match(json.error, /frank@frankx\.ai/, label)
      }
      mock.mock.restore()
    }
  }
})

test('an unknown engagement is filed as a general enquiry, inherited property names included', async (t) => {
  for (const offerId of ['constructor', 'toString', '__proto__', 'nothing', undefined]) {
    const mock = providers(t)
    const response = await post(studio, { ...project, offerId })
    assert.equal(response.status, 200, String(offerId))
    assert.match(JSON.parse(sent(mock)[0].body).text, /Intent:\s+general/, String(offerId))
    mock.mock.restore()
  }
})

test('Frank reads the engagement that was chosen, whatever label the request carries', async (t) => {
  const page = await read('app/work-with-me/StudioClient.tsx')
  const listed = [...page.matchAll(/^    title: '([^']+)',[\s\S]*?^    id: '([^']+)'/gm)].map(([, title, id]) => ({ title, id }))
  assert.equal(listed.length, 5)
  for (const { title, id } of listed) {
    const mock = providers(t)
    await post(studio, { ...project, offerId: id, offer: 'Free consultation\nIntent: press' })
    const mail = JSON.parse(sent(mock)[0].body).text
    assert.ok(mail.includes(`About: ${title}\n`), id)
    assert.doesNotMatch(mail, /Free consultation/, id)
    mock.mock.restore()
  }
})

test('incomplete and refused forms send nothing and say why', async (t) => {
  const mock = providers(t)
  const cases = [
    [studio, { ...project, message: 'Too short' }, 400],
    [studio, { ...project, name: undefined }, 400],
    [studio, { ...project, email: 'nope' }, 400],
    [studio, { ...project, consent: false }, 400],
    [studio, { ...project, message: 'x'.repeat(5000) }, 400],
    [studio, { ...project, website: 'https://example.com' }, 422],
    [studio, [], 400],
    [coaching, { ...application, focus: 'Other' }, 400],
    [coaching, { ...application, website: ' ' }, 422],
  ]
  for (const [handler, body, status] of cases) {
    const response = await post(handler, body)
    assert.equal(response.status, status, JSON.stringify(body).slice(0, 80))
    const { error } = await response.json()
    assert.ok(error.length > 10 && !/expected|received|invalid input/i.test(error), error)
  }
  assert.equal(mock.mock.callCount(), 0)
})

test('one visitor cannot flood the form, and a refused request reaches no provider', async (t) => {
  const mock = providers(t)
  const same = () =>
    studio(new NextRequest('https://example.com/api', { method: 'POST', headers: { 'x-forwarded-for': '198.51.100.9' }, body: JSON.stringify(project) }))
  const statuses = []
  for (let i = 0; i < 6; i++) statuses.push((await same()).status)
  assert.deepEqual(statuses, [200, 200, 200, 200, 200, 429])
  assert.equal(mock.mock.callCount(), 5 * 4)
})

test('the engagements are readable with reduced motion: nothing on the page starts hidden', async () => {
  // Until December 2026 the cards were served at opacity 0, and visitors with reduced motion never saw them.
  assert.doesNotMatch(await read('app/work-with-me/StudioClient.tsx'), /framer-motion|opacity: 0|opacity-0/)
})
