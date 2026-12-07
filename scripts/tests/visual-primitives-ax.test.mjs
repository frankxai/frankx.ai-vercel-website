import assert from 'node:assert/strict'
import { register } from 'node:module'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

register('./support/app-module-hooks.mjs', import.meta.url)

const root = join(dirname(fileURLToPath(import.meta.url)), '../..')

const agentRoute = await import('../../app/.well-known/agent.json/route.ts')
const mediaContracts = await import('../../components/visual/media-contracts.ts')
const { nextTabIndexForKey } = mediaContracts
const slopAudit = await import('../audit-visual-slop.mjs')

test('agent.json exposes canonical FrankX discovery endpoints for GET, HEAD, and OPTIONS', async () => {
  const doc = agentRoute.buildAgentDiscoveryDocument()
  assert.equal(doc.schema, 'starlight.agent-discovery.v1')
  assert.equal(doc.name, 'FrankX')
  assert.equal(doc.canonical, 'https://www.frankx.ai')
  assert.equal(doc.mcp, 'https://www.frankx.ai/api/mcp')
  assert.equal(doc.serverCard, 'https://www.frankx.ai/api/mcp/server-card')
  assert.equal(doc.aiCatalog, 'https://www.frankx.ai/.well-known/ai-catalog.json')
  assert.equal(doc.llmsTxt, 'https://www.frankx.ai/llms.txt')
  assert.equal(doc.openapi, 'https://www.frankx.ai/openapi.json')

  const getRes = agentRoute.GET()
  assert.equal(getRes.status, 200)
  assert.equal(getRes.headers.get('access-control-allow-origin'), '*')
  const parsed = await getRes.json()
  assert.equal(parsed.mcp, 'https://www.frankx.ai/api/mcp')

  const headRes = agentRoute.HEAD()
  assert.equal(headRes.status, 200)
  assert.equal(await headRes.text(), '')

  const optRes = agentRoute.OPTIONS()
  assert.equal(optRes.status, 204)
  assert.match(optRes.headers.get('allow') ?? '', /GET/)
})

test('media-contracts fail closed on non-allowlisted embeds and ftp localhost URLs', () => {
  assert.equal(
    mediaContracts.validateEmbedUrl('https://www.youtube-nocookie.com/embed/abc123'),
    'https://www.youtube-nocookie.com/embed/abc123',
  )
  assert.equal(mediaContracts.validateEmbedUrl('https://www.youtube.com/embed/abc123'), null)
  assert.equal(mediaContracts.validateEmbedUrl('http://www.youtube-nocookie.com/embed/abc123'), null)

  assert.equal(
    mediaContracts.buildDamTransformUrl('w=1200,fit=cover', 'frankx/hero.webp'),
    'https://media.starlightintelligence.ai/t/w=1200,fit=cover/frankx/hero.webp',
  )
  assert.equal(
    mediaContracts.buildDamTransformUrl('w=800', 'hero.webp', 'http://localhost:8787'),
    'http://localhost:8787/t/w=800/hero.webp',
  )
  assert.equal(
    mediaContracts.buildDamTransformUrl('w=800', 'hero.webp', 'ftp://localhost'),
    null,
  )
  assert.equal(mediaContracts.buildDamTransformUrl('w=800', '../secret.webp'), null)
})

test('InteractiveArchitectureFlow tablist keyboard helper wraps bounds predictably', () => {
  assert.equal(nextTabIndexForKey('ArrowRight', 0, 4), 1)
  assert.equal(nextTabIndexForKey('ArrowRight', 3, 4), 0)
  assert.equal(nextTabIndexForKey('ArrowLeft', 0, 4), 3)
  assert.equal(nextTabIndexForKey('ArrowUp', 2, 4), 1)
  assert.equal(nextTabIndexForKey('ArrowDown', 1, 4), 2)
  assert.equal(nextTabIndexForKey('Home', 3, 4), 0)
  assert.equal(nextTabIndexForKey('End', 0, 4), 3)
  assert.equal(nextTabIndexForKey('Tab', 0, 4), null)
})

test('FrankX visual primitives pass the CREATOR.md anti-slop ratchet', () => {
  assert.deepEqual(slopAudit.runAudit(root), [])
  const flagged = slopAudit.scanSourceForVisualSlop('sample.tsx', 'className="opacity-0" unlock your potential')
  assert.equal(flagged.length, 2)
})
