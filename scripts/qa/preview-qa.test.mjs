import assert from 'node:assert/strict'
import test from 'node:test'
import { judge, routeUrl, summarize } from './preview-qa-lib.mjs'

const goodProbe = { title: 'FrankX', viewportWidth: 390, scrollWidth: 390, h1Count: 1, bodyText: 'hello', offenders: [] }
const obs = (over = {}) => ({ status: 200, probe: goodProbe, consoleErrors: [], ...over })

test('a clean page passes', () => {
  assert.deepEqual(judge(obs()), [])
})

test('navigation errors short-circuit every other check', () => {
  assert.deepEqual(judge(obs({ navError: 'net::ERR_NAME_NOT_RESOLVED' })), ['navigation failed: net::ERR_NAME_NOT_RESOLVED'])
})

test('HTTP errors and a missing document response fail', () => {
  assert.match(judge(obs({ status: 404 }))[0], /HTTP 404/)
  assert.match(judge(obs({ status: null }))[0], /no document response/)
})

test('cut-off content fails even when the page shows no horizontal scroll', () => {
  const probe = { ...goodProbe, offenders: [{ tag: 'div', cls: 'liquid-glass', right: 462 }] }
  const failures = judge(obs({ probe }))
  assert.equal(failures.length, 1)
  assert.match(failures[0], /past the right edge, first <div> at 462px/)
})

test('horizontal scroll fails', () => {
  assert.match(judge(obs({ probe: { ...goodProbe, scrollWidth: 420 } }))[0], /horizontal scroll: 420px content in 390px viewport/)
})

test('Next.js error text, empty title and missing h1 fail', () => {
  const probe = { ...goodProbe, title: ' ', h1Count: 0, bodyText: 'Application error: a client-side exception has occurred' }
  const failures = judge(obs({ probe }))
  assert.equal(failures.length, 3)
})

test('console errors fail, analytics noise does not', () => {
  assert.equal(judge(obs({ consoleErrors: ['GET /favicon.ico 404', 'https://vercel.live/_next-live/feedback blocked'] })).length, 0)
  assert.match(judge(obs({ consoleErrors: ['TypeError: x is undefined'] }))[0], /1 console error/)
})

test('routeUrl keeps the share token and replaces the path', () => {
  assert.equal(routeUrl('https://p.vercel.app/?_vercel_share=abc', '/music'), 'https://p.vercel.app/music?_vercel_share=abc')
})

test('summary never prints the share token', () => {
  const md = summarize('https://p.vercel.app/?_vercel_share=secret', [{ route: '/', viewport: 'mobile 390px', failures: [] }])
  assert.ok(!md.includes('secret'))
  assert.match(md, /all 1 checks passed/)
})

test('bypass secret only goes to anchored frankx hosts over https', async () => {
  const { isAllowedTarget } = await import('./preview-qa-lib.mjs')
  for (const ok of ['https://frankx.ai', 'https://www.frankx.ai/music', 'https://frankx-ai-vercel-website-abc123-starlight-intelligence.vercel.app/?_vercel_share=x']) assert.ok(isAllowedTarget(ok), ok)
  for (const bad of [
    'http://frankx.ai',
    'https://evil.com/frankx.ai',
    'https://frankx.ai.evil.com',
    'https://a.b-starlight-intelligence.vercel.app',
    'https://x-starlight-intelligence.vercel.app.evil.com',
    'https://user:pw@frankx.ai',
    'https://frankx.ai:8443',
    'not a url',
  ]) assert.ok(!isAllowedTarget(bad), bad)
})
