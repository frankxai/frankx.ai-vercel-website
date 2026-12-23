import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const raw = read('public/.well-known/brand-context.json')
const doc = JSON.parse(raw)

test('brand-context.json names the serving hosts and the required members', () => {
  assert.equal(doc.bcm, '0.1')
  assert.equal(doc.brand.id, 'frankx')
  assert.ok(doc.brand.domains.includes('www.frankx.ai'))
  for (const key of ['updated', 'voice', 'claims', 'agentPolicy']) assert.ok(doc[key], key)
})

test('verified claims cite evidence and every other claim carries a qualifier', () => {
  assert.equal(doc.claims.default, 'unknown')
  for (const claim of doc.claims.registry) {
    if (claim.state.startsWith('verified_')) assert.ok(claim.evidence?.length, claim.id)
    if (claim.state !== 'verified_live') assert.ok(claim.qualifier, claim.id)
  }
})

test('agents cannot buy, impersonate or publish unreviewed, and must disclose AI drafts', () => {
  const { actions, disclosure } = doc.agentPolicy
  assert.equal(actions.transact, 'deny')
  assert.equal(actions.impersonate, 'deny')
  assert.equal(actions.publish, 'allow-with-review')
  assert.equal(disclosure.aiGenerated, 'required')
  assert.ok(disclosure.label)
})

test('local files the manifest points at exist and hold no secrets or email addresses', () => {
  for (const asset of doc.assets) assert.ok(fs.existsSync(path.join(root, 'public', asset.href)), asset.href)
  assert.ok(fs.existsSync(path.join(root, 'public', doc.contact.security)))
  assert.doesNotMatch(raw, /(sk-[a-z0-9]{10,}|ghp_[a-z0-9]{10,}|AIza[0-9A-Za-z_-]{10,})/i)
  assert.doesNotMatch(raw, /[\w.+-]+@[\w-]+\.[a-z]{2,}/i)
})

test('llms.txt and the page head advertise the manifest', () => {
  assert.match(read('app/llms.txt/route.ts'), /\/\.well-known\/brand-context\.json/)
  assert.match(read('app/layout.tsx'), /rel="brand-context"[^>]*href="\/\.well-known\/brand-context\.json"/)
})
