import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  BUSINESS_ARCHETYPES,
  FOUNDER_PHASES,
  computeFounderRecommendation,
} from '../../lib/ai-architecture/founder-stack-data.ts'
import { buildPlannerExportArtifacts } from '../../lib/ai-architecture/founder-stack-artifacts.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..', '..')

describe('FrankX Founder Stack Planner & Pillar Guide', () => {
  it('computes valid recommendations across all 6 business types, 4 phases, and 2 funding tracks', () => {
    for (const archetype of BUSINESS_ARCHETYPES) {
      for (const phase of FOUNDER_PHASES) {
        for (const fundingTrack of ['bootstrapped-zero-eq', 'partner-or-vc']) {
          const rec = computeFounderRecommendation({
            businessType: archetype.id,
            phaseId: phase.id,
            fundingTrack,
          })
          assert.equal(rec.archetype.id, archetype.id)
          assert.equal(rec.phase.id, phase.id)
          assert.ok(rec.recommendedCredits.length >= 6)
          assert.equal(rec.stackLayers.length, 5)
          assert.ok(rec.monthlySavingsUsdVsPaas >= 0)
          assert.ok(rec.ninetyDayChecklist.length >= 4)

          const artifacts = buildPlannerExportArtifacts(rec)
          assert.equal(artifacts.length, 3)
          assert.match(artifacts[0].content, /litellm:/)
          assert.match(artifacts[1].content, /model_list:/)
          assert.match(artifacts[2].content, /90-day execution checklist/)
        }
      }
    }
  })

  it('keeps VC-gated credits out of bootstrapped recommendations and restricts Vultr OSS strictly to OSS devtools', () => {
    const bootstrappedSaas = computeFounderRecommendation({
      businessType: 'ai-saas',
      phaseId: 'phase-1-credits',
      fundingTrack: 'bootstrapped-zero-eq',
    })
    assert.ok(bootstrappedSaas.recommendedCredits.every((c) => c.tier === 'no-vc'))

    const fundedSaas = computeFounderRecommendation({
      businessType: 'ai-saas',
      phaseId: 'phase-1-credits',
      fundingTrack: 'partner-or-vc',
    })
    assert.ok(fundedSaas.recommendedCredits.every((c) => c.id !== 'vultr-oss'))

    const oss = computeFounderRecommendation({
      businessType: 'oss-devtools',
      phaseId: 'phase-1-credits',
      fundingTrack: 'bootstrapped-zero-eq',
    })
    assert.ok(oss.recommendedCredits.some((c) => c.id === 'vultr-oss'))

    const evalPhase1 = computeFounderRecommendation({
      businessType: 'eval-lab',
      phaseId: 'phase-1-credits',
      fundingTrack: 'bootstrapped-zero-eq',
    })
    const saasPhase1 = computeFounderRecommendation({
      businessType: 'ai-saas',
      phaseId: 'phase-1-credits',
      fundingTrack: 'bootstrapped-zero-eq',
    })
    assert.ok(evalPhase1.phase.hetznerPermanentMonthlyEur > saasPhase1.phase.hetznerPermanentMonthlyEur)
  })

  it('verifies pillar guide MDX and planner UI have valid metadata, zero opacity:0 SSR traps, and zero private-repo links', () => {
    const mdxPath = path.join(ROOT, 'content/blog/sovereign-ai-founder-infrastructure-guide-2026.mdx')
    assert.equal(fs.existsSync(mdxPath), true)
    const content = fs.readFileSync(mdxPath, 'utf8')
    assert.match(content, /title: "The sovereign AI founder infrastructure & startup credits playbook \(2026\)"/)
    assert.match(content, /image: "\/images\/blog\/editorial\/headers\/sovereign-ai-founder-infrastructure-guide-2026-hero\.jpg"/)
    const heroImgPath = path.join(ROOT, 'public/images/blog/editorial/headers/sovereign-ai-founder-infrastructure-guide-2026-hero.jpg')
    assert.equal(fs.existsSync(heroImgPath), true)
    assert.ok(fs.statSync(heroImgPath).size < 2_000_000)
    assert.doesNotMatch(content, /github\.com\/frankxai\/starlight-sovereign-box/)

    for (const rel of [
      'app/ai-architecture/founder-stack-planner/page.tsx',
      'app/ai-architecture/founder-stack-planner/FounderStackPlannerClient.tsx',
      'app/ai-architecture/founder-stack-planner/TopologyDiagram.tsx',
    ]) {
      const ui = fs.readFileSync(path.join(ROOT, rel), 'utf8')
      assert.doesNotMatch(ui, /opacity-0|opacity:\s*0/)
      assert.doesNotMatch(ui, /github\.com\/frankxai\/starlight-sovereign-box/)
    }
  })
})
