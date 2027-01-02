import assert from 'node:assert/strict'
import { register } from 'node:module'
import test from 'node:test'

register('../../scripts/tests/support/app-module-hooks.mjs', import.meta.url)
const {
  CACHE_SCOPE,
  CACHE_TTL_MS,
  HEADER_MISMATCH,
  LEGACY_PROTOCOL_VERSIONS,
  META_PROTOCOL_VERSION,
  METHOD_NOT_FOUND,
  MODERN_PROTOCOL_VERSION,
  SUPPORTED_PROTOCOL_VERSIONS,
  UNSUPPORTED_VERSION,
  planRequest,
  stampModernResult,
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

test('a 2026-07-28 tools/list is no longer rejected and carries resultType, ttlMs and cacheScope', async () => {
  const response = await post(
    { jsonrpc: '2.0', id: 2, method: 'tools/list', params: { _meta: modernMeta } },
    { 'mcp-method': 'tools/list', 'mcp-protocol-version': MODERN_PROTOCOL_VERSION },
  )
  assert.equal(response.status, 200)
  const body = await response.json()
  assert.equal(body.error, undefined, JSON.stringify(body.error))
  assert.equal(body.result.resultType, 'complete')
  assert.equal(body.result.ttlMs, CACHE_TTL_MS)
  assert.equal(body.result.cacheScope, CACHE_SCOPE)
  assert.equal(body.result.tools.length, 6)

  // Legacy tools/list responses stay untouched (no modern caching fields injected).
  const legacy = await (await post(
    { jsonrpc: '2.0', id: 22, method: 'tools/list', params: {} },
    { 'mcp-protocol-version': LEGACY_PROTOCOL_VERSIONS[0] },
  )).json()
  assert.equal(legacy.result.resultType, undefined)
  assert.equal(legacy.result.ttlMs, undefined)
  assert.equal(legacy.result.cacheScope, undefined)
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

test('legacy-only methods are refused at 2026-07-28 with HTTP 404 and -32601', () => {
  const plan = planRequest({
    body: { jsonrpc: '2.0', id: 11, method: 'initialize', params: { _meta: modernMeta } },
    headerVersion: null,
    headerMethod: null,
  })
  assert.equal(plan.kind, 'respond')
  assert.equal(plan.status, 404)
  assert.equal(plan.body.error.code, METHOD_NOT_FOUND)
})

test('unknown modern 2026-07-28 methods return HTTP 404 with -32601', async () => {
  for (const method of ['resources/list', 'prompts/list', 'unknown/method']) {
    const response = await post(
      { jsonrpc: '2.0', id: 12, method, params: { _meta: modernMeta } },
      { 'mcp-protocol-version': MODERN_PROTOCOL_VERSION, 'mcp-method': method },
    )
    assert.equal(response.status, 404, method)
    assert.equal((await response.json()).error.code, METHOD_NOT_FOUND, method)
  }
})

test('conflicting MCP-Protocol-Version headers on server/discover, modern calls, and initialize return 400/-32020', async () => {
  // Modern discover with legacy header + modern _meta
  const discoverWithMetaConflict = await post(
    { jsonrpc: '2.0', id: 13, method: 'server/discover', params: { _meta: modernMeta } },
    { 'mcp-protocol-version': LEGACY_PROTOCOL_VERSIONS[0], 'mcp-method': 'server/discover' },
  )
  assert.equal(discoverWithMetaConflict.status, 400)
  assert.equal((await discoverWithMetaConflict.json()).error.code, HEADER_MISMATCH)

  // Modern discover with legacy header and no _meta
  const discoverLegacyHeader = await post(
    { jsonrpc: '2.0', id: 14, method: 'server/discover' },
    { 'mcp-protocol-version': LEGACY_PROTOCOL_VERSIONS[0], 'mcp-method': 'server/discover' },
  )
  assert.equal(discoverLegacyHeader.status, 400)
  assert.equal((await discoverLegacyHeader.json()).error.code, HEADER_MISMATCH)

  // Modern tools/list with conflicting legacy header vs _meta
  const listConflict = await post(
    { jsonrpc: '2.0', id: 15, method: 'tools/list', params: { _meta: modernMeta } },
    { 'mcp-protocol-version': LEGACY_PROTOCOL_VERSIONS[0], 'mcp-method': 'tools/list' },
  )
  assert.equal(listConflict.status, 400)
  assert.equal((await listConflict.json()).error.code, HEADER_MISMATCH)

  // initialize with conflicting MCP-Protocol-Version header vs params.protocolVersion
  const initConflict = await post(
    {
      jsonrpc: '2.0',
      id: 16,
      method: 'initialize',
      params: { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'ax-test', version: '0' } },
    },
    { 'mcp-protocol-version': '2025-06-18' },
  )
  assert.equal(initConflict.status, 400)
  assert.equal((await initConflict.json()).error.code, HEADER_MISMATCH)

  // initialize with unsupported MCP-Protocol-Version header
  const initUnsupported = await post(
    {
      jsonrpc: '2.0',
      id: 17,
      method: 'initialize',
      params: { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'ax-test', version: '0' } },
    },
    { 'mcp-protocol-version': '1999-01-01' },
  )
  assert.equal(initUnsupported.status, 400)
  assert.equal((await initUnsupported.json()).error.code, UNSUPPORTED_VERSION)
})

test('Mcp-Name and Mcp-Tool-Name headers must match tools/call params.name', async () => {
  const ok = await post(
    { jsonrpc: '2.0', id: 18, method: 'tools/call', params: { name: 'frankx_list_products', _meta: modernMeta } },
    { 'mcp-protocol-version': MODERN_PROTOCOL_VERSION, 'mcp-method': 'tools/call', 'mcp-name': 'frankx_list_products' },
  )
  assert.equal(ok.status, 200)
  assert.equal((await ok.json()).result.resultType, 'complete')

  for (const [headerKey, headerVal] of [
    ['mcp-name', 'frankx_search_site'],
    ['mcp-tool-name', 'frankx_search_site'],
  ]) {
    const mismatch = await post(
      { jsonrpc: '2.0', id: 19, method: 'tools/call', params: { name: 'frankx_list_products', _meta: modernMeta } },
      { 'mcp-protocol-version': MODERN_PROTOCOL_VERSION, 'mcp-method': 'tools/call', [headerKey]: headerVal },
    )
    assert.equal(mismatch.status, 400, headerKey)
    assert.equal((await mismatch.json()).error.code, HEADER_MISMATCH, headerKey)
  }

  const wrongMethod = await post(
    { jsonrpc: '2.0', id: 20, method: 'tools/list', params: { _meta: modernMeta } },
    { 'mcp-protocol-version': MODERN_PROTOCOL_VERSION, 'mcp-method': 'tools/list', 'mcp-name': 'frankx_list_products' },
  )
  assert.equal(wrongMethod.status, 400)
  assert.equal((await wrongMethod.json()).error.code, HEADER_MISMATCH)
})

test('batches and unparsed bodies stay with the SDK', () => {
  for (const body of [undefined, [], [{ method: 'tools/list' }], 'text', { id: 1 }]) {
    assert.deepEqual(planRequest({ body, headerVersion: MODERN_PROTOCOL_VERSION, headerMethod: null }), { kind: 'legacy' })
  }
})

test('stampResultType and stampModernResult leave errors and existing values alone', () => {
  const failure = { jsonrpc: '2.0', id: 1, error: { code: -1, message: 'x' } }
  assert.equal(stampResultType(failure), failure)
  const waiting = { jsonrpc: '2.0', id: 1, result: { resultType: 'input_required' } }
  assert.equal(stampResultType(waiting), waiting)
  const stampedList = stampModernResult({ jsonrpc: '2.0', id: 2, result: { tools: [] } }, 'tools/list')
  assert.deepEqual(stampedList.result, { tools: [], resultType: 'complete', ttlMs: CACHE_TTL_MS, cacheScope: CACHE_SCOPE })
})

test('the GET catalog lists the same revisions and points at the human page and the card', async () => {
  const body = await (await GET(new Request(ENDPOINT))).json()
  assert.deepEqual(body.protocolVersions, [...SUPPORTED_PROTOCOL_VERSIONS])
  assert.equal(body.connect, 'https://www.frankx.ai/mcp')
  assert.equal(body.serverCard, 'https://www.frankx.ai/.well-known/mcp/server-card.json')
})
