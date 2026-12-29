import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'

import {
  AREAS, TOTAL_CHECKS, WORKED_EXAMPLE, answeredCount, areaStatus, blankTemplate, findings, reviewSummary, reviewToMarkdown,
} from '../../lib/resources/architecture-review.ts'
import {
  AMBITIONS, BACKGROUNDS, CAPABILITIES, PROOFS, buildPlan, planSummary, planToMarkdown, rankCapabilities,
} from '../../lib/resources/career-navigator.ts'
import { MAX_CONTEXT_CHARS } from '../../lib/sessions/context.ts'

const every = Object.keys(BACKGROUNDS).flatMap((b) => Object.keys(AMBITIONS).map((a) => [b, a]))

test('every start and goal gives three priorities, one project, four weeks and 3 to 5 resources', () => {
  for (const [b, a] of every) {
    for (const answers of [{}, Object.fromEntries(Object.keys(PROOFS).map((p) => [p, 'yes'])), { eval: 'no', code: 'partly' }]) {
      const plan = buildPlan(b, a, answers)
      assert.equal(new Set([...plan.priorities, ...plan.later]).size, Object.keys(CAPABILITIES).length)
      assert.equal(plan.priorities.length, 3)
      assert.equal(plan.weeks.length, 4)
      assert.ok(plan.resources.length >= 3 && plan.resources.length <= 5, `${b} to ${a}: ${plan.resources.length} resources`)
      const text = planToMarkdown(plan, '29 December 2026')
      assert.doesNotMatch(text, /undefined|\[object/)
      assert.ok(planSummary(plan).length <= MAX_CONTEXT_CHARS)
    }
  }
})

test('proof you already have moves that capability down', () => {
  assert.equal(rankCapabilities('software-engineer', 'forward-deployed-engineer', {})[0], 'evaluation')
  const after = rankCapabilities('software-engineer', 'forward-deployed-engineer', { eval: 'yes' })
  assert.ok(after.indexOf('evaluation') > 2)
})

test('a background counts as a head start', () => {
  assert.ok(rankCapabilities('software-engineer', 'forward-deployed-engineer').indexOf('discovery') < 3)
  assert.ok(rankCapabilities('solution-engineer', 'forward-deployed-engineer').indexOf('discovery') > 2)
})

test('the review covers nine areas with two checks each', () => {
  assert.equal(AREAS.length, 9)
  assert.equal(TOTAL_CHECKS, 18)
  const ids = AREAS.flatMap((a) => a.checks.map((c) => c.id))
  assert.equal(new Set(ids).size, 18)
  assert.deepEqual(Object.keys(WORKED_EXAMPLE.answers).sort(), [...ids].sort())
})

test('gaps are ordered by urgency, and missing comes before partly', () => {
  const list = findings(WORKED_EXAMPLE.answers)
  for (let i = 1; i < list.length; i++) {
    assert.ok(list[i - 1].weight >= list[i].weight)
    if (list[i - 1].weight === list[i].weight) assert.ok(!(list[i - 1].answer === 'partly' && list[i].answer === 'missing'))
  }
  assert.deepEqual(findings({}), [])
})

test('an unanswered area is never shown as finished', () => {
  assert.equal(areaStatus(AREAS[0], {}), 'open')
  assert.equal(areaStatus(AREAS[0], { 'objective-baseline': 'shown' }), 'open')
  assert.equal(areaStatus(AREAS[0], { 'objective-baseline': 'shown', 'objective-stop': 'missing' }), 'gap')
  assert.equal(areaStatus(AREAS[0], { 'objective-baseline': 'na', 'objective-stop': 'na' }), 'na')
})

test('reports carry their limits, and the example says it is fictional', () => {
  const example = reviewToMarkdown({ ...WORKED_EXAMPLE, example: true }, '29 December 2026')
  assert.match(example, /fictional/)
  for (const text of [example, blankTemplate()]) {
    assert.match(text, /What this review cannot tell you/)
    assert.doesNotMatch(text, /undefined/)
  }
  assert.equal(answeredCount({}), 0)
  assert.match(blankTemplate(), /0 of 18 checks answered/)
  assert.ok(reviewSummary('x'.repeat(120), WORKED_EXAMPLE.answers).length <= MAX_CONTEXT_CHARS)
})

test('the media specs match what the tools produce', () => {
  const spec = (id) => JSON.parse(readFileSync(new URL(`../../content/resource-media/${id}.json`, import.meta.url), 'utf8'))
  assert.deepEqual(
    spec('career-navigator').sheet.rows.map((r) => r[1]),
    rankCapabilities('cloud-architect', 'applied-ai-architect').slice(0, 3).map((id) => CAPABILITIES[id].label),
  )
  assert.deepEqual(
    spec('architecture-review').sheet.rows.map((r) => r[1]),
    findings(WORKED_EXAMPLE.answers).slice(0, 3).map((f) => f.area),
  )
  for (const file of readdirSync(new URL('../../content/resource-media/', import.meta.url))) {
    const id = file.replace('.json', '')
    for (const kind of ['cover', 'social'])
      assert.ok(existsSync(new URL(`../../public/images/resources/${id}-${kind}.png`, import.meta.url)))
  }
})
