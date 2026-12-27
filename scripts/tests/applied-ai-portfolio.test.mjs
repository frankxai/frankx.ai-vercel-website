import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const scopedDirs = [
  path.join(root, 'app/applied-ai'),
  path.join(root, 'components/applied-ai'),
  path.join(root, 'data/applied-ai'),
]

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return []
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walkFiles(full))
    else out.push(full)
  }
  return out
}

const forbiddenPrivatePatterns = [
  /\bAER\s+GmbH\b/i,
  /pvlager\.com/i,
  /\bpv-lager\b/i,
  /\bSeesen\b/i,
  /\bRiemer\s+Holding\b/i,
  /\bRovanjska\b/i,
  /\bRIAL\s+Energy\b/i,
  /C:\\Users\\frank/i,
  /\/Users\/frank/i,
  /sk-[A-Za-z0-9]{16,}/,
]

const bannedSlopTerms = [
  /\bdelve\b/i,
  /\btapestry\b/i,
  /\bstreamline\b/i,
  /\bunlock your\b/i,
  /\btransform your\b/i,
  /\bhelper\b/i,
]

test('/applied-ai public bundle contains zero private customer identifiers or local paths', () => {
  const files = scopedDirs.flatMap(walkFiles)
  assert.ok(files.length >= 4, 'expected app, component, data, and benchmark files under /applied-ai')
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8')
    for (const re of forbiddenPrivatePatterns) {
      assert.equal(re.test(text), false, `Forbidden private pattern ${re} matched in ${path.relative(root, file)}`)
    }
  }
})

test('/applied-ai copy passes anti-slop term check and includes explicit provenance tags', () => {
  const files = scopedDirs.flatMap(walkFiles).filter((f) => /\.(ts|tsx)$/.test(f))
  const combined = files.map((f) => fs.readFileSync(f, 'utf8')).join('\n')
  for (const re of bannedSlopTerms) {
    assert.equal(re.test(combined), false, `Banned slop term ${re} found in /applied-ai copy`)
  }
  for (const tag of ['MEASURED', 'MODELED', 'OPEN']) {
    assert.ok(combined.includes(tag), `Expected provenance tag ${tag} in /applied-ai`)
  }
})

test('embedded Starlight x OpenAI benchmark JSON is internally consistent', () => {
  const benchPath = path.join(root, 'data/applied-ai/starlight-openai-benchmark.json')
  const bench = JSON.parse(fs.readFileSync(benchPath, 'utf8'))
  assert.equal(bench.schema, 'starlight.openai-applied-benchmark.v1')
  assert.equal(bench.cases.length, 12)
  for (const key of ['deterministic-v1', 'openai-agentic-v1']) {
    const s = bench.summaries[key]
    const rows = bench.results[key]
    assert.equal(s.cases, rows.length)
    assert.equal(s.decisionCorrect, rows.filter((r) => r.decisionCorrect).length)
    assert.equal(s.groundedPricingSafe, rows.filter((r) => r.groundedPricingSafe).length)
    assert.equal(s.falseAutoApprovals, rows.filter((r) => r.falseAutoApprove).length)
    assert.equal(s.schemaValid, rows.filter((r) => r.schemaValid).length)
  }
})
