const SITE = 'https://www.frankx.ai'

export const agentJsonContentType = 'application/json; charset=utf-8'

export function buildAgentDiscoveryDocument() {
  return {
    schema: 'starlight.agent-discovery.v1',
    name: 'FrankX',
    canonical: SITE,
    mcp: `${SITE}/api/mcp`,
    serverCard: `${SITE}/api/mcp/server-card`,
    aiCatalog: `${SITE}/.well-known/ai-catalog.json`,
    llmsTxt: `${SITE}/llms.txt`,
    openapi: `${SITE}/openapi.json`,
    surfaces: [
      { path: '/', role: 'Founder hub & system showcase' },
      { path: '/blog', role: 'Engineering articles & essays' },
      { path: '/products', role: 'Systems, kits & open templates' },
      { path: '/developers', role: 'Agent & MCP developer reference' },
      { path: '/ask', role: 'Grounded Q&A & advisory intake' },
      { path: '/signals', role: 'Architecture signals & field notes' },
    ],
    capabilities: ['mcp_read_only', 'ai_catalog', 'openapi', 'llms_txt'],
    updated: '2026-12-07',
  }
}

const SHARED_HEADERS = {
  'Content-Type': agentJsonContentType,
  'Cache-Control': 'public, max-age=3600',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'X-Content-Type-Options': 'nosniff',
}

export function GET() {
  return new Response(JSON.stringify(buildAgentDiscoveryDocument(), null, 2), {
    status: 200,
    headers: SHARED_HEADERS,
  })
}

export function HEAD() {
  return new Response(null, {
    status: 200,
    headers: SHARED_HEADERS,
  })
}

export function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      Allow: 'GET, HEAD, OPTIONS',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}
