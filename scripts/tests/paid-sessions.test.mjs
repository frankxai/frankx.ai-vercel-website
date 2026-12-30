import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import test from 'node:test'
import ts from 'typescript'

import { SESSION_APPROVALS, SESSION_OFFERS, formatSessionPrice, sessionOffersOpen } from '../../lib/sessions/offers.ts'
import { SPRINT, SPRINT_APPROVALS, sprintOpen } from '../../lib/sessions/sprint.ts'
import { SAMPLE_PACKS } from '../../lib/sessions/sample-packs.ts'
import { composeSessionRequest } from '../../lib/sessions/request.ts'

const root = path.resolve(import.meta.dirname, '../..')
const nodeRequire = createRequire(import.meta.url)

/** Runs the real route and its real library code. Only the network is replaced. */
function loadRoute({ env, fetchStub }) {
  const cache = new Map()
  const fakeProcess = { env, cwd: () => '/nonexistent', version: process.version }
  const load = (file) => {
    if (cache.has(file)) return cache.get(file).exports
    const module = { exports: {} }
    cache.set(file, module)
    const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    })
    const localRequire = (id) => {
      if (id === 'server-only') return {}
      if (!id.startsWith('.') && !id.startsWith('@/')) return nodeRequire(id)
      const base = id.startsWith('@/') ? path.join(root, id.slice(2)) : path.resolve(path.dirname(file), id)
      const found = [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`].find((f) => /\.tsx?$/.test(f) && existsSync(f))
      return load(found)
    }
    new Function('require', 'module', 'exports', 'fetch', 'process', outputText)(
      localRequire, module, module.exports, fetchStub, fakeProcess,
    )
    return module.exports
  }
  return load(path.join(root, 'app/api/intake/route.ts'))
}

const { NextRequest } = nodeRequire('next/server')
const body = (over = {}) => ({
  intent: 'mentorship',
  name: 'Test Person',
  email: 'person@example.com',
  message: composeSessionRequest({ about: 'Cloud architect.', question: 'What do I close first?', times: 'Wednesday', zone: 'Europe/Amsterdam' }),
  source: '/mentorship',
  consent: true,
  ...over,
})

async function submit(payload, env = {}, { resendOk = true } = {}) {
  const mails = []
  const { POST } = loadRoute({
    env: { NODE_ENV: 'test', RESEND_API_KEY: 'test-key', ...env },
    fetchStub: async (url, init) => {
      const data = JSON.parse(init?.body ?? '{}')
      if (String(url).includes('resend.com/emails')) mails.push(data)
      return new Response(JSON.stringify({ id: 'x' }), { status: resendOk ? 200 : 500 })
    },
  })
  const response = await POST(
    new NextRequest('https://www.frankx.ai/api/intake', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': `10.0.0.${Math.floor(Math.random() * 250)}` },
      body: JSON.stringify(payload),
    }),
  )
  return { status: response.status, json: await response.json(), mails }
}

test('both sessions are 45 minutes at the prepared prices', () => {
  assert.deepEqual(
    Object.values(SESSION_OFFERS).map((o) => [o.path, o.minutes, o.priceEur]),
    [['/mentorship', 45, 200], ['/advisory', 45, 300]],
  )
})

test('production needs every dated approval in the code and the setting, never one alone', () => {
  assert.equal(sessionOffersOpen({ VERCEL_ENV: 'production', NODE_ENV: 'production' }), false)
  assert.equal(sessionOffersOpen({ NODE_ENV: 'production' }), false)
  assert.equal(sessionOffersOpen({ VERCEL_ENV: 'production', SESSION_OFFERS_OPEN: '1' }), false)
  assert.equal(sessionOffersOpen({ VERCEL_ENV: 'preview', NODE_ENV: 'production' }), true)
  const on = { VERCEL_ENV: 'production', SESSION_OFFERS_OPEN: 'true' }
  const yes = { by: 'Frank Riemer', on: '2027-01-08', record: 'example' }
  const all = { prices: yes, promises: yes, photo: yes }
  for (const key of Object.keys(all)) {
    assert.equal(sessionOffersOpen(on, { ...all, [key]: null }), false, `${key} is missing`)
    assert.equal(sessionOffersOpen(on, { ...all, [key]: { ...yes, record: '' } }), false, `${key} has no record`)
  }
  assert.equal(sessionOffersOpen({ VERCEL_ENV: 'production' }, all), false)
  assert.equal(sessionOffersOpen(on, all), true)
})

test('the approved prices are the prices on the page', () => {
  const { record } = SESSION_APPROVALS.prices
  for (const offer of Object.values(SESSION_OFFERS)) assert.ok(record.includes(`€${offer.priceEur}`), offer.name)
})

test('Frank has approved the prices, the promises and the photo, each in his own words', () => {
  for (const [key, a] of Object.entries(SESSION_APPROVALS)) assert.match(a.record, /"[^"]+"/, key)
  assert.match(SESSION_APPROVALS.promises.record, /confirm the promises/)
  assert.match(SESSION_APPROVALS.photo.record, /photo/)
})

test('the sprint stays closed in production until its terms are approved, whatever the settings say', () => {
  assert.ok(SPRINT_APPROVALS.offer.record.includes(`€${SPRINT.priceEur.toLocaleString('en-GB')}`))
  assert.equal(SPRINT_APPROVALS.terms, null)
  const on = { VERCEL_ENV: 'production', SPRINT_OPEN: 'true', SESSION_OFFERS_OPEN: 'true' }
  assert.equal(sprintOpen(on), false)
  const yes = { by: 'Frank Riemer', on: '2027-01-08', record: 'example' }
  assert.equal(sprintOpen(on, { offer: yes, terms: yes }), true)
  assert.equal(sprintOpen({ VERCEL_ENV: 'production' }, { offer: yes, terms: yes }), false)
  assert.equal(sprintOpen({ VERCEL_ENV: 'preview' }), true)
})

test('what the visitor asked for reaches Frank, and a closed sprint is never mentioned', async () => {
  const message = composeSessionRequest({ question: 'Build or buy?', wants: 'Decision sprint, €2,900' })
  const { mails } = await submit(body({ intent: 'strategy', message }))
  const to = (who) => mails.find((m) => [m.to].flat().includes(who))
  assert.match(JSON.stringify(to('frank@frankx.ai')), /Decision sprint, €2,900/)
  assert.match(to('person@example.com').text, /decision sprint, he first sends you the scope and the price/)
  const career = await submit(body())
  assert.doesNotMatch(career.mails.map((m) => m.text).join(' '), /decision sprint/i)
})

test('a request reaches Frank and gets an acknowledgement with price, reply time and the question', async () => {
  for (const offer of Object.values(SESSION_OFFERS)) {
    const { status, json, mails } = await submit(body({ intent: offer.key }))
    assert.equal(status, 200)
    assert.equal(json.ackSent, true)
    const ack = mails.find((m) => [m.to].flat().includes('person@example.com'))
    assert.ok(ack, 'acknowledgement sent to the requester')
    for (const part of [ack.text, ack.html]) {
      assert.ok(part.includes(formatSessionPrice(offer)))
      assert.match(part, /within 2 working days/)
      assert.match(part, /What do I close first\?/)
      assert.match(part, /Nothing is booked yet and you have not been charged/)
      assert.doesNotMatch(part, /https?:\/\/|calendar\.app|calendly|stripe|polar/i, 'no payment or booking link')
    }
    assert.ok(mails.some((m) => [m.to].flat().includes('frank@frankx.ai')), 'Frank is notified')
  }
})

test('production refuses a session request while closed and sends no mail', async () => {
  const { status, json, mails } = await submit(body(), { VERCEL_ENV: 'production' })
  assert.equal(status, 403)
  assert.match(json.error, /not open yet/)
  assert.equal(mails.length, 0)
})

test('closing sessions leaves ordinary contact messages alone', async () => {
  const { status, mails } = await submit(body({ intent: 'general', message: 'Hello' }), { VERCEL_ENV: 'production' })
  assert.equal(status, 200)
  assert.ok(mails.length >= 2)
  assert.ok(mails.every((m) => !/€200|€300/.test(m.text ?? '')))
})

test('a failed confirmation is reported as failed', async () => {
  const { json } = await submit(body(), {}, { resendOk: false })
  assert.notEqual(json.ackSent, true)
})

test('text from the requester is escaped in the acknowledgement', async () => {
  const { mails } = await submit(body({ message: '<img src=x onerror=alert(1)>' }))
  assert.ok(mails.every((m) => !m.html?.includes('<img src=x')))
})

test('the longest possible request fits the intake limit', () => {
  const longest = composeSessionRequest({
    question: 'b'.repeat(1900), wants: 'w'.repeat(60), zone: 'd'.repeat(60), context: 'e'.repeat(1400),
  })
  assert.ok(longest.length <= 4000, `${longest.length} characters`)
})

test('the contact form does not list the paid sessions', () => {
  const form = readFileSync(path.join(root, 'components/contact/ContactForm.tsx'), 'utf8')
  assert.doesNotMatch(form, /(?<!CONTACT_)\bINTENTS\b/)
})

test('sample packs keep to the promised contents', () => {
  assert.equal(SAMPLE_PACKS.length, 4)
  for (const pack of SAMPLE_PACKS) {
    assert.ok(pack.resources.length >= 3 && pack.resources.length <= 5)
    assert.ok(pack.table.length >= 3)
    assert.ok(pack.exercise.body && pack.leaveOut)
  }
})

test('the founder example adds up, using the figures printed in the pack', () => {
  const pack = SAMPLE_PACKS.find((p) => p.id === 'founder-quote-assistant')
  const sum = pack.points[0].body
  const number = (text, pattern) => Number(text.match(pattern)[1].replace(',', ''))
  const requests = number(pack.situation, /(\d+) quote requests/)
  const each = number(pack.situation, /(\d+) minutes/)
  const rate = number(pack.situation, /€(\d+) an hour/)
  const build = number(pack.situation, /€([\d,]+)\./)
  const check = number(sum, /at (\d+) minutes each/)
  const saved = (requests * 0.6 * each) / 60
  const checking = (requests * check) / 60
  assert.equal(number(sum, /is (\d+) hours a month/), (requests * each) / 60)
  assert.equal(number(sum, /saves (\d+) hours/), saved)
  assert.match(sum, new RegExp(`checks all ${requests} at`), 'every draft is checked, the bad ones too')
  assert.equal(number(sum, /takes (\d+) hours back/), checking)
  assert.equal(number(sum, /keep (\d+) hours/), saved - checking)
  const monthly = (saved - checking) * rate
  assert.equal(number(sum, /or €(\d+) a month/), monthly)
  assert.equal(number(sum, /is (\d+) months/), Math.round(build / monthly))
  assert.match(pack.answer, /two years/)
})

test('the weakest assumption in the founder example is worked out correctly', () => {
  const pack = SAMPLE_PACKS.find((p) => p.id === 'founder-quote-assistant')
  assert.match(pack.points[1].body, /four in ten, with 12 minutes of checking, you spend more time than you save/)
  assert.ok(0.4 * 25 < 12)
  assert.equal(20 * 0.6, 12)
  assert.match(pack.leaveOut, /Fewer than 12 usable drafts out of 20/)
})

test('the CTO example adds up', () => {
  const pack = SAMPLE_PACKS.find((p) => p.id === 'cto-support-agent')
  const solved = 1800 * 0.4
  const monthly = Math.round(solved * 0.9)
  const build = 2 * 8 * 5 * 700
  assert.match(pack.points[0].body, new RegExp(`${solved} tickets at €0.90, or €${monthly} a month`))
  assert.ok(pack.points[0].body.includes(`€${build.toLocaleString('en-GB')}`))
  assert.ok(pack.points[0].body.includes(`${Math.round(build / monthly)} months`))
  assert.ok(build / (monthly * 10) < 9)
})

test('closed session pages are not advertised by the generated route index', async () => {
  const { enumerateRoutes } = await import('../../lib/route-enumeration.mjs')
  const routes = await enumerateRoutes()
  for (const { path: href } of Object.values(SESSION_OFFERS)) {
    assert.ok(!routes.some((r) => r.href === href), `${href} must stay out of the sitemap and search`)
  }
})

test('each session page answers 404 while closed', () => {
  for (const { path: href } of Object.values(SESSION_OFFERS)) {
    const source = readFileSync(path.join(root, `app${href}/page.tsx`), 'utf8')
    assert.match(source, /if \(!sessionOffersOpen\(\)\) notFound\(\)\n  return/)
  }
  const sitemap = readFileSync(path.join(root, 'app/sitemap.ts'), 'utf8')
  assert.match(sitemap, /\.\.\.\(sessionOffersOpen\(\)\n\s+\? Object\.values\(SESSION_OFFERS\)/)
})
