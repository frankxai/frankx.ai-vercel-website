import assert from 'node:assert/strict'
import { register } from 'node:module'
import test from 'node:test'

register('../../scripts/tests/support/app-module-hooks.mjs', import.meta.url)
const {
  HEADER_MISMATCH,
  LEGACY_PROTOCOL_VERSIONS,
  META_PROTOCOL_VERSION,
  MODERN_PROTOCOL_VERSION,
  SUPPORTED_PROTOCOL_VERSIONS,
  UNSUPPORTED_VERSION,
  planRequest,
  stampResultType,
} = await import('../../lib/mcp/protocol-versions.ts')
const { frankxMcpServerInfo } = await import('../../lib/mcp/server-identity.ts')
const { POST, GET } = await import('../../app/api/mcp/route.ts')

const ENDPOINT = 'https://www.frankx.ai/api/mcp'
const modernMeta = { [META_PROTOCOL_VERSION]: MODERN_PROTOCOL_VERSION }
let address = 0

/** Each call uses its own address so the 30-per-minute limiter never decides a result here. */
function post(body, extraHeaders = {}) {
  address += 1
  return POST(new Request(ENDPOINT, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      'x-forwarded-for': `198.51.100.${address}`,
      ...extraHeaders,
    },
    body: JSON.stringify(body),
  }))
}

test('the four advertised revisions are the ones named in the brief, newest first', () => {
  assert.deepEqual([...SUPPORTED_PROTOCOL_VERSIONS], ['2026-07-28', '2025-11-25', '2025-06-18', '2025-03-26'])
})

test('server/discover answers without a handshake and names the live server', async () => {
  const response = await post(
    { jsonrpc: '2.0', id: 1, method: 'server/discover', params: { _meta: modernMeta } },
    { 'mcp-method': 'server/discover', 'mcp-protocol-version': MODERN_PROTOCOL_VERSION },
  )
  assert.equal(response.status, 200)
  const { result } = await response.json()
  assert.equal(result.resultType, 'complete')
  assert.deepEqual(result.supportedVersions, [...SUPPORTED_PROTOCOL_VERSIONS])
  assert.deepEqual(result._meta['io.modelcontextprotocol/serverInfo'], { ...frankxMcpServerInfo })
  assert.deepEqual(Object.keys(result.capabilities), ['tools'], 'only tools exist on this server')
})

test('a 2026-07-28 tools/list is no longer rejected and carries resultType', async () => {
  const response = await post(
    { jsonrpc: '2.0', id: 2, method: 'tools/list', params: { _meta: modernMeta } },
    { 'mcp-method': 'tools/list', 'mcp-protocol-version': MODERN_PROTOCOL_VERSION },
  )
  assert.equal(response.status, 200)
  const body = await response.json()
  assert.equal(body.error, undefined, JSON.stringify(body.error))
  assert.equal(body.result.resultType, 'complete')
  assert.equal(body.result.tools.length, 6)
})

test('a 2026-07-28 tools/call returns the same structured result as a legacy call', async () => {
  const call = { name: 'frankx_list_products' }
  const modern = await (await post(
    { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { ...call, _meta: modernMeta } },
    { 'mcp-method': 'tools/call' },
  )).json()
  const legacy = await (await post({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: call })).json()
  assert.equal(modern.result.resultType, 'complete')
  assert.equal(legacy.result.resultType, undefined, 'legacy results are left exactly as the SDK wrote them')
  assert.deepEqual(modern.result.structuredContent, legacy.result.structuredContent)
})

test('the version header alone selects 2026-07-28 for clients that send no _meta', async () => {
  const response = await post(
    { jsonrpc: '2.0', id: 4, method: 'tools/list' },
    { 'mcp-protocol-version': MODERN_PROTOCOL_VERSION },
  )
  assert.equal(response.status, 200)
  assert.equal((await response.json()).result.resultType, 'complete')
})

for (const version of [MODERN_PROTOCOL_VERSION, ...LEGACY_PROTOCOL_VERSIONS]) {
  test(`initialize offered ${version} negotiates a revision the SDK speaks`, async () => {
    const response = await post({
      jsonrpc: '2.0',
      id: 5,
      method: 'initialize',
      params: { protocolVersion: version, capabilities: {}, clientInfo: { name: 'ax-test', version: '0' } },
    })
    assert.equal(response.status, 200)
    const { result } = await response.json()
    const expected = version === MODERN_PROTOCOL_VERSION ? LEGACY_PROTOCOL_VERSIONS[0] : version
    assert.equal(result.protocolVersion, expected)
    assert.equal(result.serverInfo.name, frankxMcpServerInfo.name)
  })

  test(`a follow-up request with MCP-Protocol-Version ${version} is accepted`, async () => {
    const response = await post({ jsonrpc: '2.0', id: 6, method: 'tools/list', params: {} }, { 'mcp-protocol-version': version })
    assert.equal(response.status, 200)
  })
}

test('an unknown revision is refused with the supported list', async () => {
  const response = await post({ jsonrpc: '2.0', id: 7, method: 'tools/list' }, { 'mcp-protocol-version': '1999-01-01' })
  assert.equal(response.status, 400)
  const { error } = await response.json()
  assert.equal(error.code, UNSUPPORTED_VERSION)
  assert.deepEqual(error.data, { supported: [...SUPPORTED_PROTOCOL_VERSIONS], requested: '1999-01-01' })
})

test('Mcp-Method must match the body; a request without the header still works', async () => {
  const mismatch = await post({ jsonrpc: '2.0', id: 8, method: 'tools/list' }, { 'mcp-method': 'tools/call' })
  assert.equal(mismatch.status, 400)
  assert.equal((await mismatch.json()).error.code, HEADER_MISMATCH)
  const bare = await post({ jsonrpc: '2.0', id: 9, method: 'tools/list', params: {} })
  assert.equal(bare.status, 200)
})

test('revisions the SDK still speaks but the site does not advertise keep working', async () => {
  const response = await post({ jsonrpc: '2.0', id: 10, method: 'tools/list', params: {} }, { 'mcp-protocol-version': '2024-11-05' })
  assert.equal(response.status, 200)
})

test('legacy-only methods are refused at 2026-07-28 instead of half-working', () => {
  const plan = planRequest({
    body: { jsonrpc: '2.0', id: 11, method: 'initialize', params: { _meta: modernMeta } },
    headerVersion: null,
    headerMethod: null,
  })
  assert.equal(plan.kind, 'respond')
  assert.equal(plan.body.error.code, -32601)
})

test('batches and unparsed bodies stay with the SDK', () => {
  for (const body of [undefined, [], [{ method: 'tools/list' }], 'text', { id: 1 }]) {
    assert.deepEqual(planRequest({ body, headerVersion: MODERN_PROTOCOL_VERSION, headerMethod: null }), { kind: 'legacy' })
  }
})

test('stampResultType leaves errors and existing values alone', () => {
  const failure = { jsonrpc: '2.0', id: 1, error: { code: -1, message: 'x' } }
  assert.equal(stampResultType(failure), failure)
  const waiting = { jsonrpc: '2.0', id: 1, result: { resultType: 'input_required' } }
  assert.equal(stampResultType(waiting), waiting)
})

test('the GET catalog lists the same revisions and points at the human page and the card', async () => {
  const body = await (await GET(new Request(ENDPOINT))).json()
  assert.deepEqual(body.protocolVersions, [...SUPPORTED_PROTOCOL_VERSIONS])
  assert.equal(body.connect, 'https://www.frankx.ai/mcp')
  assert.equal(body.serverCard, 'https://www.frankx.ai/.well-known/mcp/server-card.json')
})
