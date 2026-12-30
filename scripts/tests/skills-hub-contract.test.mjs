import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import {
  agents,
  evalResults,
  installCommand,
  installFolder,
  starterSkills,
} from '../../app/skills/skills-data.ts'

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')
const page = read('app/skills/page.tsx') + read('app/skills/InstallPanel.tsx')

test('every skill and agent pair produces an exact install command and folder', () => {
  assert.equal(
    installCommand('mcp-architecture', 'claude-code'),
    'npx skills add frankxai/claude-skills-library --skill mcp-architecture -a claude-code',
  )
  assert.equal(installFolder('mcp-architecture', 'claude-code'), '.claude/skills/mcp-architecture/')
  assert.equal(installFolder('loop-designer', 'cursor'), '.agents/skills/loop-designer/')
  for (const skill of starterSkills)
    for (const agent of agents)
      assert.match(installCommand(skill.id, agent.id), /^npx skills add \S+ --skill [a-z-]+ -a [a-z-]+$/)
})

test('no page tells a visitor to install the reserved plugin name', () => {
  for (const file of ['app/skills/page.tsx', 'app/skills/skills-data.ts', 'data/x-drops.ts'])
    assert.doesNotMatch(read(file), /plugin install claude-skills-library@/, file)
})

test('the stated result matches the recorded rows and the pass rule', () => {
  const passed = evalResults.filter((row) => row.withSkill >= 0.8 && row.withSkill > row.without)
  assert.equal(evalResults.length, 7)
  assert.equal(passed.length, 0, 'a skill passes now: update the results copy')
  assert.match(page, /Seven skills have been tested so far, and none has passed yet\./)
})

test('the page keeps the internal links it had before the redesign', () => {
  for (const href of [
    '/skills/builder',
    '/resources/skills',
    '/vault',
    '/inner-circle',
    '/ai-architecture',
    '/ask/claude-skills-vs-agents',
    '/ask/claude-code-plugins-vs-skills',
    '/guides/claude-code-templates-starter-kit',
    '/guides/claude-code-plugins-vs-skills',
    '/guides/mcp-servers-claude-code-business',
    '/guides/ai-agent-ready-website-checklist',
    '/blog/claude-code-skills-2026-the-10-you-need',
    '/blog/llm-gateway-architecture-guide',
  ])
    assert.ok(page.includes(`'${href}'`) || page.includes(`"${href}"`), href)
})
