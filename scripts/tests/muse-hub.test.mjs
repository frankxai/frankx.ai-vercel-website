import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

import { intakeText } from '../../lib/architect/intake.ts'
import { CHECKED_ON, ROLES, SOURCES, STARTER_KIT_PATH, SWITCHES, TEAM_WORKING_STYLE, WEEK_STARTERS } from '../../lib/muse/facts.ts'

const read = path => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')
const page = read('app/muse/page.tsx')
const kit = read(`public${STARTER_KIT_PATH}`)

test('every Muse fact links to a page Meta publishes', () => {
  for (const source of Object.values(SOURCES)) {
    assert.match(new URL(source.href).hostname, /^(www\.meta\.com|about\.fb\.com)$/)
  }
  for (const item of SWITCHES) assert.ok(Object.values(SOURCES).includes(item.source), item.name)
  assert.ok(Date.parse(CHECKED_ON) <= Date.now() + 86_400_000, 'checked date is in the future')
})

test('the longest starter plus the team brief reaches the Architect in full', () => {
  const week = WEEK_STARTERS.reduce((a, b) => (b.length > a.length ? b : a))
  const text = intakeText(JSON.stringify({ week, work: TEAM_WORKING_STYLE }))
  assert.ok(text.includes(week))
  assert.ok(text.includes(TEAM_WORKING_STYLE))
  assert.ok(intakeText(JSON.stringify({ week: 'x'.repeat(1000), work: TEAM_WORKING_STYLE })).includes(TEAM_WORKING_STYLE))
})

test('the starter kit exists, names both switches and every role', () => {
  assert.ok(existsSync(new URL(`../../public${STARTER_KIT_PATH}`, import.meta.url)))
  for (const item of SWITCHES) assert.ok(kit.includes(item.name), item.name)
  for (const role of ROLES) assert.ok(kit.includes(role.job), role.job)
  assert.match(kit, /Muse prompts have not been run by us yet/)
})

test('page and kit claim no partnership, certification or testing that did not happen', () => {
  for (const text of [page, kit]) {
    assert.doesNotMatch(text, /official partner|certified|works with Muse|tested in Muse/i)
    assert.match(text, /not affiliated/)
  }
})

test('the page sends nothing itself and stores no email', () => {
  const client = read('components/muse/TeamBrief.tsx')
  assert.doesNotMatch(client, /fetch\(|\/api\/|type="email"/)
  assert.match(client, /saveIntake\(/)
})
