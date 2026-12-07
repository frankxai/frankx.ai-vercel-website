import assert from 'node:assert/strict'
import test from 'node:test'

import { executeFrankxWebMcpTool, FRANKX_WEBMCP_TOOLS } from '../../lib/webmcp-manifest.ts'

test('FRANKX_WEBMCP_TOOLS exposes read-only descriptors with schemas', () => {
  assert.equal(FRANKX_WEBMCP_TOOLS.length, 3)
  for (const tool of FRANKX_WEBMCP_TOOLS) {
    assert.ok(tool.name.startsWith('frankx_'))
    assert.equal(tool.annotations?.readOnlyHint, true)
    assert.equal(tool.annotations?.destructiveHint, false)
  }
})

test('frankx_route_goal resolves valid goals and rejects unknown ones', () => {
  const skills = executeFrankxWebMcpTool('frankx_route_goal', { goal: 'skills' })
  assert.equal(skills.ok, true)
  assert.equal(skills.data.installCommand, 'npx skills add frankxai/claude-skills-library')

  const invalid = executeFrankxWebMcpTool('frankx_route_goal', { goal: 'nonexistent' })
  assert.equal(invalid.ok, false)
})

test('frankx_list_products and frankx_get_discovery_surface return valid catalog and discovery data', () => {
  const catalog = executeFrankxWebMcpTool('frankx_list_products', {})
  assert.equal(catalog.ok, true)
  assert.ok(catalog.data.count > 0)

  const discovery = executeFrankxWebMcpTool('frankx_get_discovery_surface', {})
  assert.equal(discovery.ok, true)
  assert.equal(discovery.data.agentJson, 'https://www.frankx.ai/.well-known/agent.json')
})
