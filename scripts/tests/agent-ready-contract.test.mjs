import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { register } from 'node:module'
import { dirname, join } from 'node:path'
import test, { afterEach } from 'node:test'
import { fileURLToPath } from 'node:url'

register('./support/app-module-hooks.mjs', import.meta.url)

const {
  buildLlmsTxt,
  buildManifest,
  handleJsonRpc,
  htmlToMarkdown,
  resolveAgentTarget,
} = await import('../../lib/agent-ready/index.ts')
const { isProtectedRoute, isSelfGatedPage } = await import('../../lib/agent-ready/protected.ts')
const { default: config } = await import('../../lib/agent-ready/config.ts')
const route = await import('../../app/agent-md/[[...slug]]/route.ts')

const root = join(dirname(fileURLToPath(import.meta.url)), '../..')
const originalFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = originalFetch
})

function params(slug) {
  return { params: Promise.resolve({ slug }) }
}

test('manifest tools match the real POST /api/mcp registrations', () => {
  const manifest = buildManifest(config)
  const serverSource = readFileSync(join(root, 'lib/mcp/frankx-server.ts'), 'utf8')
  const registered = [...serverSource.matchAll(/registerTool\(\s*['"]([a-z0-9_]+)['"]/g)].map((m) => m[1])

  assert.ok(registered.length >= 3)
  assert.deepEqual(
    manifest.mcp.tools.map((t) => t.name),
    registered,
  )
  for (const tool of manifest.mcp.tools) {
    assert.ok(tool.description.length > 20, `${tool.name} needs a description`)
    assert.equal(tool.inputSchema?.type, 'object', `${tool.name} needs an object schema`)
  }
})

test('public manifest and llms.txt carry no internal audit notes', () => {
  const surfaces = JSON.stringify(buildManifest(config)) + buildLlmsTxt(config)
  assert.doesNotMatch(surfaces, /G1 FAIL/i)
  assert.doesNotMatch(surfaces, /disclosure that fails/i)
})

test('agent markdown target stays on the request origin', () => {
  const ok = resolveAgentTarget('https://www.frankx.ai', ['blog', 'my-post'], '?x=1')
  assert.equal(ok?.href, 'https://www.frankx.ai/blog/my-post?x=1')

  assert.equal(resolveAgentTarget('https://www.frankx.ai', []).href, 'https://www.frankx.ai/')
  assert.equal(resolveAgentTarget('https://www.frankx.ai', ['a?b#c']).href, 'https://www.frankx.ai/a%3Fb%23c')

  for (const bad of [
    ['/evil.com'],
    ['//evil.com', 'x'],
    ['\\evil.com'],
    ['..', 'admin'],
    ['a/b'],
    ['a\\b'],
    ['a\u0000b'],
    [''],
  ]) {
    assert.equal(resolveAgentTarget('https://www.frankx.ai', bad), null, JSON.stringify(bad))
  }
})

test('protected paths include the /agent-md alias and keep exemptions', () => {
  assert.equal(isProtectedRoute('/dashboard'), true)
  assert.equal(isProtectedRoute('/agent-md/dashboard'), true)
  assert.equal(isProtectedRoute('/agent-md/admin/users'), true)
  assert.equal(isProtectedRoute('/agent-md/partnerships/proposal'), true)
  assert.equal(isProtectedRoute('/agent-md/about'), false)
  assert.equal(isProtectedRoute('/agent-md-notes'), false)
  assert.equal(isProtectedRoute('/partnerships/proposal/uva-rec-impact'), false)
  assert.equal(isProtectedRoute('/agent-md/partnerships/proposal/uva-rec-impact'), false)
  assert.equal(isProtectedRoute('/api/admin/upload'), false)
  assert.equal(isProtectedRoute('/api/admin'), true)
})

test('agent-md refuses traversal without calling fetch', async () => {
  let calls = 0
  globalThis.fetch = async () => {
    calls += 1
    return new Response('<html></html>', { status: 200 })
  }

  const res = await route.GET(
    new Request('https://www.frankx.ai/agent-md/%2Fevil.com/payload'),
    params(['/evil.com', 'payload']),
  )
  assert.equal(res.status, 400)
  assert.equal(res.headers.get('cache-control'), 'no-store')
  assert.equal(calls, 0)
})

test('agent-md never fetches or caches protected pages', async () => {
  let calls = 0
  globalThis.fetch = async () => {
    calls += 1
    return new Response('<html><title>Sign in</title></html>', { status: 200 })
  }

  const res = await route.GET(
    new Request('https://www.frankx.ai/agent-md/dashboard'),
    params(['dashboard']),
  )
  assert.equal(res.status, 404)
  assert.equal(res.headers.get('cache-control'), 'no-store')
  assert.equal(calls, 0)
})

test('agent-md fetches same-origin HTML manually and returns public markdown', async () => {
  let seen
  globalThis.fetch = async (input, init) => {
    seen = { url: String(input), init }
    return new Response(
      '<html><head><title>Field Guide</title></head><body><h1>Field Guide</h1><p>This page explains the mechanism in enough words to clear the length guard.</p></body></html>',
      { status: 200, headers: { 'content-type': 'text/html' } },
    )
  }

  const res = await route.GET(
    new Request('https://www.frankx.ai/agent-md/blog/field-guide?ref=agent', {
      headers: { accept: 'text/markdown' },
    }),
    params(['blog', 'field-guide']),
  )
  const body = await res.text()

  assert.equal(res.status, 200)
  assert.match(res.headers.get('content-type') ?? '', /text\/markdown/)
  assert.equal(res.headers.get('cache-control'), 'public, max-age=300')
  assert.equal(seen.url, 'https://www.frankx.ai/blog/field-guide?ref=agent')
  assert.equal(seen.init.redirect, 'manual')
  assert.match(seen.init.headers.accept, /text\/html/)
  assert.match(body, /Field Guide/)
  assert.match(body, /mechanism/)
})

test('agent-md passes upstream redirects through without following or caching', async () => {
  let seen
  globalThis.fetch = async (input, init) => {
    seen = { url: String(input), init }
    return new Response(null, { status: 302, headers: { location: 'https://example.com/go', 'cache-control': 'no-store' } })
  }

  const res = await route.GET(
    new Request('https://www.frankx.ai/agent-md/links'),
    params(['links']),
  )

  assert.equal(seen.init.redirect, 'manual')
  assert.equal(res.status, 302)
  assert.equal(res.headers.get('location'), 'https://example.com/go')
  assert.equal(res.headers.get('cache-control'), 'no-store')
})

test('agent-md passes non-HTML downloads through unchanged', async () => {
  globalThis.fetch = async () =>
    new Response('{"ok":true}', {
      status: 200,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'content-disposition': 'attachment; filename="fixture.json"',
      },
    })

  const res = await route.GET(
    new Request('https://www.frankx.ai/agent-md/partnerships/universities/source-check/eval-fixtures'),
    params(['partnerships', 'universities', 'source-check', 'eval-fixtures']),
  )
  assert.equal(res.status, 200)
  assert.match(res.headers.get('content-type') ?? '', /application\/json/)
  assert.match(res.headers.get('content-disposition') ?? '', /attachment/)
  assert.equal(await res.text(), '{"ok":true}')
  assert.equal(res.headers.get('cache-control'), 'no-store')
})

test('manifest describes the real inference surfaces and scopes', () => {
  const inference = buildManifest(config).inference
  assert.equal(inference.hosted, true)
  assert.match(inference.model, /BYOK/)
  assert.deepEqual(inference.scope, ['/api/byok/chat', '/api/flagship-ask'])
  assert.match(inference.note, /X-User-API-Key/)
})

test('manifest reports the recorded verification date, not build time', () => {
  const manifest = buildManifest(config)
  assert.equal(manifest.lastVerified, '2026-12-09')
  assert.match(buildLlmsTxt(config), /Last verified: 2026-12-09/)
})

test('agent-md preserves upstream failure statuses so agents can retry', async () => {
  globalThis.fetch = async () => new Response('<html>busy</html>', { status: 503 })

  const res = await route.GET(
    new Request('https://www.frankx.ai/agent-md/blog/field-guide'),
    params(['blog', 'field-guide']),
  )
  assert.equal(res.status, 503)
  assert.equal(res.headers.get('cache-control'), 'no-store')
  assert.match(await res.text(), /Upstream error/)
})

test('MCP JSON-RPC uses the configured tool catalog', () => {
  const manifest = buildManifest(config)
  const listed = handleJsonRpc(config, { jsonrpc: '2.0', id: 1, method: 'tools/list' })[0]
  assert.deepEqual(
    listed.result.tools.map((t) => t.name),
    manifest.mcp.tools.map((t) => t.name),
  )
})

test('manifest offers point at the real per-product waitlist routes', () => {
  const offers = buildManifest(config).offers
  assert.equal(
    offers.find((offer) => offer.id === 'creative-ai-toolkit')?.url,
    'https://www.frankx.ai/waitlist?intent=creative-ai-toolkit',
  )
  assert.equal(
    offers.find((offer) => offer.id === 'creation-chronicles')?.url,
    'https://www.frankx.ai/waitlist?intent=creation-chronicles',
  )
})

test('markdown links resolve against the source page, not /agent-md', () => {
  const md = htmlToMarkdown(
    '<html><body><p>Read <a href="related-guide">the guide</a> and <a href="/about">about</a>.</p></body></html>',
    { url: 'https://www.frankx.ai/blog/field-guide' },
  )
  assert.match(md, /\(https:\/\/www\.frankx\.ai\/blog\/related-guide\)/)
  assert.match(md, /\(https:\/\/www\.frankx\.ai\/about\)/)
})

test('manifest only advertises API routes that exist in this repo', () => {
  const manifest = buildManifest(config)
  assert.equal(manifest.api.llms, 'https://www.frankx.ai/llms.txt')
  assert.equal(manifest.api.sitemap, 'https://www.frankx.ai/sitemap.xml')
  assert.equal('aiPlugin' in manifest.api, false)
  assert.equal('health' in manifest.api, false)
  assert.equal(readFileSync(join(root, 'app/llms.txt/route.ts'), 'utf8').length > 0, true)
  assert.equal(readFileSync(join(root, 'app/sitemap.ts'), 'utf8').length > 0, true)
})

test('self-gated ops pages are excluded from markdown negotiation', () => {
  assert.equal(isSelfGatedPage('/ops'), true)
  assert.equal(isSelfGatedPage('/ops/sites'), true)
  assert.equal(isSelfGatedPage('/agent-md/ops/calendar'), true)
  assert.equal(isSelfGatedPage('/ops-notes'), false)
})

test('agent-md 404 keeps the discovery links for agents', async () => {
  globalThis.fetch = async () => new Response('<html>missing</html>', { status: 404 })

  const res = await route.GET(
    new Request('https://www.frankx.ai/agent-md/blog/missing'),
    params(['blog', 'missing']),
  )
  const body = await res.text()
  assert.equal(res.status, 404)
  assert.match(res.headers.get('content-type') ?? '', /text\/markdown/)
  assert.match(res.headers.get('cache-control') ?? '', /private/)
  assert.match(body, /Sitemap/)
  assert.match(body, /Agent index/)
})

test('agent markdown responses are noindex alternates', async () => {
  globalThis.fetch = async () =>
    new Response(
      '<html><head><title>Study</title></head><body><p>Protected study copy with more than forty characters of body text here.</p></body></html>',
      { status: 200, headers: { 'content-type': 'text/html' } },
    )

  const res = await route.GET(new Request('https://www.frankx.ai/agent-md/study'), params(['study']))
  assert.equal(res.status, 200)
  assert.equal(res.headers.get('x-robots-tag'), 'noindex')
})

test('markdown preserves image destinations, including linked images', () => {
  const md = htmlToMarkdown(
    '<html><body><p><img src="/images/hero.png" alt="Hero"></p><p><a href="/gallery"><img src="figures/one.webp" alt="One"></a></p></body></html>',
    { url: 'https://www.frankx.ai/blog/field-guide' },
  )
  assert.match(md, /!\[Hero\]\(https:\/\/www\.frankx\.ai\/images\/hero\.png\)/)
  assert.match(md, /\[!\[One\]\(https:\/\/www\.frankx\.ai\/blog\/figures\/one\.webp\)\]\(https:\/\/www\.frankx\.ai\/gallery\)/)
})

test('fenced code blocks survive html to markdown', () => {
  const md = htmlToMarkdown(
    '<html><body><pre><code>const a = 1;\nif (a &lt; 2) {\n  console.log("a &amp; b");\n}</code></pre></body></html>',
    { url: 'https://www.frankx.ai/blog/code' },
  )
  assert.match(md, /```\nconst a = 1;\nif \(a < 2\) \{\n  console\.log\("a & b"\);\n\}\n```/)
})
