import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { FLAGSHIP_CASE_STUDIES } from '../../data/ai-architecture/case-studies/index.ts'
import { validateApprovedClaims } from '../check-research-publication.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const NODE_W = 166
const NODE_H = 66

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

function rectsOverlap(a, b, pad = 0) {
  return (
    a.x1 - pad < b.x2 &&
    a.x2 + pad > b.x1 &&
    a.y1 - pad < b.y2 &&
    a.y2 + pad > b.y1
  )
}

function computeEdgePillRect(edge, nodeMap) {
  const from = nodeMap.get(edge.from)
  const to = nodeMap.get(edge.to)
  const dx = to.x - from.x
  const dy = to.y - from.y
  const horizontal = Math.abs(dx) >= Math.abs(dy)
  const x1 = horizontal ? from.x + (dx >= 0 ? NODE_W / 2 : -NODE_W / 2) : from.x
  const y1 = horizontal ? from.y : from.y + (dy >= 0 ? NODE_H / 2 : -NODE_H / 2)
  const x2 = horizontal ? to.x + (dx >= 0 ? -NODE_W / 2 : NODE_W / 2) : to.x
  const y2 = horizontal ? to.y : to.y + (dy >= 0 ? -NODE_H / 2 : NODE_H / 2)
  const offset = edge.curveOffset ?? (edge.semantics === 'retry' ? -42 : 0)
  const cx = (x1 + x2) / 2 + (horizontal ? 0 : offset)
  const cy = (y1 + y2) / 2 + (horizontal ? offset : 0)
  const mx = (offset !== 0 ? 0.25 * x1 + 0.5 * cx + 0.25 * x2 : (x1 + x2) / 2) + (edge.labelOffset?.dx ?? 0)
  const my = (offset !== 0 ? 0.25 * y1 + 0.5 * cy + 0.25 * y2 : (y1 + y2) / 2) + (edge.labelOffset?.dy ?? 0)
  const pillW = Math.min(148, edge.op.length * 6.4 + 16)
  return { x1: mx - pillW / 2, y1: my - 9.5, x2: mx + pillW / 2, y2: my + 9.5 }
}

test('contains all five case studies with unique slugs, numbers, and required evidence sections', () => {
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

test('all five diagrams have zero node overlap, zero pill-node collision, and stay inside viewBox', () => {
  for (const study of FLAGSHIP_CASE_STUDIES) {
    const { spec } = study
    const nodeMap = new Map(spec.nodes.map((n) => [n.id, n]))
    const nodeRects = spec.nodes.map((n) => ({
      id: n.id,
      x1: n.x - NODE_W / 2,
      y1: n.y - NODE_H / 2,
      x2: n.x + NODE_W / 2,
      y2: n.y + NODE_H / 2,
    }))
    for (const nr of nodeRects) {
      assert.ok(
        nr.x1 >= 0 && nr.y1 >= 0 && nr.x2 <= spec.viewBox.width && nr.y2 <= spec.viewBox.height,
        `${study.slug} node ${nr.id} escapes viewBox`,
      )
    }
    for (let i = 0; i < nodeRects.length; i += 1) {
      for (let j = i + 1; j < nodeRects.length; j += 1) {
        assert.equal(rectsOverlap(nodeRects[i], nodeRects[j]), false, `${study.slug} nodes ${nodeRects[i].id} and ${nodeRects[j].id} overlap`)
      }
    }
    for (const b of spec.boundaries) {
      assert.ok(
        b.label.length * 6.5 + 24 <= b.width,
        `${study.slug} boundary ${b.id} label "${b.label}" crowds width ${b.width}`,
      )
    }
    const pillRects = spec.edges.map((e) => ({ id: e.id, ...computeEdgePillRect(e, nodeMap) }))
    for (const pr of pillRects) {
      assert.ok(
        pr.x1 >= 0 && pr.y1 >= 0 && pr.x2 <= spec.viewBox.width && pr.y2 <= spec.viewBox.height,
        `${study.slug} edge pill ${pr.id} escapes viewBox`,
      )
      for (const nr of nodeRects) {
        assert.equal(
          rectsOverlap(pr, nr, 4),
          false,
          `${study.slug} edge pill ${pr.id} overlaps or crowds node ${nr.id}`,
        )
      }
    }
    for (let i = 0; i < pillRects.length; i += 1) {
      for (let j = i + 1; j < pillRects.length; j += 1) {
        assert.equal(
          rectsOverlap(pillRects[i], pillRects[j], 2),
          false,
          `${study.slug} edge pills ${pillRects[i].id} and ${pillRects[j].id} overlap`,
        )
      }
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
  const detailPage = fs.readFileSync(path.join(ROOT, 'app/ai-architecture/case-studies/[slug]/page.tsx'), 'utf8')
  assert.equal(/creativecommons\.org\/licenses\/by/i.test(detailPage), false, 'unapproved CC BY license must not be declared')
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
