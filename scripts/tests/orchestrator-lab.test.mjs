import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import test from 'node:test'

import { CONTEXT, JOBS, QUOTES, SETUPS, WEEKS, decide } from '../../data/orchestrator-lab.ts'
import { TALKS } from '../../data/orchestrator-lab-talks.ts'

const bench = JSON.parse(readFileSync('public/data/orchestrator-lab/benchmark-2026-12-22.json', 'utf8'))
const page = readFileSync('app/orchestrator-lab/page.tsx', 'utf8')

test('both charts show the published benchmark', () => {
  assert.deepEqual(CONTEXT.map((c) => [c.accepted, c.runs]), bench.context.results.map((r) => [r.accepted, r.runs]))
  assert.deepEqual(
    SETUPS.map((c) => [c.setup, c.accepted, c.runs, c.seconds, c.usd]),
    bench.orchestration.sixtyInvoicesAtOnce.results.map((r) => [r.setup, r.accepted, r.runs, r.medianSeconds, r.usdPerRun]),
  )
})

test('the first screen runs a real rule', () => {
  const at = (limit) => QUOTES.map((q) => decide(q, limit))
  assert.equal(at(0).filter((v) => v === 'needs-you').length, 3)
  assert.deepEqual(at(10), ['needs-you', 'ready', 'ready', 'needs-you', 'ask-customer'])
  assert.equal(at(20).filter((v) => v === 'needs-you').length, 0)
  for (const limit of [0, 10, 25]) assert.equal(decide({ discount: 0, dated: false }, limit), 'ask-customer')
})

test('the headlines match the published benchmark', () => {
  const [typed, , memory] = bench.context.results
  assert.deepEqual([typed.accepted, memory.accepted, memory.runs], [0, 18, 18])
  assert.match(page, /0 out of 18[\s\S]*18 out of&nbsp;18/)
  const split = bench.orchestration.sixtyInvoicesAtOnce.results.find((r) => r.setup === 'Split over four agents')
  assert.deepEqual([Math.round(split.medianSeconds), Math.round(split.usdPerRun * 100)], [10, 10])
  assert.match(page, /10 seconds\.<[\s\S]*10 cents\./)
})

test('six weeks, each with one cited paper', () => {
  assert.deepEqual(WEEKS.map((w) => w.date), ['2 February', '9 February', '16 February', '23 February', '2 March', '9 March'])
  for (const w of WEEKS) assert.match(w.finding.href, /^https:\/\/arxiv\.org\/abs\/\d{4}\.\d{5}$/)
  assert.equal(JOBS.length, 6)
  assert.equal(new Set(WEEKS.map((w) => w.finding.href)).size, 6)
})

test('the approved price, dates and refund terms are on the page', () => {
  for (const line of [
    'Until 3 March you can leave for any reason and get all your money back',
    'we keep working on it with you until 26 March. If it does not pass then, you get all your money back.',
    '€1,490',
    'Tuesdays, 18:00 to 19:30 Amsterdam time',
    'All times are Amsterdam time.',
  ]) assert.ok(page.includes(line), line)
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
