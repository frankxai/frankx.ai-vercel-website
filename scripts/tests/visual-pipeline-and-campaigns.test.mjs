import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, test } from 'node:test'
import { compileAdCampaignPacks } from '../../lib/experiments/ad-campaign-compiler.ts'
import {
  estimatePreviewCloudSavings,
  routeEdgeFunnelRequest,
} from '../../lib/experiments/cloudflare-edge-router.ts'
import {
  computeRollbackPatch,
  resolveR2AssetUrl,
  validateVisualPipelineManifest,
} from '../../lib/visual/pipeline-manifest.ts'

const ROOT = process.cwd()
const CATALOG = JSON.parse(readFileSync(join(ROOT, 'data', 'funnel-experiments.json'), 'utf8'))
const MANIFEST = JSON.parse(
  readFileSync(join(ROOT, 'data', 'visual-pipeline-manifests.json'), 'utf8'),
)

describe('Visual pipeline manifest, ad campaign compiler & Cloudflare edge router', () => {
  test('committed visual manifest validates with 100% referential integrity against funnel catalog', () => {
    validateVisualPipelineManifest(MANIFEST, CATALOG)
    const url = resolveR2AssetUrl(MANIFEST, 'v2@2026-12-04-eval-focus', 960)
    assert.ok(url.startsWith('https://media.frankx.ai/frankx/'))
    assert.ok(url.includes('?w=960'))
  })

  test('validateVisualPipelineManifest fails closed on invalid checksums, missing revisions, and ungated Higgsfield assets', () => {
    const missing = structuredClone(MANIFEST)
    missing.entries = missing.entries.filter((e) => e.revisionId !== 'v2@2026-12-04-eval-focus')
    assert.throws(
      () => validateVisualPipelineManifest(missing, CATALOG),
      /unregistered visualRevision/i,
    )

    const badSha = structuredClone(MANIFEST)
    badSha.entries[0].sha256 = 'not-a-sha'
    assert.throws(() => validateVisualPipelineManifest(badSha), /64-char lowercase sha256/)

    const ungatedHf = structuredClone(MANIFEST)
    ungatedHf.entries[0].originTool = 'higgsfield-plan-gated'
    ungatedHf.entries[0].higgsfieldPlanId = null
    assert.throws(() => validateVisualPipelineManifest(ungatedHf), /Higgsfield gate violation/)

    const rollback = computeRollbackPatch(MANIFEST, 'v2@2026-12-05-arch-mcp-gate')
    assert.equal(rollback.fromRevision, 'v2@2026-12-05-arch-mcp-gate')
    assert.equal(rollback.toRevision, 'v1@2026-12-04-arch-s1')
    assert.ok(rollback.oneLineJsonDiff.includes('- "visualRevision": "v2@2026-12-05-arch-mcp-gate"'))
  })

  test('compileAdCampaignPacks produces Doctrine 0 Meta/Google/ChatGPT assets within channel length limits', () => {
    const pack = compileAdCampaignPacks(CATALOG, MANIFEST)
    assert.equal(pack.governance.spendExecution, false)
    assert.equal(pack.metaAds.length, 3)
    assert.equal(pack.googleAds.length, 3)
    assert.equal(pack.chatgptCards.length, 3)

    for (const row of pack.googleAds) {
      for (const headline of row.headlines) {
        assert.ok(headline.length > 0 && headline.length <= 30, `Headline too long: ${headline}`)
      }
      for (const desc of row.descriptions) {
        assert.ok(desc.length > 0 && desc.length <= 90, `Description too long: ${desc}`)
      }
      assert.ok(row.finalUrl.includes('utm_source=google'))
      assert.ok(row.finalUrl.includes('utm_medium=paid_search'))
    }

    for (const meta of pack.metaAds) {
      assert.ok(meta.destinationUrl.includes('utm_source=meta'))
      assert.ok(meta.destinationUrl.includes('utm_medium=paid_social'))
    }

    for (const gpt of pack.chatgptCards) {
      assert.equal(gpt.targetQueries.length, 3)
      assert.ok(gpt.destinationUrl.includes('utm_source=chatgpt'))
      assert.ok(gpt.destinationUrl.includes('utm_medium=ai_ad'))
    }
  })

  test('routeEdgeFunnelRequest honors sticky cookies, manual overrides, ad match, and estimates preview savings', () => {
    const manual = routeEdgeFunnelRequest(
      'https://frankx.ai/for/architects?v=challenger-mcp-gate',
      null,
      CATALOG,
    )
    assert.equal(manual.matched, true)
    assert.equal(manual.resolved?.variant.id, 'challenger-mcp-gate')
    assert.equal(manual.responseHeaders['X-FrankX-Funnel-Variant'], 'challenger-mcp-gate')

    const sticky = routeEdgeFunnelRequest(
      'https://frankx.ai/for/forward-deployed-engineers',
      'fx_exp_exp-fde-landing-v1=challenger-eval-gate',
      CATALOG,
    )
    assert.equal(sticky.resolved?.variant.id, 'challenger-eval-gate')

    const adOverride = routeEdgeFunnelRequest(
      'https://frankx.ai/for/architects?utm_source=google&utm_medium=paid_search',
      'fx_exp_exp-architects-ladder-v1=control-s1',
      CATALOG,
    )
    assert.equal(adOverride.resolved?.channel, 'google')
    assert.equal(adOverride.resolved?.variant.id, 'challenger-mcp-gate')

    const econ = estimatePreviewCloudSavings({
      monthlyPrs: 120,
      avgRepoMediaMb: 1945.5,
      monthlyMediaViews: 250000,
      avgAssetKb: 380,
    })
    assert.ok(econ.zeroEgressGb > 0)
    assert.ok(econ.estimatedMonthlySavingsUsd > 0)
  })
})
