import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { createFrankxMcpServer } from '@/lib/mcp/frankx-server'
import { planRequest, SDK_BRIDGE_VERSION, stampModernResult, SUPPORTED_PROTOCOL_VERSIONS } from '@/lib/mcp/protocol-versions'
import { getClientIdentifier, mcpRatelimit } from '@/lib/ratelimit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
// POST answers in well under a second. Cap anything unexpected well below Vercel's 300s default.
export const maxDuration = 60

type JsonRpcMessage = { method?: unknown; params?: { arguments?: unknown } }

/**
 * `arguments` is optional on tools/call, but SDK 1.30 validates a missing value against the tool's object schema
 * and rejects it, so frankx_list_products() without arguments failed. SDK v2 defaults it to {}; delete this then.
 */
function withDefaultArguments(message: JsonRpcMessage): JsonRpcMessage {
  if (message?.method !== 'tools/call' || !message.params || message.params.arguments !== undefined) return message
  return { ...message, params: { ...message.params, arguments: {} } }
}

async function parsedBody(request: Request): Promise<unknown> {
  if (request.method !== 'POST') return undefined
  try {
    const body = await request.clone().json()
    return Array.isArray(body) ? body.map(withDefaultArguments) : withDefaultArguments(body)
  } catch {
    // Not JSON: let the transport produce its own parse error.
    return undefined
  }
}

// Stateless mode has no session to stream to or terminate, so GET (the SSE stream) and DELETE are refused.
// The spec allows 405 here; clients then stay on POST. Without this, GET held a silent stream open until
// Vercel killed it at 300s.
function methodNotAllowed(): Response {
  return new Response(
    JSON.stringify({ jsonrpc: '2.0', error: { code: -32000, message: 'Method not allowed. This endpoint is stateless: use POST.' }, id: null }),
    {
      status: 405,
      headers: {
        allow: 'POST',
        'content-type': 'application/json',
        'cache-control': 'no-store',
      },
    },
  )
}

// Stateless: every request gets its own server and transport, so nothing is held between calls.
// POST is the tool surface. Count it before building a server so a flood cannot allocate one.
async function handle(request: Request): Promise<Response> {
  if (request.method === 'POST') {
    const { success } = await mcpRatelimit.limit(`mcp:ip:${getClientIdentifier(request)}`)
    if (!success) {
      return new Response(
        JSON.stringify({ error: 'Too many requests. Please try again in a minute.' }),
        {
          status: 429,
          headers: {
            'content-type': 'application/json',
            'retry-after': '60',
            'cache-control': 'no-store',
          },
        },
      )
    }
  }

  const body = await parsedBody(request)
  const plan = planRequest({
    body,
    headerVersion: request.headers.get('mcp-protocol-version'),
    headerMethod: request.headers.get('mcp-method'),
    headerName: request.headers.get('mcp-name'),
    headerToolName: request.headers.get('mcp-tool-name'),
  })
  if (plan.kind === 'respond') {
    return Response.json(plan.body, { status: plan.status, headers: { 'cache-control': 'no-store' } })
  }

  const server = createFrankxMcpServer()
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  })
  await server.connect(transport)
  if (plan.kind === 'modern') return bridgeModern(request, transport, body, plan.method)
  return body === undefined ? transport.handleRequest(request) : transport.handleRequest(request, { parsedBody: body })
}

/**
 * A 2026-07-28 request: the SDK transport only knows older revisions and would answer 400 to the
 * header, so it is told the newest revision it has. The result then gets the `resultType` (and
 * `ttlMs` / `cacheScope` for `tools/list`) that revision requires.
 */
async function bridgeModern(
  request: Request,
  transport: WebStandardStreamableHTTPServerTransport,
  body: unknown,
  method: string,
): Promise<Response> {
  const headers = new Headers(request.headers)
  headers.set('mcp-protocol-version', SDK_BRIDGE_VERSION)
  const bridged = new Request(request.url, { method: 'POST', headers, body: JSON.stringify(body) })
  const response = await transport.handleRequest(bridged, { parsedBody: body })
  if (!(response.headers.get('content-type') || '').includes('application/json')) return response
  const payload: unknown = await response.json()
  const outHeaders = new Headers(response.headers)
  outHeaders.delete('content-length')
  return Response.json(stampModernResult(payload, method), { status: response.status, headers: outHeaders })
}

// Next.js would otherwise build Allow from every exported handler and advertise GET and DELETE.
function options(): Response {
  return new Response(null, { status: 204, headers: { allow: 'POST, OPTIONS', 'cache-control': 'no-store' } })
}

/**
 * GET is not a stream here: the server runs stateless, so the spec allows 405 and
 * an MCP client that opens SSE must be told to stay on POST. A probe, a link
 * preview or a human asking "what is this" sends no text/event-stream, so it gets
 * a readable catalog instead of a refusal. Same status a client expects, more use
 * for everything that is not a client yet.
 */
function getCatalog(request: Request): Response {
  if ((request.headers.get('accept') || '').includes('text/event-stream')) return methodNotAllowed()
  const url = new URL(request.url)
  return Response.json(
    {
      endpoint: url.origin + url.pathname,
      name: 'FrankX',
      transport: 'streamable-http',
      method: 'POST',
      protocol: SUPPORTED_PROTOCOL_VERSIONS[0],
      protocolVersions: SUPPORTED_PROTOCOL_VERSIONS,
      connect: url.origin + '/mcp',
      serverCard: url.origin + '/.well-known/mcp/server-card.json',
      stateless: true,
      tools: 'POST tools/list for the current list; POST tools/call to invoke one.',
      usage:
        'POST JSON-RPC 2.0. Methods: server/discover, initialize, tools/list, tools/call, ping. Send Accept: application/json, text/event-stream. ' +
        'At 2026-07-28 send Mcp-Method and put the protocol version in params._meta.',
      manifest: url.origin + '/.well-known/starlight.json',
    },
    {
      status: 200,
      headers: { 'access-control-allow-origin': '*', 'cache-control': 'public, max-age=300', vary: 'Accept' },
    },
  )
}

export { methodNotAllowed as DELETE, getCatalog as GET, options as OPTIONS, handle as POST }
