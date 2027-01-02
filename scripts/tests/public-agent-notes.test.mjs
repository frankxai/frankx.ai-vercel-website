import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

// Everything under public/ is served as-is. Eight auto-generated CLAUDE.md activity logs were readable on the
// live site until December 2026. Published kits may ship agent instructions, so downloads/ is left out.
const PUBLIC = fileURLToPath(new URL('../../public', import.meta.url))
const AGENT_FILE = /^(claude|agents|gemini)(\.local)?\.md$|^\.cursorrules$/i

export const agentFiles = (root) => readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && AGENT_FILE.test(entry.name))
  .map((entry) => relative(root, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
  .filter((file) => !file.startsWith('downloads/'))

test('no agent instruction or activity file is served from public/', () => {
  assert.deepEqual(agentFiles(PUBLIC), [])
})
