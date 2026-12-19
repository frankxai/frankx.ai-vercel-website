import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CHECKS, LENSES } from '../../lib/agent-ready-method/method.ts'
import { scoreAssessment, recommendPath, stageFor } from '../../lib/agent-ready-method/score.ts'
import { SAMPLE_ANSWERS } from '../../lib/agent-ready-method/sample.ts'

test('five lenses with four checks each and unique ids', () => {
  assert.equal(LENSES.length, 5)
  for (const l of LENSES) assert.equal(CHECKS.filter((c) => c.lens === l.id).length, 4)
  assert.equal(new Set(CHECKS.map((c) => c.id)).size, 20)
})

test('every check carries a concrete 30-day move', () => {
  for (const c of CHECKS) assert.ok(c.move.length > 30, c.id)
})

test('weakest lens holds the overall stage back', () => {
  const answers = Object.fromEntries(CHECKS.map((c) => [c.id, { score: c.lens === 'leadership' ? 1 : 5, evidence: 'stated' }]))
  const r = scoreAssessment(answers, 'team')
  assert.equal(r.overall, 2) // mean 4.2, capped at weakest (1) + 1
  assert.equal(r.stage, 'Fluency')
  assert.equal(r.constraints[0].check.lens, 'leadership')
})

test('a lens with fewer than half its checks answered is not assessed', () => {
  const r = scoreAssessment({ 'web-discovery': { score: 5, evidence: 'observed' } })
  assert.equal(r.lenses.find((l) => l.lens === 'website').score, null)
  assert.equal(r.confidenceLabel, 'Low')
  assert.equal(r.unknowns.length, 19)
})

test('unknown answers do not count as zero but are listed', () => {
  const r = scoreAssessment(SAMPLE_ANSWERS, 'team')
  assert.ok(r.unknowns.some((c) => c.id === 'ld-investment'))
  assert.equal(r.lenses.find((l) => l.lens === 'leadership').answered, 3)
})

test('sample report: stage, constraints, path', () => {
  const r = scoreAssessment(SAMPLE_ANSWERS, 'team')
  assert.equal(r.stage, 'Fluency')
  assert.equal(r.overall, 2.3)
  assert.equal(r.constraints[0].check.id, 'ld-rules')
  assert.equal(r.path, 'team-assessment')
  assert.equal(r.confidence, 0.2)
  assert.equal(r.confidenceLabel, 'Medium')
})

test('path follows stage and size', () => {
  assert.equal(recommendPath(1.5, 'enterprise'), 'free-start')
  assert.equal(recommendPath(2.5, 'solo'), 'private-session')
  assert.equal(recommendPath(3, 'team'), 'team-assessment')
  assert.equal(recommendPath(4.2, 'small'), 'sprint')
  assert.equal(stageFor(0), 'Not started')
  assert.equal(stageFor(5), 'Excellence')
})
