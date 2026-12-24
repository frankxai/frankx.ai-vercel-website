import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import test from 'node:test'

import { JOBS, PARTS, TRIALS, WEEKS } from '../../data/orchestrator-lab.ts'
import { TALKS } from '../../data/orchestrator-lab-talks.ts'

const bench = JSON.parse(readFileSync('public/data/orchestrator-lab/benchmark-2026-12-22.json', 'utf8'))
const page = readFileSync('app/orchestrator-lab/page.tsx', 'utf8')

test('every setup a reader can switch to is in the published benchmark', () => {
  const context = bench.context.results.map((r) => `${r.accepted}/${r.runs}`)
  const [typed, noMemory, all, noFiles] = context
  const shown = Object.fromEntries(TRIALS.map((t) => [t.id, `${t.accepted}/${t.runs}`]))
  const sixty = Object.fromEntries(bench.orchestration.sixtyInvoicesAtOnce.results.map((r) => [r.setup, r]))
  assert.deepEqual(shown, {
    all, memory: noMemory, files: noFiles, request: typed,
    four: `${sixty['Split over four agents'].accepted}/${sixty['Split over four agents'].runs}`,
    checked: `${sixty['One agent and a checker'].accepted}/${sixty['One agent and a checker'].runs}`,
  })
  const say = (id) => TRIALS.find((t) => t.id === id).text
  const cents = (setup) => Math.round(sixty[setup].usdPerRun * 100)
  const seconds = (setup) => Math.round(sixty[setup].medianSeconds)
  assert.ok(say('four').includes(`${seconds('Split over four agents')} seconds and ${cents('Split over four agents')} cents. One agent needed ${seconds('One agent')} seconds and ${cents('One agent')} cents`))
  assert.ok(say('checked').includes(`cost ${cents('One agent and a checker')} cents where one agent cost ${cents('One agent')}`))
})

test('the drawing has one part for each week', () => {
  assert.deepEqual(PARTS.map((p) => p.id).sort(), WEEKS.map((w) => w.part).sort())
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
