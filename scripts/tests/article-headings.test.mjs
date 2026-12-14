import { test } from 'node:test'
import assert from 'node:assert/strict'
import { articleHeadings } from '../../components/blog/article-headings.mjs'

const heading = value => ({ type: 'heading', depth: 1, children: [{ type: 'text', value }] })
const transform = articleHeadings('Trial run')()
test('remove only an opening title matching the template', () => {
  const root = { children: [{ type: 'mdxjsEsm' }, heading('Trial  run'), heading('Results')] }
  transform(root)
  assert.equal(root.children.length, 2)
  assert.equal(root.children[1].depth, 2)
  assert.equal(root.children[1].children[0].value, 'Results')
})
test('preserve a different opening, code samples and explicitly anchored JSX', () => {
  const root = { children: [heading('Different'), { type: 'code', value: '# Trial run' },
    { type: 'blockquote', children: [{ type: 'mdxJsxFlowElement', name: 'h1', attributes: [{ name: 'id', value: 'keep' }] }] }] }
  transform(root)
  assert.equal(root.children[0].depth, 2)
  assert.equal(root.children[1].value, '# Trial run')
  assert.equal(root.children[2].children[0].name, 'h2')
  assert.equal(root.children[2].children[0].attributes[0].value, 'keep')
})
test('empty bodies and linked headings are safe', () => {
  transform({ children: [] })
  const root = { children: [{ type: 'heading', depth: 1, children: [{ type: 'link' }] }] }
  transform(root)
  assert.equal(root.children[0].depth, 2)
})
