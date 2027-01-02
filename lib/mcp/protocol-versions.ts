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
export const METHOD_NOT_FOUND = -32601

/** Required caching hints for stateless 2026-07-28 discovery and list results (SEP-2549). */
export const CACHE_TTL_MS = 300_000
export const CACHE_SCOPE = 'public'

export const SERVER_INSTRUCTIONS =
  'Read-only tools over pages frankx.ai already publishes: search, articles, products and ways to work with Frank Riemer. ' +
  'No tool sends, books or pays; a person does that on the page each result links to.'

type JsonRpcId = string | number | null

export type JsonRpcRequest = {
  jsonrpc?: unknown
  id?: unknown
  method?: unknown
  params?: { _meta?: Record<string, unknown>; name?: unknown; protocolVersion?: unknown } & Record<string, unknown>
}

export type RequestPlan =
  /** Hand the request to the SDK untouched: the legacy handshake path. */
  | { kind: 'legacy' }
  /** Run through the SDK at SDK_BRIDGE_VERSION, then stamp modern fields on the result. */
  | { kind: 'modern'; method: string }
  /** Answered here, without building a server. */
  | { kind: 'respond'; status: number; body: Record<string, unknown> }

function idOf(message: JsonRpcRequest): JsonRpcId {
  return typeof message.id === 'string' || typeof message.id === 'number' ? message.id : null
}

function rpcError(
  id: JsonRpcId,
  code: number,
  message: string,
  data?: Record<string, unknown>,
  status = 400,
): RequestPlan {
  return {
    kind: 'respond',
    status,
    body: { jsonrpc: '2.0', id, error: data ? { code, message, data } : { code, message } },
  }
}

function isKnownVersion(version: string): boolean {
  return SUPPORTED_PROTOCOL_VERSIONS.includes(version) || UNADVERTISED_LEGACY_VERSIONS.includes(version)
}

export function discoverResult(): Record<string, unknown> {
  return {
    supportedVersions: [...SUPPORTED_PROTOCOL_VERSIONS],
    capabilities: { tools: { listChanged: false } },
    instructions: SERVER_INSTRUCTIONS,
    resultType: 'complete',
    ttlMs: CACHE_TTL_MS,
    cacheScope: CACHE_SCOPE,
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
  headerName?: string | null
  headerToolName?: string | null
}): RequestPlan {
  const { body, headerVersion, headerMethod, headerName = null, headerToolName = null } = input
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { kind: 'legacy' }
  const message = body as JsonRpcRequest
  const method = typeof message.method === 'string' ? message.method : null
  if (!method) return { kind: 'legacy' }
  const id = idOf(message)

  if (headerMethod !== null && headerMethod.trim() !== method) {
    return rpcError(id, HEADER_MISMATCH, 'Header mismatch: Mcp-Method must equal the JSON-RPC method.')
  }

  const toolName = typeof message.params?.name === 'string' ? message.params.name : null
  for (const [label, value] of [
    ['Mcp-Name', headerName],
    ['Mcp-Tool-Name', headerToolName],
  ] as const) {
    if (value !== null) {
      if (method !== 'tools/call' || !toolName || value.trim() !== toolName) {
        return rpcError(
          id,
          HEADER_MISMATCH,
          `Header mismatch: ${label} must equal params.name on tools/call requests.`,
        )
      }
    }
  }

  const headerVer = headerVersion !== null ? headerVersion.trim() : null
  const metaVersionRaw = message.params?._meta?.[META_PROTOCOL_VERSION]
  const metaVer = typeof metaVersionRaw === 'string' && metaVersionRaw.trim() ? metaVersionRaw.trim() : null
  const initVer =
    method === 'initialize' && typeof message.params?.protocolVersion === 'string' && message.params.protocolVersion.trim()
      ? message.params.protocolVersion.trim()
      : null

  if (metaVer !== null && !isKnownVersion(metaVer)) {
    return rpcError(id, UNSUPPORTED_VERSION, 'Unsupported protocol version', {
      supported: [...SUPPORTED_PROTOCOL_VERSIONS],
      requested: metaVer,
    })
  }
  if (headerVer !== null && !isKnownVersion(headerVer)) {
    return rpcError(id, UNSUPPORTED_VERSION, 'Unsupported protocol version', {
      supported: [...SUPPORTED_PROTOCOL_VERSIONS],
      requested: headerVer,
    })
  }

  if (metaVer !== null && headerVer !== null && headerVer !== metaVer) {
    return rpcError(
      id,
      HEADER_MISMATCH,
      'Header mismatch: MCP-Protocol-Version must match params._meta protocolVersion.',
    )
  }
  if (method === 'initialize' && headerVer !== null && initVer !== null && headerVer !== initVer) {
    return rpcError(
      id,
      HEADER_MISMATCH,
      'Header mismatch: MCP-Protocol-Version must match initialize params.protocolVersion.',
    )
  }
  if (method === 'server/discover' && headerVer !== null && headerVer !== MODERN_PROTOCOL_VERSION) {
    return rpcError(
      id,
      HEADER_MISMATCH,
      `Header mismatch: server/discover requires MCP-Protocol-Version ${MODERN_PROTOCOL_VERSION}.`,
    )
  }

  // `initialize` carries its own protocolVersion in params and the SDK negotiates it down when no header conflicts.
  const requested = metaVer ?? (method === 'initialize' ? null : headerVer)

  if (method === 'server/discover') {
    if (requested !== null && requested !== MODERN_PROTOCOL_VERSION) {
      return rpcError(
        id,
        METHOD_NOT_FOUND,
        `server/discover is only available at ${MODERN_PROTOCOL_VERSION}.`,
        undefined,
        404,
      )
    }
    return { kind: 'respond', status: 200, body: { jsonrpc: '2.0', id, result: discoverResult() } }
  }

  if (requested !== MODERN_PROTOCOL_VERSION) return { kind: 'legacy' }

  if (!MODERN_METHODS.includes(method)) {
    return rpcError(
      id,
      METHOD_NOT_FOUND,
      `Method not available at ${MODERN_PROTOCOL_VERSION}. Use server/discover, tools/list, tools/call or ping.`,
      undefined,
      404,
    )
  }
  return { kind: 'modern', method }
}

/**
 * 2026-07-28 results carry `resultType`, and complete `tools/list` results also carry
 * `ttlMs` and `cacheScope` per the modern caching contract.
 */
export function stampModernResult(payload: unknown, method?: string): unknown {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return payload
  const message = payload as { result?: unknown }
  if (!message.result || typeof message.result !== 'object' || Array.isArray(message.result)) return payload
  const result = message.result as Record<string, unknown>
  const needsResultType = typeof result.resultType !== 'string'
  const isToolsList = method === 'tools/list'
  const needsTtl = isToolsList && typeof result.ttlMs !== 'number'
  const needsScope = isToolsList && typeof result.cacheScope !== 'string'
  if (!needsResultType && !needsTtl && !needsScope) return payload
  const next: Record<string, unknown> = { ...result }
  if (needsResultType) next.resultType = 'complete'
  if (needsTtl) next.ttlMs = CACHE_TTL_MS
  if (needsScope) next.cacheScope = CACHE_SCOPE
  return { ...message, result: next }
}

/** Backwards-compatible alias for callers stamping only `resultType`. */
export function stampResultType(payload: unknown): unknown {
  return stampModernResult(payload)
}
