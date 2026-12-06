import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const ROOT = path.resolve(import.meta.dirname, '..', '..')

const PRIVATE_REPOS = ['product-plans', 'agentic-ops-hub', 'starlightintelligence.ai']
const HYPE_WORDS = ['revolutionary', 'unleash', 'game-changer', 'state-of-the-art', '100x', 'ultimate', 'seamless']

test('outcomes snapshot separates verified claims from target models and links only public URLs', () => {
  const raw = readFileSync(path.join(ROOT, 'data/outcomes-snapshot.json'), 'utf8')
  const data = JSON.parse(raw)

  assert.equal(data.schemaVersion, '1.0.0')
  assert.ok(Array.isArray(data.shippedWorks) && data.shippedWorks.length >= 4)
  assert.ok(Array.isArray(data.funnelStages) && data.funnelStages.length === 4)
  assert.ok(Array.isArray(data.audience) && data.audience.length >= 2)
  assert.ok(Array.isArray(data.goals) && data.goals.length >= 4)

  const lower = raw.toLowerCase()
  for (const priv of PRIVATE_REPOS) {
    assert.equal(lower.includes(priv), false, `Public snapshot must not reference private repo: ${priv}`)
  }
  for (const hype of HYPE_WORDS) {
    assert.equal(lower.includes(hype), false, `Snapshot contains banned hype word: ${hype}`)
  }

  for (const item of data.shippedWorks) {
    assert.ok(item.basis === 'verified' || item.basis === 'target', `Invalid basis for ${item.id}`)
    assert.ok(
      item.url.startsWith('/') || item.url.startsWith('https://'),
      `URL must be relative or https: ${item.url}`
    )
  }

  for (const step of [...data.funnelStages, ...data.audience, ...data.goals]) {
    assert.ok(step.basis === 'verified' || step.basis === 'target', 'Every claim needs basis verified|target')
  }
})

test('outcomes page imports createMetadata and avoids layout transition-all', () => {
  const page = readFileSync(path.join(ROOT, 'app/outcomes/page.tsx'), 'utf8')
  assert.ok(page.includes('createMetadata('), 'app/outcomes/page.tsx must export createMetadata')
  assert.equal(page.includes('transition-all'), false, 'app/outcomes/page.tsx must avoid transition-all')
  assert.equal(page.includes('opacity: 0'), false, 'app/outcomes/page.tsx must not trap first paint at opacity: 0')
})

test('shop page avoids hero opacity:0 trap and bridges directly to Agentic Income Blueprint', () => {
  const shop = readFileSync(path.join(ROOT, 'app/shop/page.tsx'), 'utf8')
  assert.equal(shop.includes('initial={{ opacity: 0'), false, 'app/shop/page.tsx must not render SSR opacity:0 hero trap')
  assert.equal(shop.includes('transition-all'), false, 'app/shop/page.tsx must avoid transition-all')
  assert.ok(
    shop.includes('https://www.agenticincome.ai/offers/blueprint'),
    'app/shop/page.tsx must bridge directly to the Agentic Income Blueprint offer',
  )
})
