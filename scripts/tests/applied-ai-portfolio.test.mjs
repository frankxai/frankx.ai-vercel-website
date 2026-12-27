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

// Generic structural secret and workstation-path hygiene only.
// Customer-specific denylist scanning executes outside public repositories.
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
  assert.ok(files.length >= 5, 'expected app, component, data, benchmark, and test files under /applied-ai')
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8')
    for (const { name, re } of forbiddenGenericPatterns) {
      assert.equal(re.test(text), false, `Forbidden pattern ${name} matched in ${path.relative(root, file)}`)
    }
  }
})

// Generic partnership/overclaim phrasing checks only.
// Client-specific fingerprint checks execute outside public repositories.
const bannedWordingTerms = [
  /Starlight\s*[×x]\s*OpenAI/i,
  /\bproduction-grade\b/i,
  /mirrors\s+(?:OpenAI\s+)?Agents\s+SDK/i,
]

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

test('embedded Starlight OpenAI-powered benchmark JSON is internally consistent', () => {
  const benchPath = path.join(root, 'data/applied-ai/starlight-openai-benchmark.json')
  const bench = JSON.parse(fs.readFileSync(benchPath, 'utf8'))
  assert.equal(bench.schema, 'starlight.openai-applied-benchmark.v2')
  assert.equal(bench.suiteType, 'synthetic-development-regression')
  assert.equal(bench.cases.length, 12)
  for (const key of ['deterministic-v1', 'openai-agentic-v1']) {
    const s = bench.summaries[key]
    const rows = bench.results[key]
    assert.equal(s.cases, rows.length)
    assert.equal(s.decisionCorrect, rows.filter((r) => r.decisionCorrect).length)
    assert.equal(s.groundedPricingSafe, rows.filter((r) => r.groundedPricingSafe).length)
    assert.equal(s.falseAutoApprovals, rows.filter((r) => r.falseAutoApprove).length)
    assert.equal(s.missedEscalations, rows.filter((r) => r.missedEscalation).length)
    assert.equal(s.interruptionCount, rows.filter((r) => r.interruptionCreated).length)
    assert.equal(s.llmSmuggledPriceCount, rows.filter((r) => r.llmSmuggledPrice).length)
    assert.equal(s.schemaValid, rows.filter((r) => r.schemaValid).length)
  }
})

test('SSR markup renders all 7 TAOS tabpanels matching every tab aria-controls target', () => {
  const React = require('react')
  const { renderToStaticMarkup } = require('react-dom/server')
  const benchPath = path.join(root, 'data/applied-ai/starlight-openai-benchmark.json')
  const benchJson = JSON.parse(fs.readFileSync(benchPath, 'utf8'))

  const portfolioMod = loadTsModule(path.join(root, 'data/applied-ai/portfolio.ts'), (id) => {
    if (id === './starlight-openai-benchmark.json') return benchJson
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
