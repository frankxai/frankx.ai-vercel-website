#!/usr/bin/env node
/** Packs templates/guided-decision into the shadcn registry. `--check` fails when the packed copy is behind. */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const FILES = [
  ['lib/guided-decision/config.ts', 'registry:lib'],
  ['lib/guided-decision/engine.ts', 'registry:lib'],
  ['components/guided-decision/GuidedDecision.tsx', 'registry:component'],
  ['components/guided-decision/guided-decision.css', 'registry:file'],
  ['app/api/guided-decision/mcp/route.ts', 'registry:file'],
  ['README.md', 'registry:file', 'components/guided-decision/README.md'],
]
const meta = {
  name: 'guided-decision',
  type: 'registry:block',
  title: 'Guided decision (questions, a free answer, one matching offer, MCP)',
  author: 'Frank Riemer <https://www.frankx.ai>',
  description: 'A guided page for your own offer: one question at a time, a free answer to keep, then one matching next step. AI assistants get the same questions over MCP. You edit one config file.',
  dependencies: ['@modelcontextprotocol/sdk', 'zod'],
  devDependencies: [],
  registryDependencies: [],
}
const entry = ([file, type, target = file]) => ({ path: target, type, target })
const item = { $schema: 'https://ui.shadcn.com/schema/registry-item.json', ...meta, files: FILES.map((f) => ({ ...entry(f), content: readFileSync(path.join(root, 'templates/guided-decision', f[0]), 'utf8') })) }

const itemPath = path.join(root, 'public/r/guided-decision.json')
const listPath = path.join(root, 'public/r/registry.json')
const list = JSON.parse(readFileSync(listPath, 'utf8'))
list.items = [...list.items.filter((i) => i.name !== meta.name), { ...meta, files: FILES.map(entry) }]
const out = [[itemPath, `${JSON.stringify(item, null, 2)}\n`], [listPath, `${JSON.stringify(list, null, 2)}\n`]]

if (process.argv.includes('--check')) {
  const behind = out.filter(([p, text]) => { try { return JSON.stringify(JSON.parse(readFileSync(p, 'utf8'))) !== JSON.stringify(JSON.parse(text)) } catch { return true } })
  if (behind.length) { console.error(`Behind: ${behind.map(([p]) => path.relative(root, p)).join(', ')}. Run node scripts/build-guided-decision.mjs`); process.exit(1) }
  console.log('The packed template matches its source.')
} else {
  for (const [p, text] of out) writeFileSync(p, text)
  console.log(`Packed ${FILES.length} files.`)
}
