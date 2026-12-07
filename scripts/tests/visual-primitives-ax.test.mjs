import assert from 'node:assert/strict'
import fs from 'node:fs'
import { register } from 'node:module'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

register('./support/app-module-hooks.mjs', import.meta.url)

const root = join(dirname(fileURLToPath(import.meta.url)), '../..')

const mediaContracts = await import('../../components/visual/media-contracts.ts')
const { nextTabIndexForKey } = mediaContracts
const slopAudit = await import('../audit-visual-slop.mjs')

test('public/.well-known/agent.json owns /.well-known/agent.json without Next app route collision', () => {
  assert.equal(fs.existsSync(join(root, 'app/.well-known/agent.json/route.ts')), false)
  const doc = JSON.parse(fs.readFileSync(join(root, 'public/.well-known/agent.json'), 'utf8'))
  assert.equal(doc.schema, 'agent.discovery.v1')
  assert.equal(doc.name, 'FrankX')
  assert.equal(doc.url, 'https://www.frankx.ai')
  assert.equal(doc.discovery.llmsTxt, 'https://www.frankx.ai/llms.txt')
  assert.equal(doc.discovery.mcp, 'https://www.frankx.ai/api/mcp')
  assert.equal(doc.discovery.serverCard, 'https://www.frankx.ai/api/mcp/server-card')
  assert.equal(doc.discovery.aiCatalog, 'https://www.frankx.ai/.well-known/ai-catalog.json')
  assert.equal(doc.discovery.openapi, 'https://www.frankx.ai/openapi.json')
})

test('next.config.mjs frame-src CSP includes every PartnerVideoFacade embed origin', () => {
  const nextConfigSource = fs.readFileSync(join(root, 'next.config.mjs'), 'utf8')
  const frameSrcMatch = nextConfigSource.match(/frame-src[^"]+/)
  assert.ok(frameSrcMatch, 'next.config.mjs must declare a frame-src CSP directive')
  for (const origin of mediaContracts.ALLOWED_EMBED_ORIGINS) {
    assert.ok(frameSrcMatch[0].includes(origin), `frame-src must include ${origin}`)
  }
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
