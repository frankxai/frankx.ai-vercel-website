import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'

import { PAYBACK_EXAMPLE, payback } from '../../lib/resource-studio/payback.ts'
import { LETTERS, passMark as letterMark } from '../../lib/resource-studio/letter.ts'
import { MAX_CONTEXT_CHARS } from '../../lib/sessions/context.ts'
import { CASES, EXAMPLE_CASES, EXAMPLE_MONTHS, EXAMPLE_WORK, MONTHS, passMark, read, score, spread, summary } from '../../lib/twenty-cases/test.ts'
import { LINES, OPTIONS, REPORT, REQUESTS, sumFor } from '../../lib/twenty-cases/sprint.ts'

const usable = { result: 'usable' }
const rewrite = { result: 'rewrite', cause: 'Ignored a rule' }
const damage = { result: 'damage' }
const run = (u, r = 0, d = 0) => [...Array(u).fill(usable), ...Array(r).fill(rewrite), ...Array(d).fill(damage)]
const at = (cases, months = 24) => score(cases, EXAMPLE_WORK, months)

test('the example is the same company as the payback calculator', () => {
  const { usable: _, ...work } = PAYBACK_EXAMPLE
  assert.deepEqual(EXAMPLE_WORK, work)
})

test('the pass mark is the payback sum solved the other way round', () => {
  for (const months of MONTHS) {
    const { share, need } = passMark(EXAMPLE_WORK, months)
    assert.ok(Math.abs(payback({ ...EXAMPLE_WORK, usable: share * 100 }).months - months) < 1e-6)
    assert.ok(need / CASES >= share && (need - 1) / CASES < share)
  }
  assert.deepEqual(MONTHS.map((m) => passMark(EXAMPLE_WORK, m).need), [18, 12, 11])
  assert.equal(passMark({ ...EXAMPLE_WORK, price: 90000 }, 12).need, null)
  assert.equal(passMark({ ...EXAMPLE_WORK, price: 1, check: 0 }, 36).need, 1)
})

test('the spread is the 90 percent Wilson interval', () => {
  const [low, high] = spread(12, 20)
  assert.ok(Math.abs(low - 0.4185) < 0.001 && Math.abs(high - 0.7576) < 0.001)
  assert.deepEqual(spread(0, 0), [0, 1])
  assert.equal(spread(20, 20)[1], 1)
})

test('each verdict follows from the score', () => {
  assert.equal(at([]).verdict, 'open')
  assert.equal(at(run(5, 3)).verdict, 'open')
  assert.equal(at(run(2, 9)).verdict, 'stop', 'nine failures leave eleven, one short of twelve')
  assert.equal(at(run(3, 8)).verdict, 'open', 'twelve is still possible')
  assert.equal(at(run(11, 9)).verdict, 'stop')
  assert.equal(at(run(12, 8)).verdict, 'close')
  assert.equal(at(run(15, 5)).verdict, 'close')
  assert.equal(at(run(16, 4)).verdict, 'pass')
  assert.equal(at(run(19, 0, 1)).verdict, 'damage', 'a good average does not cover harm')
  assert.equal(score(run(20), { ...EXAMPLE_WORK, price: 90000 }, 12).verdict, 'impossible')
})

test('every verdict reads as finished sentences and fits the request form', () => {
  for (const cases of [[], run(5, 3), run(2, 9), run(11, 9), run(12, 8), run(16, 4), run(19, 0, 1), run(12, 5, 3), EXAMPLE_CASES]) {
    for (const months of MONTHS) {
      const text = summary(cases, EXAMPLE_WORK, months)
      assert.doesNotMatch(text, /undefined|NaN|null|Infinity/)
      assert.ok(text.length <= MAX_CONTEXT_CHARS, `${text.length} characters`)
      const answer = read(score(cases, EXAMPLE_WORK, months), EXAMPLE_WORK, months)
      for (const line of [answer.why, ...answer.next, ...answer.terms]) assert.match(line, /[.]$/)
    }
  }
})

test('the letter on the advisory page and this tool give one pass mark', () => {
  for (const { letter } of LETTERS) assert.equal(passMark({ ...letter, running: 0 }, 24).need, letterMark(letter))
})

test('the sprint report says what its 40 results say', () => {
  const [addon, build] = LINES
  assert.deepEqual([OPTIONS[0].cases.length, OPTIONS[1].cases.length, REQUESTS.length], [CASES, CASES, CASES])
  assert.deepEqual([addon.score.verdict, addon.score.usable, addon.score.damage], ['pass', 15, 0])
  assert.deepEqual([build.score.verdict, build.score.usable, build.score.damage], ['damage', 13, 1])
  assert.equal(OPTIONS[1].cases[8].result, 'damage')
  assert.equal(OPTIONS[0].cases[8].result, 'rewrite')
  assert.match(REPORT.because, /use 15 replies from the add-on and 13 from the build/)
  assert.match(REPORT.turning.title, /number 9$/)
  assert.match(REPORT.turning.body, new RegExp(`${OPTIONS[0].work.minutes} minutes`))
  assert.match(REPORT.conditions[0], /five of these 20/)
  assert.match(REPORT.conditions[2], new RegExp(`Below ${addon.score.mark.need} usable`))
  assert.match(REPORT.answer, /€20,000/)
  for (const o of OPTIONS) {
    const share = o.cases.filter((c) => c.result === 'usable').length * 5
    assert.equal(sumFor(o).at(-1)[1], payback({ ...o.work, usable: share }).months.toFixed(1))
  }
  const verdictAt = (change) => score(OPTIONS[0].cases, { ...OPTIONS[0].work, ...change }, EXAMPLE_MONTHS).verdict
  assert.deepEqual([verdictAt({ running: 1300 }), verdictAt({ running: 1400 })], ['pass', 'close'], 'the price limit in the report')
  assert.deepEqual([verdictAt({ tasks: 500 }), verdictAt({ tasks: 450 })], ['pass', 'close'], 'the volume limit in the report')
})

test('the report repeats the approved terms and both pages stay closed with their switches', () => {
  const page = readFileSync('app/advisory/sprint-example/page.tsx', 'utf8')
  for (const f of ['lib/twenty-cases/sprint.ts', 'components/twenty-cases/SprintReport.tsx', 'app/advisory/sprint-example/page.tsx']) assert.doesNotMatch(readFileSync(f, 'utf8'), /2[.,]?900/, 'the price lives in lib/sessions/sprint.ts')
  assert.match(page, /const open = \(\) => sessionOffersOpen\(\) && sprintOpen\(\)/)
  assert.match(page, /if \(!open\(\)\) notFound\(\)/)
  assert.match(page, /if \(!open\(\)\) return \{ title: 'Page not found'/)
  const tool = readFileSync('app/resources/twenty-cases/page.tsx', 'utf8')
  assert.match(tool, /if \(!studioOpen\(\)\) notFound\(\)/)
  assert.match(tool, /if \(!studioOpen\(\)\) return \{ title: 'Page not found'/)
  const routes = readFileSync('lib/route-enumeration.mjs', 'utf8')
  for (const path of ['/resources/twenty-cases', '/advisory/sprint-example']) assert.match(routes.match(/GATED_ROUTES = new Set\(\[(.*)\]\)/)[1], new RegExp(path))
})

test('the crew figures are the recorded cuts, never from the retired model sheet', () => {
  const dir = 'public/images/crew/'
  const { figures } = JSON.parse(readFileSync(dir + 'provenance.json', 'utf8'))
  assert.deepEqual(readdirSync(dir).filter((f) => f.endsWith('.webp')).sort(), Object.keys(figures).sort())
  const sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex')
  for (const [name, f] of Object.entries(figures)) {
    assert.equal(sha(dir + name), f.sha256)
    assert.equal(sha('public' + f.source), f.source_sha256)
    assert.notEqual(f.source_sha256, '9a7553c440c7bf5c7a1a88a039aa42112dddf295cb29a3a0d82afdda321d5b7f')
  }
})
