import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { createWorksheet, compare, decisionRecord } from '../../lib/search-intelligence/keyword-lab.ts'

test('empty reports remain unknown and cannot produce a ranking', () => {
  const blank = createWorksheet()
  assert.deepEqual(compare(blank).coverage, [0, 0])
  assert.deepEqual(compare(blank).leaders, [])
  assert.equal(decisionRecord(blank, false).comparable, false)
})

test('practice case preserves observed zero and a missing row', () => {
  const sheet = createWorksheet(true)
  const result = compare(sheet)
  assert.deepEqual(result.coverage, [3, 2])
  assert.deepEqual(result.paired, [0, 1])
  assert.deepEqual(result.leaders, [['SEO brief template'], ['SEO brief example']])
  const record = decisionRecord(sheet, true)
  assert.equal(record.kind, 'synthetic_exercise')
  assert.equal(record.reports[0].estimates['how to write an SEO brief'], 0)
  assert.equal(record.reports[1].estimates['how to write an SEO brief'], null)
  assert.equal(record.reports[1].changesBaseline, true)
  assert.equal(record.paidRequests, 0)
  assert.equal(record.publicationAuthorized, false)
})

test('comparison requires aligned sources and at least two matched rows', () => {
  for (const change of [{ confirmed: false }, { month: '2026-13' }, { sources: [' ', 'b'] },
    { volumes: [['', '', '1'], ['2', '3', '4']] }]) {
    const result = compare({ ...createWorksheet(true), ...change })
    assert.deepEqual(result.leaders, [])
    assert.equal(result.ready, false)
  }
})

test('ties survive and unmatched extremes cannot lead', () => {
  const sheet = createWorksheet(true)
  sheet.volumes = [['2', '2', '800'], ['0', '0', '']]
  const { leaders } = compare(sheet)
  assert.equal(leaders[0].length, 2)
  assert.deepEqual(leaders[0], leaders[1])
})

test('invalid inputs and a combined review over 15 minutes block export', () => {
  for (const invalid of ['-1', '3.2', '1e4', '9007199254740992']) {
    const sheet = createWorksheet(true)
    sheet.volumes[0][0] = invalid
    assert.equal(decisionRecord(sheet, false), null)
  }
  const sheet = createWorksheet(true)
  sheet.minutes = ['9', '7']
  assert.equal(decisionRecord(sheet, true), null)
  sheet.minutes = ['8', '7']
  assert.ok(decisionRecord(sheet, true))
})

test('skill downloads contain local-only instructions, prompts and acceptance examples', () => {
  for (const name of ['search-page-decision', 'compare-keyword-exports', 'audit-ai-citations', 'review-affiliate-placement']) {
    const doc = readFileSync(new URL('../../public/skills/' + name + '/SKILL.md', import.meta.url), 'utf8')
    for (const term of ['name: ' + name, 'No network', '## Prompt', '## Acceptance example']) assert.ok(doc.includes(term))
  }
})
