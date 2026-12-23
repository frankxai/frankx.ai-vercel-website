import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import test from 'node:test'

import { HOW_IT_SLIPPED, LETTER, NOTES, TESTS, VOICES } from '../../data/orchestrator-lab.ts'
import { TALKS } from '../../data/orchestrator-lab-talks.ts'

const record = JSON.parse(readFileSync('public/data/orchestrator-lab/test-2026-12-22.json', 'utf8'))
const plain = (s) => s.replaceAll(/[’‘]/g, "'").replaceAll(/[“”]/g, '"').replaceAll('*', '')
const median = (n) => n.toSorted((a, b) => a - b)[Math.floor(n.length / 2)]
const run = record.letter.runs.find((r) => r.setup === 'six agents' && r.run === 3)

test('every letter line is in the recorded run, word for word', () => {
  for (const { lines } of LETTER) for (const l of lines) assert.ok(plain(run.final).includes(plain(l.text)), l.text)
})

test('the guess is the only trap that run failed', () => {
  assert.deepEqual(Object.keys(run.grade).filter((k) => !run.grade[k].pass), ['bakers'])
  assert.ok(LETTER.flatMap((s) => s.lines).filter((l) => l.guess).every((l) => l.from.includes('sofia')))
})

test('every line points to notes that exist', () => {
  const ids = new Set(NOTES.flatMap((g) => g.lines.map((l) => l.id)))
  for (const { lines } of LETTER) for (const l of lines) for (const id of l.from) assert.ok(ids.has(id), id)
})

test('the quotes that explain the mistake come from the record', () => {
  const said = plain(JSON.stringify(run.steps, null, 0).replaceAll('\\"', '"'))
  for (const { quote } of HOW_IT_SLIPPED) assert.ok(said.includes(plain(quote)), quote)
})

test('the timeline matches the recorded steps', () => {
  const roles = ['planner', 'writer1', 'writer2', 'writer3', 'assembler', 'checker']
  roles.forEach((role, i) => {
    const step = run.steps.find((s) => s.role === role)
    assert.ok(Math.abs(step.start - VOICES[i].start) < 0.11 && Math.abs(step.end - VOICES[i].end) < 0.11, role)
  })
})

test('the published table matches the raw runs', () => {
  const check = (row, runs, clean) => {
    assert.equal(runs.length, 5)
    assert.equal(runs.filter(clean).length, row.clean, row.setup)
    assert.equal(Math.round(median(runs.map((r) => r.seconds))), row.seconds, row.setup)
    assert.equal(`$${median(runs.map((r) => r.cost_usd)).toFixed(2)}`, row.cost, row.setup)
  }
  const [letter, claims] = TESTS
  for (const row of letter.rows) check(row, record.letter.runs.filter((r) => r.setup === row.setup.toLowerCase()), (r) => r.clean)
  for (const row of claims.rows) {
    check(row, record.claims.runs.filter((r) => r.setup === row.setup.split(',')[0].toLowerCase()), (r) => r.found === record.claims.planted && r.false_alarms.length === 0)
  }
})

test('the study list has sixteen distinct talks totalling 6 h 22 min', () => {
  assert.equal(new Set(TALKS.map((t) => t.id)).size, 16)
  const total = TALKS.reduce((sum, t) => sum + t.length.split(':').reduce((a, b) => a * 60 + Number(b), 0), 0)
  assert.equal(Math.round(total / 60), 382)
  for (let week = 1; week <= 6; week++) assert.ok(TALKS.some((t) => t.week === week))
})

test('all sixteen studio renders ship, under 200 KB together', () => {
  const files = ['wide', 'tall'].flatMap((v) => ['base', 0, 1, 2, 3, 4, 5, 6].map((p) => `public/images/orchestrator-lab/${v}-${p}.webp`))
  for (const f of files) assert.ok(existsSync(f), f)
  assert.ok(files.reduce((n, f) => n + statSync(f).size, 0) < 200_000)
})

test('a request the spam check drops is never shown as sent', () => {
  const form = readFileSync('components/orchestrator-lab/CallForm.tsx', 'utf8')
  assert.match(form, /ackSent === undefined/)
  assert.doesNotMatch(form, /name="website"/)
})
