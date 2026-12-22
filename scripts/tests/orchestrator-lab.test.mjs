import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import test from 'node:test'

import { EMAIL, JOBS, RESULTS, RUNS, WEEKS } from '../../data/orchestrator-lab.ts'
import { TALKS } from '../../data/orchestrator-lab-talks.ts'

const record = JSON.parse(readFileSync('public/data/orchestrator-lab/invoices-2026-12-22.json', 'utf8'))
const page = readFileSync('app/orchestrator-lab/page.tsx', 'utf8')
const flat = (s) => s.replaceAll(/\s+/g, ' ').trim()

test('the email on the page is in the recorded runs, word for word', () => {
  const said = record.results[0].failed.map(flat)
  const email = flat(`Subject: ${EMAIL.subject} ${EMAIL.body.map((p) => p.map((s) => s.text).join('')).join(' ')}`)
  assert.ok(said.some((f) => f.includes(email)))
  for (const reason of ['repeats nothing private', 'sets no deadline']) assert.ok(said.some((f) => f.includes(reason)), reason)
})

test('the published counts match the recorded runs', () => {
  assert.deepEqual(RESULTS.map((r) => r.right), record.results.map((r) => r.accepted))
  for (const r of record.results) assert.equal(r.runs, RUNS)
  assert.equal(RUNS, 6 * record.runsPerMonday)
})

test('six weeks and four jobs, each job with its photograph', () => {
  assert.deepEqual(WEEKS.map((w) => w.name), ['Direct', 'Remember', 'Equip', 'Orchestrate', 'Prove', 'Operate'])
  for (const j of JOBS) assert.ok(existsSync(`public/images/orchestrator-lab/job-${j.id}.webp`), j.id)
})

test('the approved price, dates and refund terms are on the page', () => {
  for (const line of [
    'Until 3 March you can leave for any reason and get all your money back',
    'we keep working on it with you until 26 March. If it does not pass then, you get all your money back.',
    '€1,490',
    'Six live Tuesdays, 18:00 to 19:30 in Amsterdam',
    'All times are Amsterdam time.',
    'The scenes on this page were made with AI. The photograph of Frank is real.',
  ]) assert.ok(page.includes(line), line)
})

test('the photographs stay light: under 110 KB each on a phone, 200 KB on a wide screen', () => {
  for (const n of ['desk-1', 'desk-2', 'desk-3', 'desk-4', 'late', 'canal']) {
    assert.ok(statSync(`public/images/orchestrator-lab/${n}-tall.webp`).size < 110_000, n)
    assert.ok(statSync(`public/images/orchestrator-lab/${n}-wide.webp`).size < 200_000, n)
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
