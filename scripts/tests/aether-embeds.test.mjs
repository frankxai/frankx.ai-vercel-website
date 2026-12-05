import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, test } from 'node:test'
import {
  FRANKX_LIVING_ARCHITECTURES,
  compileEmbedSvgLayout,
  exportEmbedMermaid,
} from '../../lib/embeds/living-architecture.ts'
import { parseN8nWorkflow } from '../../lib/embeds/n8n-workflow.ts'

const ROOT = process.cwd()

describe('Operation Aether embed engines', () => {
  test('all curated FrankX living architecture specs compile deterministically to SVG and Mermaid', () => {
    const ids = Object.keys(FRANKX_LIVING_ARCHITECTURES)
    assert.deepEqual(ids.sort(), ['ai-native-company', 'forward-deployed-engineering', 'personal-ai-os'])

    for (const key of ids) {
      const spec = FRANKX_LIVING_ARCHITECTURES[key]
      const layout = compileEmbedSvgLayout(spec)
      assert.equal(layout.nodes.length, spec.nodes.length)
      assert.equal(layout.edges.length, spec.edges.length)
      assert.ok(spec.nodes.some((n) => n.humanGate), `${key}: requires at least one human gate node`)

      const mermaid = exportEmbedMermaid(spec)
      assert.ok(mermaid.startsWith('flowchart LR'))
      assert.ok(mermaid.includes('subgraph'))
    }
  })

  test('parseN8nWorkflow parses committed workflow templates and extracts env/human checkpoints', () => {
    const contentPipelineRaw = JSON.parse(
      readFileSync(join(ROOT, 'data', 'template-configs', 'ai-content-pipeline', 'n8n-workflow.json'), 'utf8'),
    )
    const parsed = parseN8nWorkflow(contentPipelineRaw)
    assert.equal(parsed.mode, 'visual-preview-only')
    assert.equal(parsed.nodes.length, 3)
    assert.equal(parsed.edges.length, 2)
    assert.ok(parsed.envChecklist.includes('CONTENT_API_URL'))
    assert.ok(parsed.humanCheckpoints.some((line) => line.includes('Add to Queue')))

    const automationRaw = JSON.parse(
      readFileSync(join(ROOT, 'data', 'template-configs', 'intelligent-automation', 'n8n-workflow.json'), 'utf8'),
    )
    const parsedAuto = parseN8nWorkflow(automationRaw)
    assert.equal(parsedAuto.nodes[0].role, 'trigger')
    assert.equal(parsedAuto.nodes[1].role, 'router')
  })

  test('parseN8nWorkflow rejects inline credentials and private localhost endpoints fail-closed', () => {
    assert.throws(
      () =>
        parseN8nWorkflow({
          name: 'Unsafe Token Workflow',
          nodes: [
            {
              name: 'Leak Node',
              type: 'n8n-nodes-base.httpRequest',
              parameters: { url: 'https://api.example.com', token: ['sk', 'synthetic0123456789abcd'].join('-') },
            },
          ],
        }),
      /Unsafe inline credential/,
    )

    assert.throws(
      () =>
        parseN8nWorkflow({
          name: 'Private Endpoint Workflow',
          nodes: [
            {
              name: 'Internal SSRF Node',
              type: 'n8n-nodes-base.httpRequest',
              parameters: { url: 'http://127.0.0.1:8787/internal' },
            },
          ],
        }),
      /Private internal endpoint/,
    )

    assert.throws(
      () =>
        parseN8nWorkflow({
          name: 'Metadata Leak Workflow',
          _comment: ['ghp', 'synthetic0123456789abcdefghijkl'].join('_'),
          nodes: [{ name: 'Trigger', type: 'n8n-nodes-base.webhook', parameters: {} }],
        }),
      /Unsafe inline credential/,
    )
  })
})
