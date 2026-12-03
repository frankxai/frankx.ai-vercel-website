import assert from 'node:assert/strict'
import test from 'node:test'

import {
  CompileError,
  ENGINE_VERSION,
  MAX_INTENTION_CHARS,
  TARGETS,
  compilePrompt,
  detectTask,
} from '../../lib/prompt-engine/index.ts'
import { getPromptVariables, renderPrompt } from '../../lib/prompt-hub/template.ts'

const slot = (result, key) => result.slots.find((entry) => entry.key === key)

test('a bare intention keeps the task and marks the other five parts missing', () => {
  const result = compilePrompt({ intention: 'Help me with onboarding' })
  assert.equal(result.version, ENGINE_VERSION)
  assert.equal(result.target, 'claude')
  assert.equal(result.task, 'general')
  assert.deepEqual(result.coverage, { stated: 1, total: 6 })
  assert.deepEqual(result.variables, ['context', 'audience', 'format', 'constraints', 'done_when'])
  assert.equal(result.questions.length, 5)
  assert.equal(slot(result, 'goal').value, 'Help me with onboarding')
})

test('parts stated in the sentence are lifted out of it', () => {
  const result = compilePrompt({
    intention:
      'Write a cold email for busy founders so that they book a 15 minute call. We run a two-person studio that builds checkout pages. Keep it under 120 words and avoid jargon.',
  })
  assert.equal(result.task, 'write')
  assert.equal(slot(result, 'audience').value, 'busy founders')
  assert.match(slot(result, 'format').value, /cold email/)
  assert.match(slot(result, 'format').value, /under 120 words/)
  assert.equal(slot(result, 'done_when').value, 'they book a 15 minute call')
  assert.match(slot(result, 'context').value, /two-person studio/)
  assert.match(slot(result, 'constraints').value, /avoid jargon/)
  assert.doesNotMatch(slot(result, 'goal').value, /two-person studio|avoid jargon/)
  assert.deepEqual(result.coverage, { stated: 6, total: 6 })
  assert.deepEqual(result.variables, [])
  assert.deepEqual(getPromptVariables(result.prompt), [])
})

test('explicit fields win over what the sentence implies', () => {
  const result = compilePrompt({
    intention: 'Write an email for my team',
    audience: 'the finance committee',
    format: 'a one-page memo',
    constraints: ['No forecasts', '  '],
    doneWhen: 'the committee can approve or reject in one read',
    context: 'Budget closes Friday.',
  })
  assert.equal(slot(result, 'audience').value, 'the finance committee')
  assert.equal(slot(result, 'format').value, 'a one-page memo')
  assert.equal(slot(result, 'constraints').value, '- No forecasts')
  assert.equal(result.coverage.stated, 6)
})

test('the earliest task verb decides the task kind', () => {
  assert.equal(detectTask('Summarize this report, then write a reply'), 'summarize')
  assert.equal(detectTask('Should we choose Postgres or SQLite?'), 'decide')
  assert.equal(detectTask('Fix the failing login endpoint'), 'build')
  assert.equal(detectTask('Extract every invoice number from the text'), 'extract')
  assert.equal(detectTask('Thoughts?'), 'general')
})

test('every target renders the same parts in its own layout', () => {
  const input = { intention: 'Analyze our churn numbers for the board' }
  const prompts = Object.fromEntries(TARGETS.map((target) => [target, compilePrompt({ ...input, target }).prompt]))

  assert.match(prompts.claude, /^<task>\nAnalyze our churn numbers for the board\n<\/task>/)
  assert.match(prompts.gpt, /^# Task\nAnalyze our churn numbers/)
  assert.match(prompts.gemini, /^Context:\n\{\{context\}\}/)
  assert.match(prompts.gemini, /do this task:\nAnalyze our churn numbers for the board$/)
  assert.match(prompts['open-weights'], /^TASK: Analyze our churn numbers/)
  assert.doesNotMatch(prompts['open-weights'], /[<#]/)
  assert.match(prompts.agent, /## Report back with/)
  assert.equal(new Set(Object.values(prompts)).size, TARGETS.length)
  for (const prompt of Object.values(prompts)) {
    assert.match(prompt, /the board/)
    assert.match(prompt, /State the conclusion first/)
  }
})

test('missing parts are placeholders the existing template renderer can fill', () => {
  const result = compilePrompt({ intention: 'Summarize the attached contract' })
  assert.deepEqual(getPromptVariables(result.prompt).sort(), [...result.variables].sort())
  const filled = renderPrompt(
    result.prompt,
    Object.fromEntries(result.variables.map((name) => [name, `value for ${name}`])),
  )
  assert.deepEqual(getPromptVariables(filled), [])
  assert.match(filled, /value for audience/)
})

test('the same input always compiles to the same output', () => {
  const input = { intention: 'Plan a three week launch for our newsletter', target: 'agent' }
  assert.deepEqual(compilePrompt(input), compilePrompt(input))
})

test('whitespace is normalised and Windows line endings do not survive', () => {
  const result = compilePrompt({ intention: '  Draft   a post\r\n\r\n\r\n\r\nabout pricing  ' })
  assert.doesNotMatch(result.prompt, /\r/)
  assert.doesNotMatch(slot(result, 'goal').value, / {2}/)
})

test('invalid input is refused with a code a caller can branch on', () => {
  const code = (input) => {
    try {
      compilePrompt(input)
    } catch (error) {
      assert.ok(error instanceof CompileError)
      return error.code
    }
    return 'no error'
  }
  assert.equal(code({ intention: '   ' }), 'intention_required')
  assert.equal(code({ intention: 'x'.repeat(MAX_INTENTION_CHARS + 1) }), 'intention_too_long')
  assert.equal(code({ intention: 'Write', target: 'llama' }), 'unknown_target')
  assert.equal(code({ intention: 'Write', context: 'x'.repeat(2001) }), 'field_too_long')
  assert.equal(code({ intention: 'x'.repeat(MAX_INTENTION_CHARS) }), 'no error')
})

test('the engine has no imports, so it runs unchanged in a browser, a route and a script', async () => {
  const { readFileSync } = await import('node:fs')
  const source = readFileSync(new URL('../../lib/prompt-engine/index.ts', import.meta.url), 'utf8')
  assert.doesNotMatch(source, /^\s*import\s/m)
  assert.doesNotMatch(source, /\bfetch\(|process\.env|Date\.now|Math\.random/)
})
