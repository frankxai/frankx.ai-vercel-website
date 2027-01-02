import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import test from 'node:test'

import { JOBS, PARTS, PRACTICE, TRIALS, WEEKS, DIVISION, ROLES } from '../../data/orchestrator-lab.ts'
import { TALKS } from '../../data/orchestrator-lab-talks.ts'

const bench = JSON.parse(readFileSync('public/data/orchestrator-lab/benchmark-2026-12-22.json', 'utf8'))
const page = readFileSync('app/orchestrator-lab/page.tsx', 'utf8')

test('every setup a reader can switch to is in the published benchmark', () => {
  const [typed, noMemory, all] = bench.context.results.map((r) => `${r.accepted}/${r.runs}`)
  assert.deepEqual(Object.fromEntries(TRIALS.map((t) => [t.id, `${t.accepted}/${t.runs}`])), { all, memory: noMemory, request: typed })
})

test('a missing layer always lowers the measured result, and the words say the same number', () => {
  for (const t of TRIALS) assert.ok(t.says.startsWith(`${t.accepted} of ${t.runs} runs accepted`), t.id)
  for (const t of TRIALS) assert.equal(t.accepted < TRIALS[0].accepted, t.out.length > 0, t.id)
})

test('week four quotes the published run on sixty invoices', () => {
  const run = (setup) => bench.orchestration.sixtyInvoicesAtOnce.results.find((r) => r.setup === setup)
  const says = (setup) => `${run(setup).medianSeconds.toFixed(1)} seconds and $${run(setup).usdPerRun.toFixed(2)}`
  const { build } = WEEKS.find((w) => w.part === 'agents')
  assert.ok(build.includes(`four parallel agents took ${says('Split over four agents')} per run. One agent took ${says('One agent')}`))
  for (const s of ['Split over four agents', 'One agent']) assert.equal(run(s).accepted, run(s).runs)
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

test('every named engineering practice links to its public source', () => {
  assert.equal(new Set(PRACTICE.map((p) => p.href)).size, PRACTICE.length)
  for (const p of PRACTICE) assert.match(p.href, /^https:\/\/(www\.anthropic\.com|arxiv\.org|developers\.openai\.com|modelcontextprotocol\.io)/)
  assert.ok(page.includes('The Lab is independent of the organisations named.'))
})

test('headings name their subject instead of answering a slogan', () => {
  assert.ok(!page.includes('then='), 'no claim-and-comeback headings')
})

test('the approved price, dates and refund terms are on the page', () => {
  for (const line of [
    'Until 3 March you can leave for any reason and get all your money back',
    'You can leave for any reason until 3 March and receive a full refund.',
    'the system still does not pass by 26 March, you receive a full refund.',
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

test('both systems show the AI between a check before it and a check after it', () => {
  assert.deepEqual(DIVISION.map((d) => d.who), ['You', 'Software', 'AI', 'Software', 'You'])
  assert.deepEqual(ROLES.map((r) => r.who).sort(), ['AI', 'Software', 'You'])
  for (const job of JOBS) assert.ok(job.does && job.checks && job.keep, job.name)
})

test('the results in the comparison are the published ones', () => {
  const run = (setup) => bench.context.results.find((r) => r.setup === setup)
  const [none, noMemory, full] = [run('The request a user would type'), run('With the specification, without memory'), run('With the specification and memory')]
  assert.ok(page.includes(`${full.accepted} of ${full.runs} runs passed every check. Without the stored promise and the other facts, ${noMemory.accepted} of ${noMemory.runs} did.`))
  assert.ok(page.includes(`passed in ${none.accepted} of ${none.runs} runs`))
  assert.ok(page.includes('all 40 statements') && page.includes('24 were right, 8 were a matter of taste and 8 were wrong. Of the twelve shown first, two were wrong.'))
})
