import assert from 'node:assert/strict'
import test from 'node:test'

import { getPromptVariables, renderPrompt } from '../../lib/prompt-hub/template.ts'

test('detects repeated placeholders once and preserves first appearance order', () => {
  assert.deepEqual(getPromptVariables('{{ input }} {{source-name}} {{input}} {{invalid value}}'), ['input', 'source-name'])
})

test('replaces all supplied placeholders and leaves blank or missing values visible', () => {
  assert.equal(renderPrompt('{{ input }} {{reader}} {{input}} {{tone}}', { input: 'A\nB', reader: ' ' }), 'A\nB {{reader}} A\nB {{tone}}')
})

test('preserves literal dollar signs, tags, and new placeholders in user input', () => {
  assert.equal(renderPrompt('{{input}}', { input: '$& <source>{{reader}}</source>' }), '$& <source>{{reader}}</source>')
})

test('does not read names inherited from Object.prototype as user values', () => {
  assert.equal(renderPrompt('{{constructor}} {{toString}}', {}), '{{constructor}} {{toString}}')
})
