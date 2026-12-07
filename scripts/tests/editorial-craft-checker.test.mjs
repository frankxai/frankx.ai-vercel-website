import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { checkEditorialCraft } from '../../lib/studio/editorial-craft-checker.ts'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

test('checkEditorialCraft flags structural AI tells while passing crisp editorial copy', () => {
  const clean = checkEditorialCraft(
    'Every Friday delivers frontier AI shifts, one deep system teardown, and one runnable agent skill.',
    { subject: 'Issue 10: Frontier Intelligence', preview: 'Four tight beats to build from.' },
  )
  assert.equal(clean.pass, true)
  assert.equal(clean.errorCount, 0)

  const dirty = checkEditorialCraft(
    'Systems, not lessons. Evidence, not promises. Studio is not open yet. Oracle Cloud AI stack with {"downloadsCount": 4250}.',
    { subject: 'Issue 10', preview: 'Preview' },
  )
  assert.equal(dirty.pass, false)
  assert.equal(dirty.negationCount, 2)
  const ids = new Set(dirty.findings.map((f) => f.id))
  assert.ok(ids.has('excessive-not-x-formula'))
  assert.ok(ids.has('disclaimer-not-open-yet'))
  assert.ok(ids.has('stale-oracle-cloud-ai'))
  assert.ok(ids.has('unverified-downloads-count'))
})

test('/content-studio and /command-center contain zero Oracle claims and zero fabricated live status mocks', () => {
  const studioFiles = [
    'app/content-studio/page.tsx',
    'components/studio/FrontierEditorialWorkbench.tsx',
    'app/command-center/page.tsx',
    'components/command-center/ExecutiveDeskClient.tsx',
    'components/command-center/EstatePipelineDiagram.tsx',
  ]
  for (const rel of studioFiles) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8')
    assert.equal(/\bOracle-level\b|\bOracle Cloud AI\b|\bOracle EMEA\b/i.test(src), false, `${rel} must not contain stale Oracle claims`)
    assert.equal(/lastCheck:\s*['"]Just now['"]|lastCheck:\s*['"]2m ago['"]/.test(src), false, `${rel} must not fabricate live pings`)
  }
})
