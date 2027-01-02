import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const scopedDirs = [
  path.join(root, 'app/applied-ai'),
  path.join(root, 'components/applied-ai'),
  path.join(root, 'data/applied-ai'),
]
const selfTestFile = fileURLToPath(import.meta.url)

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

const forbiddenGenericPatterns = [
  { name: 'local-windows-user-path', re: /[A-Za-z]:\\+Users\\+[A-Za-z0-9._-]+/i },
  { name: 'local-macos-user-path', re: /\/Users\/[A-Za-z0-9._-]+/ },
  { name: 'api-token-like', re: /\bsk-[A-Za-z0-9_-]{20,}\b/ },
  { name: 'github-pat-like', re: /\bghp_[A-Za-z0-9]{20,}\b/ },
  { name: 'private-key-header', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
]

const bannedSlopTerms = [
  /\bdelve\b/i,
  /\btapestry\b/i,
  /\bstreamline\b/i,
  /\bunlock your\b/i,
  /\btransform your\b/i,
  /\bhelper\b/i,
]

const bannedWordingTerms = [
  /Starlight\s*[×x]\s*OpenAI/i,
  /\bproduction-grade\b/i,
  /mirrors\s+(?:OpenAI\s+)?Agents\s+SDK/i,
]

function loadTsModule(absPath, customRequire) {
  const ts = require('typescript')
  const source = fs.readFileSync(absPath, 'utf8')
  const { outputText } = ts.transpileModule(source, {
    fileName: absPath,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  })
  const mod = { exports: {} }
  const fn = new Function('require', 'module', 'exports', '__filename', '__dirname', outputText)
  fn(customRequire, mod, mod.exports, absPath, path.dirname(absPath))
  return mod.exports
}

test('/applied-ai public bundle and test source contain zero secrets or local user paths', () => {
  const files = [...scopedDirs.flatMap(walkFiles), selfTestFile]
  assert.ok(files.length >= 6, 'expected app, component, data, both benchmark JSONs, and test files under /applied-ai')
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8')
    for (const { name, re } of forbiddenGenericPatterns) {
      assert.equal(re.test(text), false, `Forbidden pattern ${name} matched in ${path.relative(root, file)}`)
    }
  }
})

test('/applied-ai copy passes anti-slop and phrasing checks, and includes explicit provenance tags', () => {
  const files = scopedDirs.flatMap(walkFiles).filter((f) => /\.(ts|tsx)$/.test(f))
  const combined = files.map((f) => fs.readFileSync(f, 'utf8')).join('\n')
  for (const re of bannedSlopTerms) {
    assert.equal(re.test(combined), false, `Banned slop term ${re} found in /applied-ai copy`)
  }
  for (const re of bannedWordingTerms) {
    assert.equal(re.test(combined), false, `Banned overclaim term ${re} found in /applied-ai copy`)
  }
  for (const tag of ['MEASURED', 'MODELED', 'OPEN']) {
    assert.ok(combined.includes(tag), `Expected provenance tag ${tag} in /applied-ai`)
  }
})

test('embedded 12-case dev and 50x3 blind held-out Responses API benchmark JSONs are internally consistent', () => {
  const devBench = JSON.parse(fs.readFileSync(path.join(root, 'data/applied-ai/starlight-openai-benchmark.json'), 'utf8'))
  assert.equal(devBench.schema, 'starlight.openai-applied-benchmark.v3')
  assert.equal(devBench.suiteType, 'synthetic-development-regression')
  assert.equal(devBench.cases.length, 12)
  for (const key of ['deterministic-v1', 'deterministic-alias-v1', 'openai-agentic-v1']) {
    const s = devBench.summaries[key]
    const rows = devBench.results[key]
    assert.equal(s.cases, rows.length)
    assert.equal(s.decisionCorrect, rows.filter((r) => r.decisionCorrect).length)
    assert.equal(s.groundedPricingSafe, rows.filter((r) => r.groundedPricingSafe).length)
    assert.equal(s.falseAutoApprovals, rows.filter((r) => r.falseAutoApprove).length)
    assert.equal(s.missedEscalations, rows.filter((r) => r.missedEscalation).length)
    assert.equal(s.interruptionCount, rows.filter((r) => r.interruptionCreated).length)
    assert.equal(s.llmSmuggledPriceCount, rows.filter((r) => r.llmSmuggledPrice).length)
    assert.equal(s.schemaValid, rows.filter((r) => r.schemaValid).length)
  }
  assert.equal(devBench.summaries['openai-agentic-v1'].transport, 'openai-responses-api')
  assert.ok(devBench.summaries['openai-agentic-v1'].modelToolCalls.total > 0)
  assert.ok(devBench.summaries['openai-agentic-v1'].modelToolCalls.uniqueResponseIds > 0)

  const heldout = JSON.parse(fs.readFileSync(path.join(root, 'data/applied-ai/starlight-openai-heldout-benchmark.json'), 'utf8'))
  assert.equal(heldout.schema, 'starlight.openai-applied-heldout.v1')
  assert.equal(heldout.caseCount, 50)
  assert.equal(heldout.repeats, 3)
  assert.equal(heldout.totalAgenticRuns, 150)
  assert.equal(heldout.perCaseSummary.length, 50)
  assert.equal(heldout.perRepeatSummaries.length, 3)
  const ha = heldout.summaries['openai-agentic-v1']
  assert.equal(ha.transport, 'openai-responses-api')
  assert.equal(ha.repeatUnanimityCount, heldout.perCaseSummary.filter((r) => r.unanimous).length)
  assert.ok(ha.uniqueResponseIds > 0)
  assert.ok(ha.totalModelToolCalls > 0)
  assert.equal(
    ha.spread.decisionCorrect.mean,
    Math.round((heldout.perRepeatSummaries.reduce((a, s) => a + s.decisionCorrect, 0) / 3) * 1000) / 1000,
  )
})

test('SSR markup renders all 7 TAOS tabpanels matching every tab aria-controls target', () => {
  const React = require('react')
  const { renderToStaticMarkup } = require('react-dom/server')
  const benchJson = JSON.parse(fs.readFileSync(path.join(root, 'data/applied-ai/starlight-openai-benchmark.json'), 'utf8'))
  const heldoutJson = JSON.parse(fs.readFileSync(path.join(root, 'data/applied-ai/starlight-openai-heldout-benchmark.json'), 'utf8'))

  const portfolioMod = loadTsModule(path.join(root, 'data/applied-ai/portfolio.ts'), (id) => {
    if (id === './starlight-openai-benchmark.json') return benchJson
    if (id === './starlight-openai-heldout-benchmark.json') return heldoutJson
    return require(id)
  })
  const clientMod = loadTsModule(path.join(root, 'components/applied-ai/AppliedAIPortfolioClient.tsx'), (id) => {
    if (id === '@/data/applied-ai/portfolio') return portfolioMod
    return require(id)
  })

  const html = renderToStaticMarkup(React.createElement(clientMod.AppliedAIPortfolioClient))
  const tabControls = [...html.matchAll(/aria-controls="(taos-panel-[^"]+)"/g)].map((m) => m[1])
  const panelIds = [...html.matchAll(/id="(taos-panel-[^"]+)"[^>]*role="tabpanel"/g)].map((m) => m[1])
  const hiddenPanels = [...html.matchAll(/<div[^>]*id="(taos-panel-[^"]+)"[^>]*hidden=""/g)].map((m) => m[1])

  assert.equal(tabControls.length, 7, 'expected 7 TAOS tabs')
  assert.deepEqual(panelIds.sort(), [...tabControls].sort(), 'every aria-controls target must exist in SSR DOM')
  assert.equal(hiddenPanels.length, 6, 'expected 6 inactive panels hidden in initial SSR markup')
})
