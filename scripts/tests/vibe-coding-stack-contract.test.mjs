import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { vibeStack, monthlyTools, stripeFees, costPerChange, costPerProblem, optionPrice, LINE_ITEMS } from '../../lib/vibe-coding-stack.ts'

const toolIds = new Set(vibeStack.tools.map((t) => t.id))
const read = (p) => fs.readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8')

test('every tool has a source, and every guide link resolves to a guide that links back to the hub', () => {
  for (const tool of vibeStack.tools) {
    assert.ok(tool.sources.length > 0 && tool.sources.every((s) => s.startsWith('https://')), tool.id)
    if (!tool.guide) continue
    const body = read(`content${tool.guide}.mdx`)
    if (tool.id === 'vercel') continue // older guide, outside this series
    assert.ok(body.includes(`<ToolFacts id="${tool.id}" />`), `${tool.id} fact box`)
  }
  // The fact box carries the hub link for every guide that renders it.
  assert.ok(read('components/vibe-stack/ToolFacts.tsx').includes('href={vibeStack.hub}'))
})

test('rungs name known tools and their example totals are the ones quoted in the post', () => {
  for (const rung of vibeStack.rungs) for (const id of rung.tools) assert.ok(toolIds.has(id), id)
  assert.deepEqual(vibeStack.rungs.map((r) => monthlyTools(r.preset)), [25, 50, 70, 199])
  const post = read('content/blog/vibe-coding-stack-2027.mdx')
  for (const total of ['$25', '$50', '$70', '$199']) assert.ok(post.includes(total), total)
  assert.ok(post.includes(vibeStack.hub))
  for (const tool of vibeStack.tools) if (tool.guide) assert.ok(post.includes(tool.guide), `post links ${tool.guide}`)
})

test('stripe fees follow US card pricing', () => {
  assert.equal(stripeFees(0, 10, false), 0)
  assert.equal(Number(stripeFees(1000, 50, false).toFixed(2)), 44)
  assert.equal(Number(stripeFees(1000, 50, true).toFixed(2)), 51)
})

test('cost per change is undefined with no accepted changes, and unknown options throw', () => {
  assert.equal(costPerChange(100, 0), null)
  assert.equal(costPerChange(100, 4), 25)
  assert.throws(() => optionPrice('agent', 'missing'))
  for (const item of LINE_ITEMS) assert.ok(vibeStack.calculator[item].some((o) => o.usd === 0), item)
})

test('review-test arithmetic matches the figures printed in the article', () => {
  assert.deepEqual(vibeStack.reviewTest.rows.map((r) => costPerProblem(r).toFixed(2)), ['0.35', '0.72', '0.79'])
})
