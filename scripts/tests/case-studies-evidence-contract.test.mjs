import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { FLAGSHIP_CASE_STUDIES } from '../../data/ai-architecture/case-studies/index.ts'
import { validateApprovedClaims } from '../check-research-publication.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')

const FORBIDDEN_PATTERNS = [
  /\bAER\s+GmbH\b/i,
  /\bPV[- ]Lager\b/i,
  /\bRIAL\b/,
  /\bFrank\s+Boughen\b/i,
  /\bSTELLAR\b/,
  /\bworks?\s+at\s+Oracle\b/i,
  /\bcurrently\s+at\s+Oracle\b/i,
  /\bdelve\b/i,
  /\bunleash\b/i,
  /\brevolutionary\b/i,
  /\bgame[- ]changing\b/i,
  /\btapestry\b/i,
]

test('contains all five flagship case studies with unique slugs, numbers, and required evidence sections', () => {
  assert.equal(FLAGSHIP_CASE_STUDIES.length, 5)
  const slugs = new Set(FLAGSHIP_CASE_STUDIES.map((s) => s.slug))
  const numbers = new Set(FLAGSHIP_CASE_STUDIES.map((s) => s.number))
  assert.equal(slugs.size, 5)
  assert.equal(numbers.size, 5)

  for (const study of FLAGSHIP_CASE_STUDIES) {
    assert.ok(['research', 'prototype', 'synthetic', 'production'].includes(study.maturity), `invalid maturity on ${study.slug}`)
    assert.notEqual(study.maturity, 'production', `${study.slug} must not claim unverified production deployment`)
    assert.ok(study.leadSummary.length >= 120, `${study.slug} leadSummary too short`)
    assert.ok(study.evidenceRefs.length >= 2, `${study.slug} needs >=2 evidence refs`)
    assert.ok(study.spec.measurements.length >= 2, `${study.slug} needs >=2 measurements`)
    assert.ok(study.spec.scenarios.length >= 2, `${study.slug} needs >=2 interactive scenarios`)

    for (const [key, section] of Object.entries(study.sections)) {
      const body = [section.summary, ...section.paragraphs].join(' ')
      assert.ok(body.length >= 80, `${study.slug}.${key} must be >=80 chars`)
    }
    for (const m of study.spec.measurements) {
      assert.ok(m.sourceRef && m.limits, `${study.slug} measurement ${m.id} missing sourceRef or limits`)
    }
  }
})

test('case study content and exported artifacts contain zero confidential or banned terms', () => {
  for (const study of FLAGSHIP_CASE_STUDIES) {
    const serialized = JSON.stringify(study)
    for (const re of FORBIDDEN_PATTERNS) {
      assert.equal(re.test(serialized), false, `${study.slug} matched forbidden pattern ${re}`)
    }
  }
})

test('exported ArchitectureSpec JSON, static SVG, and VIS provenance sidecars exist for every study', () => {
  for (const study of FLAGSHIP_CASE_STUDIES) {
    const specPath = path.join(ROOT, 'public', 'data', 'ai-architecture', 'case-studies', `${study.slug}.spec.json`)
    const svgPath = path.join(ROOT, 'public', 'images', 'ai-architecture', 'case-studies', `${study.slug}.svg`)
    const provPath = `${svgPath}.vis.provenance.json`
    assert.equal(fs.existsSync(specPath), true, `missing ${specPath}`)
    assert.equal(fs.existsSync(svgPath), true, `missing ${svgPath}`)
    assert.equal(fs.existsSync(provPath), true, `missing ${provPath}`)

    const prov = JSON.parse(fs.readFileSync(provPath, 'utf8'))
    assert.equal(prov.ai_image_model_used, null)
    assert.equal(prov.rights_status, 'owned')
    assert.match(prov.sha256, /^[0-9a-f]{64}$/)
  }
})

test('data/research/approved-claims.json remains empty and fail-closed', () => {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/research/approved-claims.json'), 'utf8'))
  assert.deepEqual(raw.claims, [])
  assert.deepEqual(validateApprovedClaims(raw), [])
})
