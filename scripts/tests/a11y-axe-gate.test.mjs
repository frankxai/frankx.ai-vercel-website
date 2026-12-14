import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { evaluate, ROUTES, BLOCKING_IMPACTS, AXE_TAGS } from '../qa/a11y-axe.mjs'

const baseline = JSON.parse(readFileSync(new URL('../qa/a11y-axe-baseline.json', import.meta.url), 'utf8'))
const ci = readFileSync(new URL('../../.github/workflows/ci.yml', import.meta.url), 'utf8')

test('the axe gate covers the key public routes at WCAG 2.1 AA', () => {
  for (const route of ['/', '/about', '/blog', '/music', '/ai-architect']) assert.ok(ROUTES.includes(route), route)
  assert.deepEqual([...BLOCKING_IMPACTS].sort(), ['critical', 'serious'])
  for (const tag of ['wcag2a', 'wcag2aa', 'wcag21aa']) assert.ok(AXE_TAGS.includes(tag), tag)
})

test('serious and critical findings block unless baselined; minor ones never block', () => {
  const findings = [
    { route: '/', viewport: 'desktop', rule: 'color-contrast', impact: 'serious' },
    { route: '/about', viewport: 'phone', rule: 'link-name', impact: 'critical' },
    { route: '/blog', viewport: 'phone', rule: 'region', impact: 'moderate' },
  ]
  const allowed = [{ route: '/', viewport: 'desktop', rule: 'color-contrast' }]
  const { blocking, stale } = evaluate(findings, allowed)
  assert.deepEqual(blocking.map((f) => f.rule), ['link-name'])
  assert.deepEqual(stale, [])
})

test('a baseline entry that no longer fires is reported stale, so the list only shrinks', () => {
  const { blocking, stale } = evaluate([], [{ route: '/music', viewport: 'phone', rule: 'color-contrast' }])
  assert.equal(blocking.length, 0)
  assert.equal(stale.length, 1)
})

test('every baseline entry explains itself and targets an audited route', () => {
  for (const entry of baseline.allowed) {
    assert.ok(ROUTES.includes(entry.route), entry.route)
    assert.ok(['desktop', 'phone'].includes(entry.viewport))
    assert.ok(typeof entry.reason === 'string' && entry.reason.length > 20, 'reason required')
  }
})

test('CI runs the axe gate against the production build', () => {
  const build = ci.indexOf('run: pnpm run build')
  const gate = ci.indexOf('run: pnpm run test:a11y')
  assert.ok(build > 0 && gate > build, 'test:a11y must run after the Build step')
  const step = ci.slice(ci.lastIndexOf('- name: Accessibility (axe, key routes)', gate), gate)
  assert.ok(step.includes("steps.build.outcome == 'success'"), 'gate only runs on a successful build')
})
