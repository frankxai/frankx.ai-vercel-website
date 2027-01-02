import { MCP_ENDPOINT } from '../mcp-server-card.ts'
import { LEGACY_PROTOCOL_VERSIONS, MODERN_PROTOCOL_VERSION } from './protocol-versions.ts'

/**
 * What the /mcp page shows. Tool names here are compared with the running server by
 * tests/ax/ax-discovery.test.mjs, so a tool added or renamed there fails the test until this
 * list follows.
 */

export const SERVER_LABEL = 'frankx'

/** Date the endpoint was last probed by hand with curl. Update it when you re-run the probe. */
export const ENDPOINT_CHECKED = '2 January 2027'

export type ToolEntry = { name: string; title: string; does: string }

export const TOOL_DIRECTORY: readonly ToolEntry[] = [
  {
    name: 'frankx_search_site',
    title: 'Search frankx.ai',
    does: 'Keyword search across articles, guides, tools and product pages. Returns title, one-line description, URL and page type.',
  },
  {
    name: 'frankx_get_article',
    title: 'Read an article',
    does: 'The full markdown of one blog article by slug, paged so a long piece arrives whole.',
  },
  {
    name: 'frankx_list_products',
    title: 'List products',
    does: 'Name, headline and link for each product page. Prices stay on the pages.',
  },
  {
    name: 'frankx_list_offers',
    title: 'List ways to work with Frank',
    does: 'Each open offer with its price as shown on its page, what is included, and the page that owns the terms.',
  },
  {
    name: 'frankx_recommend_offer',
    title: 'Recommend one next step',
    does: 'Takes a few answers about the person and returns the one offer that fits, with the reason.',
  },
  {
    name: 'frankx_prepare_enquiry',
    title: 'Prepare an enquiry',
    does: 'Drafts a message for a person to read and send themselves. The tool sends nothing.',
  },
]

export type ProtocolRow = { version: string; reachedBy: string }

export const PROTOCOL_ROWS: readonly ProtocolRow[] = [
  { version: MODERN_PROTOCOL_VERSION, reachedBy: 'server/discover, then tools/list and tools/call with an Mcp-Method header' },
  ...LEGACY_PROTOCOL_VERSIONS.map((version) => ({ version, reachedBy: 'initialize handshake' })),
]

export type ConnectSnippet = {
  id: string
  client: string
  /** Where the text goes: a terminal, or the named file. */
  where: string
  code: string
}

const json = (value: unknown) => JSON.stringify(value, null, 2)

export const CONNECT_SNIPPETS: readonly ConnectSnippet[] = [
  {
    id: 'claude-code',
    client: 'Claude Code',
    where: 'Terminal',
    code: `claude mcp add --transport http ${SERVER_LABEL} ${MCP_ENDPOINT}`,
  },
  {
    id: 'codex',
    client: 'Codex',
    where: 'Terminal',
    code: `codex mcp add ${SERVER_LABEL} --url ${MCP_ENDPOINT}`,
  },
  {
    id: 'opencode',
    client: 'OpenCode',
    where: 'opencode.json',
    code: json({ mcp: { [SERVER_LABEL]: { type: 'remote', url: MCP_ENDPOINT, enabled: true } } }),
  },
  {
    id: 'hermes',
    client: 'Hermes',
    where: '~/.hermes/config.yaml',
    code: `mcp_servers:\n  ${SERVER_LABEL}:\n    url: "${MCP_ENDPOINT}"`,
  },
  {
    id: 'cursor',
    client: 'Cursor',
    where: '.cursor/mcp.json',
    code: json({ mcpServers: { [SERVER_LABEL]: { url: MCP_ENDPOINT } } }),
  },
  {
    id: 'grok',
    client: 'Grok',
    where: 'xAI API request, tools array',
    code: json({ type: 'mcp', server_url: MCP_ENDPOINT, server_label: SERVER_LABEL }),
  },
  {
    id: 'antigravity',
    client: 'Antigravity',
    where: '~/.gemini/config/mcp_config.json',
    code: json({ mcpServers: { [SERVER_LABEL]: { serverUrl: MCP_ENDPOINT } } }),
  },
  {
    id: 'any',
    client: 'Any client',
    where: '.mcp.json',
    code: json({ mcpServers: { [SERVER_LABEL]: { type: 'http', url: MCP_ENDPOINT } } }),
  },
  {
    id: 'curl',
    client: 'curl',
    where: 'Terminal',
    code: [
      `curl -s -X POST ${MCP_ENDPOINT} \\`,
      `  -H 'Content-Type: application/json' \\`,
      `  -H 'Accept: application/json, text/event-stream' \\`,
      `  -H 'Mcp-Method: server/discover' \\`,
      `  -d '{"jsonrpc":"2.0","id":1,"method":"server/discover"}'`,
    ].join('\n'),
  },
]
