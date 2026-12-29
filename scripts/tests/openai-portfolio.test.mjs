import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import { BLUEPRINTS, PERIMETER, SPINE, WORKSPACE } from '../../app/openai/_data/blueprints.ts'
import { triage, TRIAGE_OPTIONS } from '../../app/openai/_data/playbook.ts'
import { VENDOR_MARKS } from '../../app/openai/_data/vendor-marks.ts'

const shared = [...PERIMETER, ...SPINE, WORKSPACE]
const root = new URL('../../app/openai/', import.meta.url)
const sources = readdirSync(root, { recursive: true }).map(String).filter(name => /\.(tsx?|css)$/.test(name))
const read = name => readFileSync(new URL(name.replaceAll('\\', '/'), root), 'utf8')

test('every blueprint opens on a real part and has unique ids', () => {
  for (const blueprint of BLUEPRINTS) {
    const nodes = [...blueprint.planes.flatMap(plane => plane.nodes), ...shared]
    assert.equal(new Set(nodes.map(node => node.id)).size, nodes.length, blueprint.id)
    assert.ok(nodes.some(node => node.id === blueprint.start), `${blueprint.id} start`)
    for (const node of nodes) {
      for (const field of ['boundary', 'target', 'control', 'evalGate']) assert.ok(node[field].length > 30, `${node.id}.${field}`)
      if (node.mark) assert.ok(VENDOR_MARKS[node.mark], node.mark)
    }
  }
})

test('every process ends with a person or a fixed control', () => {
  for (const plane of BLUEPRINTS.flatMap(blueprint => blueprint.planes)) {
    assert.ok(['human', 'gate'].includes(plane.nodes.at(-1).kind), plane.id)
  }
})

test('triage answers every combination and never lets a model settle an exact result', () => {
  const values = key => TRIAGE_OPTIONS[key].options.map(([value]) => value)
  for (const persona of values('persona')) for (const latency of values('latency'))
    for (const retention of values('retention')) for (const certainty of values('certainty')) {
      const result = triage({ persona, latency, retention, certainty })
      assert.ok(result.runtime && result.reason && result.controls.length && result.tests.length)
      if (certainty === 'exact') assert.ok(result.controls.some(item => item.includes('Ordinary code')))
      if (retention === 'zero') assert.ok(result.controls.some(item => /retention/i.test(item)))
      if (latency === 'speech') assert.ok(result.controls.some(item => item.includes('speaking with AI')))
    }
})

test('the site stays out of search and names no customer', () => {
  assert.match(read('layout.tsx'), /index: false, follow: false/)
  assert.doesNotMatch(readFileSync(new URL('../../app/sitemap.ts', import.meta.url), 'utf8'), /['"]\/openai/)
  for (const name of sources) assert.doesNotMatch(read(name), /\b(KPN|Volkswagen|BMW|Roche|ING|Booking\.com|Adyen)\b/, name)
})

test('global styles stop applying outside the site', () => {
  for (const line of read('openai.css').split('\n')) if (/^\s*body/.test(line)) assert.match(line, /^\s*body:has\(\.oa\)/)
})
