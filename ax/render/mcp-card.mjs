/**
 * MCP server card + the act surface (AR-ACT-10 / AR-ACT-03 / AR-ACT-04).
 *
 * The estate's real gap: 26 of 27 public surfaces can be read by an agent but
 * none of them can be *used* by one. This renders the card that declares what a
 * product can do, so a site ships an honest act surface before it ships a
 * marketing claim about having one.
 */

export const SERVER_CARD_PATH = '/.well-known/mcp/server-card.json'

export function renderServerCard(m) {
  const a = m.agent || {}
  if (!a.actions?.length) return null
  const tools = a.actions.map((action) => {
    const [name, ...rest] = action.split('—')
    const description = rest.join('—').trim()
    return {
      name: name.trim().replace(/[^a-z0-9_]+/gi, '_').toLowerCase(),
      description: description || `${name.trim()} on ${m.name}`,
      inputSchema: { type: 'object', properties: {}, additionalProperties: true },
    }
  })
  return {
    schemaVersion: '2025-06-18',
    protocolVersion: '2025-06-18',
    serverInfo: {
      name: m.id,
      title: m.name,
      version: '1.0.0',
      description: m.oneLiner,
    },
    transport: { type: 'streamable-http', url: a.mcp || `${m.canonical}/mcp` },
    authentication: {
      type: a.auth || 'none',
      ...(a.auth === 'oauth'
        ? {
            protectedResourceMetadata: `${m.canonical}/.well-known/oauth-protected-resource`,
            pkce: 'S256',
          }
        : {}),
    },
    tools,
    documentation: `${m.canonical}/llms.txt`,
  }
}

/** The three-line honesty check: is the declared act surface real? */
export function actSurfaceAudit(m) {
  const a = m.agent || {}
  const out = { declared: false, kind: null, problems: [] }
  if (a.mcp) {
    out.declared = true
    out.kind = 'mcp'
    if (!a.actions?.length) out.problems.push('MCP endpoint declared with no tools — an empty surface does not meet AR-ACT-10')
  } else if (a.cli) {
    out.declared = true
    out.kind = 'cli'
  } else if (a.openapi) {
    out.declared = true
    out.kind = 'openapi'
    out.problems.push('OpenAPI alone is read-only acting; pair it with an MCP server or CLI for AR-ACT-10')
  }
  if (out.declared && (!a.auth || a.auth === 'unsupported')) {
    out.problems.push('Agent auth is undeclared — state none, byok, or oauth')
  }
  return out
}
