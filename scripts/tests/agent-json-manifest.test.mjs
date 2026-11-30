import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const raw = fs.readFileSync(path.join(root, 'public/.well-known/agent.json'), 'utf8')

test('public/.well-known/agent.json is valid JSON pointing at verified FrankX discovery routes', () => {
  const doc = JSON.parse(raw)
  assert.equal(doc.schema, 'agent.discovery.v1')
  assert.equal(doc.name, 'FrankX')
  assert.equal(doc.url, 'https://www.frankx.ai')
  assert.equal(doc.discovery.llmsTxt, 'https://www.frankx.ai/llms.txt')
  assert.equal(doc.discovery.llmsFullTxt, 'https://www.frankx.ai/llms-full.txt')
  assert.equal(doc.discovery.agentsMd, 'https://www.frankx.ai/agents.md')
  assert.match(doc.description, /Not affiliated with, endorsed by, or sponsored by Oracle\./i)
  assert.equal(doc.boundaries.publicReadOnly, true)
  assert.ok(Array.isArray(doc.publicRoutes) && doc.publicRoutes.includes('/prompt-library'))
})

test('public/.well-known/agent.json contains no private repo links or secret tokens', () => {
  assert.doesNotMatch(raw, /github\.com\/frankxai\/(agentic-ops|starlight-|frankx\.ai)/i)
  assert.doesNotMatch(raw, /(sk-[a-z0-9]{10,}|ghp_[a-z0-9]{10,}|AIza[0-9A-Za-z_-]{10,})/i)
})
