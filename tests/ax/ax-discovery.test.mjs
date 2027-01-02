import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { register } from 'node:module'
import test from 'node:test'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'

register('../../scripts/tests/support/app-module-hooks.mjs', import.meta.url)
const card = await import('../../app/.well-known/mcp/server-card.json/route.ts')
const { frankxServerCard, MCP_ENDPOINT, serverCardContentType } = await import('../../lib/mcp-server-card.ts')
const { CONNECT_SNIPPETS, PROTOCOL_ROWS, SERVER_LABEL, TOOL_DIRECTORY } = await import('../../lib/mcp/connect-directory.ts')
const { SUPPORTED_PROTOCOL_VERSIONS } = await import('../../lib/mcp/protocol-versions.ts')
const { createFrankxMcpServer } = await import('../../lib/mcp/frankx-server.ts')
const llms = await import('../../app/llms.txt/route.ts')

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')
const CARD_URL = 'https://www.frankx.ai/.well-known/mcp/server-card.json'

test('/.well-known/mcp/server-card.json serves the same card as the endpoint path', async () => {
  const response = card.GET(new Request(CARD_URL))
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('content-type'), serverCardContentType)
  assert.equal(response.headers.get('cache-control'), 'public, max-age=3600')
  assert.equal(response.headers.get('access-control-allow-origin'), '*')
  const etag = response.headers.get('etag')
  assert.match(etag, /^"[a-f0-9]{64}"$/)
  const body = await response.json()
  assert.deepEqual(body, frankxServerCard())
  assert.deepEqual(body.remotes, [{ type: 'streamable-http', url: MCP_ENDPOINT }], 'only the endpoint this site runs is advertised')
  assert.equal(JSON.stringify(body).includes('tools'), false, 'a card names the transport; tools are read from the live server')

  const cached = card.GET(new Request(CARD_URL, { headers: { 'if-none-match': etag } }))
  assert.equal(cached.status, 304)
  const head = card.HEAD(new Request(CARD_URL, { method: 'HEAD' }))
  assert.equal(head.status, 200)
  assert.equal(await head.text(), '')
  assert.equal(card.OPTIONS().headers.get('allow'), 'GET, HEAD, OPTIONS')
})

test('the tool directory on /mcp names exactly the tools the server returns', async () => {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
  const server = createFrankxMcpServer()
  const client = new Client({ name: 'ax-discovery', version: '0.0.0' })
  await server.connect(serverTransport)
  await client.connect(clientTransport)
  try {
    const { tools } = await client.listTools()
    assert.deepEqual(TOOL_DIRECTORY.map((tool) => tool.name).sort(), tools.map((tool) => tool.name).sort())
    for (const tool of tools) assert.equal(tool.annotations?.readOnlyHint, true, `${tool.name} is described as read-only on the page`)
  } finally {
    await client.close()
    await server.close()
  }
})

test('the page lists the revisions the endpoint answers', () => {
  assert.deepEqual(PROTOCOL_ROWS.map((row) => row.version), [...SUPPORTED_PROTOCOL_VERSIONS])
})

test('every named client has a snippet that carries the real endpoint and no credential', () => {
  const clients = CONNECT_SNIPPETS.map((snippet) => snippet.client)
  for (const client of ['Claude Code', 'Codex', 'OpenCode', 'Hermes', 'Cursor', 'Grok', 'Antigravity']) {
    assert.ok(clients.includes(client), client)
  }
  assert.equal(new Set(CONNECT_SNIPPETS.map((snippet) => snippet.id)).size, CONNECT_SNIPPETS.length)
  for (const snippet of CONNECT_SNIPPETS) {
    assert.ok(snippet.code.includes(MCP_ENDPOINT), snippet.client)
    assert.doesNotMatch(snippet.code, /authorization|bearer|api[_-]?key|token/i, `${snippet.client} needs no key`)
    if (snippet.code.trimStart().startsWith('{')) {
      assert.doesNotThrow(() => JSON.parse(snippet.code), `${snippet.client} snippet is valid JSON`)
    }
  }
  assert.equal(SERVER_LABEL, 'frankx')
})

test('llms.txt opens with a short routing index before the full map', async () => {
  const text = await (await llms.GET()).text()
  const index = text.indexOf('## Start here (routing index)')
  assert.ok(index > 0, 'routing index present')
  assert.ok(index < text.indexOf('## Work with Frank'), 'routing index comes before the long sections')
  assert.ok(index < 1500, 'routing index sits within the first screen of the file')
  const section = text.slice(index, text.indexOf('\n## ', index + 1))
  const links = [...section.matchAll(/\]\((https:\/\/www\.frankx\.ai[^)]*)\)/g)].map((match) => match[1])
  assert.deepEqual(links.map((link) => new URL(link).pathname), [
    '/for/architects', '/playbooks', '/mcp', '/agent-studio', '/skills', '/books', '/music', '/build',
  ])
  for (const kept of ['## Agent access', '## AI Architecture & Blueprints', '## Recent Writing', '/api/mcp/server-card', '/.well-known/mcp/server-card.json']) {
    assert.ok(text.includes(kept), `${kept} is still in the file`)
  }
})

test('the new pages exist where the discovery files point', () => {
  for (const path of ['app/mcp/page.tsx', 'app/agent-studio/page.tsx', 'app/api/agent/agui/route.ts', 'app/api/agent/learning-feedback/route.ts']) {
    assert.ok(read(path).length > 0, path)
  }
  const mcpPage = read('app/mcp/page.tsx')
  assert.match(mcpPage, /href="\/agent-studio"/)
  assert.match(mcpPage, /path: '\/mcp'/)
  assert.match(read('app/agent-studio/page.tsx'), /path: '\/agent-studio'/)
})
