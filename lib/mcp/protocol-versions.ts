import { frankxMcpServerInfo } from './server-identity.ts'

/**
 * Protocol revisions /api/mcp answers.
 *
 * The three legacy revisions are handled by the MCP SDK through the `initialize` handshake.
 * 2026-07-28 has no handshake: each request names its revision in `_meta`, the HTTP request
 * names its method in `Mcp-Method`, and `server/discover` replaces `initialize`. SDK 1.x does
 * not speak it, so the route answers `server/discover` itself and runs the stateless tool
 * methods through the SDK at the newest revision the SDK knows. Delete this file's modern
 * branch when the SDK ships 2026-07-28.
 */
export const MODERN_PROTOCOL_VERSION = '2026-07-28'
export const LEGACY_PROTOCOL_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26'] as const
export const SUPPORTED_PROTOCOL_VERSIONS: readonly string[] = [MODERN_PROTOCOL_VERSION, ...LEGACY_PROTOCOL_VERSIONS]

/** Older revisions the SDK still negotiates. Accepted so existing clients keep working; not advertised. */
const UNADVERTISED_LEGACY_VERSIONS: readonly string[] = ['2024-11-05', '2024-10-07']

/** The revision the SDK transport is told when a 2026-07-28 request is passed through it. */
export const SDK_BRIDGE_VERSION = LEGACY_PROTOCOL_VERSIONS[0]

/** Methods a 2026-07-28 client may call. Everything else is legacy-only or absent from this server. */
export const MODERN_METHODS: readonly string[] = ['server/discover', 'tools/list', 'tools/call', 'ping']

export const META_PROTOCOL_VERSION = 'io.modelcontextprotocol/protocolVersion'
const META_SERVER_INFO = 'io.modelcontextprotocol/serverInfo'

export const HEADER_MISMATCH = -32020
export const UNSUPPORTED_VERSION = -32022
const METHOD_NOT_FOUND = -32601

export const SERVER_INSTRUCTIONS =
  'Read-only tools over pages frankx.ai already publishes: search, articles, products and ways to work with Frank Riemer. ' +
  'No tool sends, books or pays; a person does that on the page each result links to.'

type JsonRpcId = string | number | null

export type JsonRpcRequest = {
  jsonrpc?: unknown
  id?: unknown
  method?: unknown
  params?: { _meta?: Record<string, unknown> } & Record<string, unknown>
}

export type RequestPlan =
  /** Hand the request to the SDK untouched: the legacy handshake path. */
  | { kind: 'legacy' }
  /** Run through the SDK at SDK_BRIDGE_VERSION, then stamp `resultType` on the result. */
  | { kind: 'modern' }
  /** Answered here, without building a server. */
  | { kind: 'respond'; status: number; body: Record<string, unknown> }

function idOf(message: JsonRpcRequest): JsonRpcId {
  return typeof message.id === 'string' || typeof message.id === 'number' ? message.id : null
}

function rpcError(id: JsonRpcId, code: number, message: string, data?: Record<string, unknown>): RequestPlan {
  return {
    kind: 'respond',
    status: 400,
    body: { jsonrpc: '2.0', id, error: data ? { code, message, data } : { code, message } },
  }
}

export function discoverResult(): Record<string, unknown> {
  return {
    supportedVersions: [...SUPPORTED_PROTOCOL_VERSIONS],
    capabilities: { tools: { listChanged: false } },
    instructions: SERVER_INSTRUCTIONS,
    resultType: 'complete',
    ttlMs: 300_000,
    cacheScope: 'public',
    _meta: { [META_SERVER_INFO]: { name: frankxMcpServerInfo.name, version: frankxMcpServerInfo.version } },
  }
}

/**
 * Decide how one POST is answered. `body` is the parsed JSON, or undefined when it did not parse.
 * Batches and unparsed bodies stay on the legacy path so the SDK produces its own errors.
 */
export function planRequest(input: {
  body: unknown
  headerVersion: string | null
  headerMethod: string | null
}): RequestPlan {
  const { body, headerVersion, headerMethod } = input
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { kind: 'legacy' }
  const message = body as JsonRpcRequest
  const method = typeof message.method === 'string' ? message.method : null
  if (!method) return { kind: 'legacy' }
  const id = idOf(message)

  if (headerMethod !== null && headerMethod.trim() !== method) {
    return rpcError(id, HEADER_MISMATCH, 'Header mismatch: Mcp-Method must equal the JSON-RPC method.')
  }

  const metaVersion = message.params?._meta?.[META_PROTOCOL_VERSION]
  // `initialize` carries its own protocolVersion in params and the SDK negotiates it down, so its header is not read.
  const requested =
    typeof metaVersion === 'string' && metaVersion ? metaVersion : method === 'initialize' ? null : headerVersion

  const known = requested === null || SUPPORTED_PROTOCOL_VERSIONS.includes(requested) || UNADVERTISED_LEGACY_VERSIONS.includes(requested)
  if (!known) {
    return rpcError(id, UNSUPPORTED_VERSION, 'Unsupported protocol version', {
      supported: [...SUPPORTED_PROTOCOL_VERSIONS],
      requested,
    })
  }

  if (method === 'server/discover') {
    return { kind: 'respond', status: 200, body: { jsonrpc: '2.0', id, result: discoverResult() } }
  }

  if (requested !== MODERN_PROTOCOL_VERSION) return { kind: 'legacy' }

  if (!MODERN_METHODS.includes(method)) {
    return rpcError(
      id,
      METHOD_NOT_FOUND,
      `Method not available at ${MODERN_PROTOCOL_VERSION}. Use server/discover, tools/list, tools/call or ping.`,
    )
  }
  return { kind: 'modern' }
}

/** 2026-07-28 results carry `resultType`. Read-only tools always finish in one round trip. */
export function stampResultType(payload: unknown): unknown {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return payload
  const message = payload as { result?: unknown }
  if (!message.result || typeof message.result !== 'object' || Array.isArray(message.result)) return payload
  const result = message.result as Record<string, unknown>
  if (typeof result.resultType === 'string') return payload
  return { ...message, result: { ...result, resultType: 'complete' } }
}
