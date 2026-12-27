import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

const ROOT = process.cwd()
const REGISTRY_PATH = join(ROOT, 'public', 'r', 'registry.json')
const FORBIDDEN_PACKAGES = ['react-bits', 'animate-ui', '@react-bits', '@animate-ui']

const EXPECTED_LIVING_ITEMS = [
  'gsap-choreography-card',
  'liquid-glass-stage',
  'procedural-orbital-hero',
  'agent-readable-offer-card',
  'arena-split-comparator',
]

test('public/r/registry.json preserves agent-ready items and registers Living UI SDK items', () => {
  const registry = JSON.parse(readFileSync(REGISTRY_PATH, 'utf8'))
  const names = new Set(registry.items.map((i) => i.name))

  for (const legacy of ['agent-bridge', 'agent-ready-flagship', 'obsidian-funnel-stage', 'sovereign-ops-workbench']) {
    assert.ok(names.has(legacy), `missing preserved item: ${legacy}`)
  }
  for (const item of EXPECTED_LIVING_ITEMS) {
    assert.ok(names.has(item), `missing Living UI SDK item: ${item}`)
  }
})

test('every registry item payload exists, matches tracked source, uses clean licenses, and obeys motion/sandbox invariants', () => {
  const registry = JSON.parse(readFileSync(REGISTRY_PATH, 'utf8'))
  for (const entry of registry.items) {
    const itemPath = join(ROOT, 'public', 'r', `${entry.name}.json`)
    assert.ok(existsSync(itemPath), `missing payload file ${itemPath}`)
    const payload = JSON.parse(readFileSync(itemPath, 'utf8'))
    assert.equal(payload.name, entry.name)

    const deps = [...(payload.dependencies ?? []), ...(payload.devDependencies ?? [])].join(' ').toLowerCase()
    for (const banned of FORBIDDEN_PACKAGES) {
      assert.equal(deps.includes(banned), false, `${entry.name} imports forbidden Commons-Clause package ${banned}`)
    }

    assert.ok(Array.isArray(payload.files) && payload.files.length > 0, `${entry.name} needs files[]`)
    for (const file of payload.files) {
      const diskPath = join(ROOT, file.path)
      assert.ok(existsSync(diskPath), `${entry.name} references missing file ${file.path}`)
      const diskContent = readFileSync(diskPath, 'utf8')
      assert.equal(file.content, diskContent, `${entry.name} payload drift on ${file.path}`)
      assert.doesNotMatch(diskContent, /\b100vh\b/, `${file.path} contains forbidden 100vh shell trap`)
    }

    if (EXPECTED_LIVING_ITEMS.includes(entry.name)) {
      const combined = payload.files.map((f) => f.content).join('\n')
      if (entry.name === 'arena-split-comparator') {
        assert.match(combined, /sandbox="allow-scripts"/)
        assert.doesNotMatch(combined, /allow-same-origin/)
      } else if (entry.name !== 'agent-readable-offer-card') {
        assert.match(combined, /prefers-reduced-motion/, `${entry.name} missing prefers-reduced-motion support`)
      }
    }
  }
})
