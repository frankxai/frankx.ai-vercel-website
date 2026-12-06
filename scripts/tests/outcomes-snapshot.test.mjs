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

  const narrativeText = [
    data.summary.headline,
    data.summary.note,
    ...data.shippedWorks.flatMap((w) => [w.title, w.summary]),
    ...data.funnelStages.flatMap((s) => [s.stage, s.surface, s.metric]),
    ...data.audience.flatMap((a) => [a.group, a.howServedToday, a.nextTarget]),
    ...data.goals.flatMap((g) => [g.goal, g.detail]),
  ]
    .join('\n')
    .toLowerCase()

  const lower = raw.toLowerCase()
  for (const priv of PRIVATE_REPOS) {
    assert.equal(lower.includes(priv), false, `Public snapshot must not reference private repo: ${priv}`)
  }
  for (const hype of HYPE_WORDS) {
    assert.equal(narrativeText.includes(hype), false, `Snapshot contains banned hype word: ${hype}`)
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

test('outcomes page renders snapshot sections and shop bridge reconciles staged checkout status', () => {
  const snapshot = JSON.parse(readFileSync(path.join(ROOT, 'data/outcomes-snapshot.json'), 'utf8'))
  const page = readFileSync(path.join(ROOT, 'app/outcomes/page.tsx'), 'utf8')
  assert.ok(page.includes('createMetadata('), 'app/outcomes/page.tsx must export createMetadata')
  assert.ok(page.includes('snapshot.shippedWorks.map'), 'app/outcomes/page.tsx must render shippedWorks')
  assert.ok(page.includes('snapshot.funnelStages.map'), 'app/outcomes/page.tsx must render funnelStages')
  assert.ok(page.includes('snapshot.goals.map'), 'app/outcomes/page.tsx must render goals')
  assert.ok(page.includes('Verified') && page.includes('Target model'), 'app/outcomes/page.tsx must separate Verified and Target model badges')
  assert.equal(page.includes('transition-all'), false, 'app/outcomes/page.tsx must avoid transition-all')
  assert.equal(page.includes('opacity: 0'), false, 'app/outcomes/page.tsx must not trap first paint at opacity: 0')

  const shop = readFileSync(path.join(ROOT, 'app/shop/page.tsx'), 'utf8')
  const stageThree = snapshot.funnelStages.find((stage) => stage.stage.includes('Self-serve packs'))
  assert.equal(stageThree?.state, 'Awaiting rail approval')
  assert.equal(shop.includes('$67 one-time'), false, 'app/shop/page.tsx must not publish an unlaunched $67 one-time price claim while rail approval is pending')
})

test('shop page avoids hero opacity:0 trap and exposes inspectable blueprint handoff without layout transition-all', () => {
  const shop = readFileSync(path.join(ROOT, 'app/shop/page.tsx'), 'utf8')
  assert.equal(shop.includes('initial={{ opacity: 0'), false, 'app/shop/page.tsx must not render SSR opacity:0 hero trap')
  assert.equal(shop.includes('transition-all'), false, 'app/shop/page.tsx must avoid transition-all')
  assert.ok(
    shop.includes('Candidate bundle (checkout staged)') && shop.includes('Inspect Blueprint offer'),
    'app/shop/page.tsx must label the staged blueprint offer honestly without unlaunched pricing',
  )
})
