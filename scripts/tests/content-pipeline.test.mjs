import assert from 'node:assert/strict'
import { mkdtemp, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { buildCalendar } from '../content-pipeline/calendar.mjs'
import { buildDeterministicDraft, renderMdx } from '../content-pipeline/draft.mjs'
import { runQualityGate } from '../content-pipeline/quality-gate.mjs'

test('the 30-day calendar starts on 2027-01-04 and covers five clusters', () => {
  const calendar = buildCalendar()
  assert.equal(calendar.length, 30)
  assert.equal(calendar[0].plannedDate, '2027-01-04')
  assert.equal(calendar[29].plannedDate, '2027-02-02')
  assert.equal(new Set(calendar.map((topic) => topic.cluster)).size, 5)
  assert.equal(new Set(calendar.map((topic) => topic.slug)).size, 30)
})

test('a deterministic draft passes the quality gate', () => {
  const topic = buildCalendar()[0]
  const mdx = renderMdx(buildDeterministicDraft(topic))
  const gate = runQualityGate({ mdx })
  assert.equal(gate.pass, true, gate.failures.join('; '))
  assert.ok(gate.wordCount >= 800)
})

test('the quality gate holds a first-person draft', () => {
  const topic = buildCalendar()[0]
  const draft = buildDeterministicDraft(topic)
  draft.content += '\n\nI think this is ready.'
  const gate = runQualityGate({ mdx: renderMdx(draft) })
  assert.equal(gate.pass, false)
  assert.ok(gate.failures.some((item) => item.includes('first person')))
})

test('dry-run source refuses to publish', async () => {
  const src = await readFile('scripts/content-pipeline/dry-run.mjs', 'utf8')
  assert.match(src, /dry-run refuses --publish/)
  assert.match(src, /published: false/)
})
