import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, test } from 'node:test'
import {
  resolveFunnelExperience,
  validateFunnelCatalog,
} from '../../lib/experiments/funnel-engine.ts'

const ROOT = process.cwd()
const CATALOG = JSON.parse(readFileSync(join(ROOT, 'data', 'funnel-experiments.json'), 'utf8'))

describe('Dynamic funnel & Meta/Google/ChatGPT campaign engine', () => {
  test('committed funnel-experiments.json passes Doctrine 0 & visual revision validation', () => {
    validateFunnelCatalog(CATALOG)
    assert.equal(CATALOG.governance.spendExecution, false)
    assert.ok(CATALOG.experiments.length >= 3)
  })

  test('validateFunnelCatalog rejects spendExecution=true and invalid split weights', () => {
    const spendy = structuredClone(CATALOG)
    spendy.governance.spendExecution = true
    assert.throws(() => validateFunnelCatalog(spendy), /Doctrine 0 violation/)

    const badWeights = structuredClone(CATALOG)
    badWeights.experiments[0].variants[0].weight = 99
    assert.throws(() => validateFunnelCatalog(badWeights), /must sum to 100/)

    const badRevision = structuredClone(CATALOG)
    badRevision.experiments[0].variants[0].visualRevision = 'unversioned-image'
    assert.throws(() => validateFunnelCatalog(badRevision), /immutable format/)
  })

  test('resolves manual overrides, Google/ChatGPT/Meta ad message match, and deterministic split buckets', () => {
    const manual = resolveFunnelExperience(CATALOG, '/for/forward-deployed-engineers', {
      v: 'challenger-eval-gate',
      utm_source: 'chatgpt',
    })
    assert.ok(manual)
    assert.equal(manual.resolutionReason, 'manual-variant')
    assert.equal(manual.variant.id, 'challenger-eval-gate')

    const google = resolveFunnelExperience(CATALOG, '/for/forward-deployed-engineers', {
      utm_source: 'google',
      utm_medium: 'paid_search',
      utm_campaign: 'fde-agent-evals-q4',
    })
    assert.ok(google)
    assert.equal(google.resolutionReason, 'ad-channel-match')
    assert.equal(google.channel, 'google')
    assert.ok(google.adMessageMatch?.includes('Google Search Match'))

    const chatgpt = resolveFunnelExperience(CATALOG, '/for/forward-deployed-engineers', {
      utm_source: 'chatgpt',
      utm_medium: 'ai_ad',
    })
    assert.ok(chatgpt)
    assert.equal(chatgpt.channel, 'chatgpt')
    assert.equal(chatgpt.variant.id, 'control-fde')

    const meta = resolveFunnelExperience(CATALOG, '/for/ai-native-founders', {
      utm_source: 'meta',
      utm_medium: 'paid_social',
    })
    assert.ok(meta)
    assert.equal(meta.channel, 'meta')
    assert.equal(meta.variant.id, 'challenger-unit-econ')

    const run1 = resolveFunnelExperience(CATALOG, '/for/ai-native-founders', {}, 'seed-user-42')
    const run2 = resolveFunnelExperience(CATALOG, '/for/ai-native-founders', {}, 'seed-user-42')
    assert.deepEqual(run1, run2)
    assert.equal(run1?.resolutionReason, 'split-bucket')
  })
})
