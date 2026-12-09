/**
 * Agent-experience (AX) artifacts rendered from ax/site.json.
 *
 * The manifest is the single source: ax/render/*.mjs turns it into the answer
 * block, JSON-LD, AI catalog and MCP server card. Rules and evidence live in
 * ops/ax/AX-STANDARD.md; this file only serves the two well-known documents.
 */
import manifest from '@/ax/site.json'
import { renderAiCatalog } from '@/ax/render/ai-catalog.mjs'
import { renderServerCard } from '@/ax/render/mcp-card.mjs'

import { aiCatalogContentType, frankxAiCatalog, taggedResponse } from './mcp-server-card.ts'

export const axServerCardContentType = 'application/json; charset=utf-8'

/**
 * The AgentReady ai-catalog, plus the SEP-2127 keys the site already published
 * at this URL (specVersion + entries). Both readers get a valid document; the
 * path and media type stay unchanged.
 */
export function axAiCatalogDocument() {
  const ax = renderAiCatalog(manifest)
  const sep2127 = frankxAiCatalog()
  return { ...ax, specVersion: sep2127.specVersion, entries: sep2127.entries }
}

export function aiCatalogResponse(method: 'GET' | 'HEAD', ifNoneMatch: string | null): Response {
  return taggedResponse(method, JSON.stringify(axAiCatalogDocument()), aiCatalogContentType, ifNoneMatch)
}

/** The three read tools the /api/mcp endpoint actually registers. */
export function axServerCardDocument() {
  return renderServerCard(manifest)
}

export function serverCardResponse(method: 'GET' | 'HEAD', ifNoneMatch: string | null): Response {
  return taggedResponse(method, JSON.stringify(axServerCardDocument()), axServerCardContentType, ifNoneMatch)
}
