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
delete process.env.NOTION_TOKEN
delete process.env.SLACK_WEBHOOK_URL
process.env.VERCEL = '1'

const read = (path) => readFile(new URL(path, root), 'utf8')
const { OFFERS, LAB_OFFER, labIsOpen } = await import('../../data/offers.ts')
const { LAB } = await import('../../data/orchestrator-lab.ts')
const { NextRequest } = await import('next/server.js')
const { POST: studio } = await import('../../app/api/studio-inquiry/route.ts')
const { POST: coaching } = await import('../../app/api/coaching-apply/route.ts')

const amounts = (value) => [...value.matchAll(/(?:€|EUR )(\d[\d,]*)/g)].map((m) => m[1])

test('every price on /start is the price on the page it links to', async () => {
  for (const offer of OFFERS) {
    const source = await read(offer.source)
    assert.ok(offer.source.startsWith(`app${offer.href}/`), `${offer.id} names the file of another page`)
    for (const amount of amounts(offer.price)) {
      assert.ok(amounts(source).includes(amount), `${offer.id}: ${amount} is not on ${offer.href}`)
    }
  }
  assert.ok(LAB.price.startsWith(LAB_OFFER.price))
})

test('"from" on /start is the lowest price on the studio page', async () => {
  const list = amounts(await read('app/work-with-me/StudioClient.tsx')).map((v) => Number(v.replaceAll(',', '')))
  const from = Number(amounts(OFFERS.find((o) => o.id === 'studio').price)[0].replaceAll(',', ''))
  assert.equal(Math.min(...list), from)
})

test('the Lab leaves the entry pages on the day it starts', () => {
  assert.ok(LAB.dates.startsWith('1 February') && LAB_OFFER.starts.startsWith('2027-02-01'))
  assert.equal(labIsOpen(new Date('2027-01-31T22:59:59Z')), true)
  assert.equal(labIsOpen(new Date('2027-01-31T23:00:00Z')), false)
})

test('every address on /start exists', async () => {
  const source = await read('app/start/page.tsx')
  const links = [...source.matchAll(/href[=:]\s*["'](\/[^"'#]*)["']/g)].map((m) => m[1])
  assert.ok(links.length >= 9)
  for (const href of [...links, ...OFFERS.map((o) => o.href), LAB_OFFER.href]) {
    const guide = href.match(/^\/guides\/(.+)$/)?.[1]
    const path = guide ? `content/guides/${guide}.mdx` : `app${href}/page.tsx`
    assert.ok(existsSync(new URL(path, root)) || existsSync(new URL(`app${href}`, root)), href)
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
const project = { ...person, message: 'We want our contracts searchable by the legal team.', offerId: 'sprint', offer: 'Architecture Sprint' }
const application = { ...person, focus: 'AI Architecture', situation: 'I lead a small team and need a second opinion.' }

function mail(t, status = 200) {
  return t.mock.method(globalThis, 'fetch', async () => new Response('{"id":"x"}', { status }))
}
const sent = (mock) => mock.mock.calls.map((call) => ({ url: String(call.arguments[0]), body: String(call.arguments[1]?.body ?? '') }))

test('a studio enquiry reaches Frank with the engagement named, and the visitor gets a receipt', async (t) => {
  const mock = mail(t)
  const response = await post(studio, project)
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { success: true, ackSent: true })
  const mails = sent(mock)
  assert.equal(mails.length, 2)
  assert.match(mails[0].body, /About: Architecture Sprint/)
  assert.match(mails[1].body, /visitor@example\.com/)
})

test('a coaching application is delivered and subscribes nobody', async (t) => {
  const mock = mail(t)
  const response = await post(coaching, application)
  assert.equal(response.status, 200)
  assert.ok(sent(mock).length > 0)
  assert.ok(sent(mock).every(({ url }) => !url.includes('/audiences/')))
})

test('a failed delivery is reported as a failure', async (t) => {
  mail(t, 500)
  for (const [handler, body] of [[studio, project], [coaching, application]]) {
    const response = await post(handler, body)
    assert.equal(response.status, 500)
    assert.match((await response.json()).error, /frank@frankx\.ai/)
  }
})

test('incomplete and refused forms send nothing and say why', async (t) => {
  const mock = mail(t)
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

test('one visitor cannot flood the form', async (t) => {
  mail(t)
  const same = () =>
    studio(new NextRequest('https://example.com/api', { method: 'POST', headers: { 'x-forwarded-for': '198.51.100.9' }, body: JSON.stringify(project) }))
  const statuses = []
  for (let i = 0; i < 6; i++) statuses.push((await same()).status)
  assert.deepEqual(statuses, [200, 200, 200, 200, 200, 429])
})

test('the engagements are readable with reduced motion: nothing on the page starts hidden', async () => {
  // Until December 2026 the cards were served at opacity 0, and visitors with reduced motion never saw them.
  assert.doesNotMatch(await read('app/work-with-me/StudioClient.tsx'), /framer-motion|opacity: 0|opacity-0/)
})
