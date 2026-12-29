import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { after, before, describe, test } from 'node:test'

import { graphicSource, HERE, IMAGES, sha } from '../scripts/shared.mjs'
import { startSite } from './harness.mjs'

const config = JSON.parse(readFileSync(resolve(HERE, 'wrangler.jsonc'), 'utf8').replace(/^\s*\/\/.*$|(?<=[,{\s])\/\/ .*$/gm, ''))
const PATHS = ['/', '/commitment-check', '/where-to-run', '/advisory', '/mentorship', '/experience']

describe('private phase', () => {
  let site
  before(async () => (site = await startSite()))
  after(() => site?.stop())

  test('nobody gets in without a valid Access token, on any path', async () => {
    const day = '-1h'
    const bad = {
      none: undefined,
      garbage: 'abc.def.ghi',
      forged: await site.sign({ key: site.forgedKey }),
      expired: await site.sign({ expires: day }),
      endless: await site.sign({ expires: null }),
      'another application': await site.sign({ audience: 'someone-else' }),
      'another team': await site.sign({ iss: 'https://evil.cloudflareaccess.com' }),
    }
    for (const [name, token] of Object.entries(bad))
      for (const path of [...PATHS, '/robots.txt', '/images/resource-studio/frank-workshop-2025.webp', '/api/event']) {
        const res = await fetch(site.base + path, { headers: token ? { 'cf-access-jwt-assertion': token } : {} })
        assert.equal(res.status, 403, `${name} ${path}`)
        assert.equal(await res.text(), 'This site is private.')
      }
  })

  test('a signed-in person gets complete pages that are never indexed or framed', async () => {
    for (const path of PATHS) {
      const res = await site.get(path)
      assert.equal(res.status, 200, path)
      assert.match(res.headers.get('x-robots-tag'), /noindex/)
      assert.match(res.headers.get('content-security-policy'), /frame-ancestors 'none'/)
      assert.match(res.headers.get('cache-control'), /private/)
      const html = await res.text()
      assert.equal(html.match(/<h1/g).length, 1, path)
      assert.doesNotMatch(html, /opacity:\s*0/, `${path} must be readable before the script runs`)
      assert.doesNotMatch(html, /rel="canonical"/)
      assert.match(html, /<meta name="robots" content="noindex/)
    }
  })

  test('every internal link, script, image and font exists', async () => {
    const seen = new Set()
    for (const path of PATHS) {
      const html = await (await site.get(path)).text()
      for (const [, url] of html.matchAll(/(?:href|src|srcSet|content)="(\/[^"#]*)(?:#[^"]*)?"/g)) seen.add(url)
      for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.match(html, new RegExp(`id="${id}"`))
    }
    for (const url of seen) assert.equal((await site.get(url)).status, 200, url)
    assert.ok(seen.size > 12)
    assert.equal((await site.get('/nope')).status, 404)
  })

  test('claims, prices and trademark wording reach the page', async () => {
    const advisory = await (await site.get('/advisory')).text()
    assert.match(advisory, /€300 including VAT/)
    assert.match(await (await site.get('/mentorship')).text(), /€200 including VAT/)
    assert.doesNotMatch(advisory, /checkout|buy now/i)
    const experience = await (await site.get('/experience')).text()
    assert.match(experience, /not affiliated with, endorsed by or sponsored by Oracle/)
    assert.match(experience, /registered trademarks of Oracle and\/or its affiliates/)
  })

  test('events accept the contract and nothing else', async () => {
    const send = (body, headers = {}) => site.get('/api/event', { method: 'POST', body, headers: { origin: site.base, ...headers } })
    const good = JSON.stringify({ name: 'resource_viewed', props: { resource: 'where-to-run' } })
    assert.equal((await send(good)).status, 204)
    assert.equal((await send(good, { origin: 'https://evil.example' })).status, 403)
    assert.equal((await send('{')).status, 400)
    assert.equal((await send(JSON.stringify({ name: 'resource_viewed', props: { resource: 'my client notes' } }))).status, 400)
    assert.equal((await send(JSON.stringify({ name: 'x'.repeat(600) }))).status, 413)
    assert.equal((await site.get('/api/event')).status, 405)
    assert.equal((await site.get('/', { method: 'DELETE' })).status, 405)
  })
})

describe('other phases', () => {
  test('missing Access settings close the site, even for a well-formed token', async () => {
    const site = await startSite({ configured: false })
    try {
      assert.equal((await site.get('/')).status, 403)
    } finally {
      site.stop()
    }
  })

  test('an unknown phase closes the site: there is no public switch', async () => {
    const site = await startSite({ phase: 'public' })
    try {
      assert.equal((await site.get('/')).status, 403)
    } finally {
      site.stop()
    }
  })

  test('after retirement every address redirects once to frankx.ai', async () => {
    const site = await startSite({ phase: 'retired' })
    try {
      for (const [from, to] of [['/', '/resources'], ['/where-to-run', '/resources/where-to-run'], ['/experience', '/advisory/experience'], ['/unknown', '/resources']]) {
        const res = await fetch(site.base + from, { redirect: 'manual' })
        assert.equal(res.status, 301)
        assert.equal(res.headers.get('location'), `https://www.frankx.ai${to}`)
      }
    } finally {
      site.stop()
    }
  })
})

describe('configuration', () => {
  test('git never holds a public address or anything that can run up a bill', () => {
    assert.equal(config.workers_dev, false)
    assert.equal(config.preview_urls, false)
    assert.equal(config.routes ?? config.route, undefined)
    assert.equal(config.vars.PHASE, 'private')
    assert.deepEqual(Object.keys(config).filter((k) => /^(ai|d1|kv|r2|queues|durable|containers|triggers|workflows|browser|vectorize|hyperdrive|services)/.test(k)), [])
    assert.ok(config.limits.cpu_ms <= 50)
  })

  test('graphics match the current rules and layout', async () => {
    const { graphics } = JSON.parse(readFileSync(resolve(IMAGES, 'manifest.json'), 'utf8'))
    assert.equal(Object.keys(graphics).length, 6)
    for (const [file, entry] of Object.entries(graphics)) {
      assert.equal(sha(readFileSync(resolve(IMAGES, file))), entry.sha256, `${file} was edited by hand`)
      assert.equal(await graphicSource(entry.id), entry.source, `${file} is stale. Run: npm run graphics`)
    }
  })
})
