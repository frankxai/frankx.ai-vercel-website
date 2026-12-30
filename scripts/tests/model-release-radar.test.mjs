import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import test from 'node:test'
import {
  normalizeModelKey,
  shouldIgnoreModel,
  isFlagshipCandidate,
  isValidHttpsUrl,
  parseModelsDev,
  parseOpenRouter,
  parseAnthropicModelsOverview,
  parseHuggingFaceOrg,
  detectNewReleases,
  hasExistingIssue,
  renderIssueTitle,
  renderIssueBody,
  listExistingRadarIssues,
  runRadar,
} from '../model-release-radar.ts'
import { WAVE_1_ARENA_SCORECARDS } from '../../data/model-arena.ts'

const trackedConfig = JSON.parse(
  readFileSync(new URL('../../data/tracked-models.json', import.meta.url), 'utf8'),
)
const registry = JSON.parse(
  readFileSync(new URL('../../data/model-registry.json', import.meta.url), 'utf8'),
)
const workflowUrl = new URL('../../.github/workflows/model-release-radar.yml', import.meta.url)
const workflowYaml = existsSync(workflowUrl) ? readFileSync(workflowUrl, 'utf8') : null
const arenaPageSource = readFileSync(
  new URL('../../app/research/model-arena/page.tsx', import.meta.url),
  'utf8',
)

const NOW_MS = Date.parse('2026-12-27T07:00:00Z')

test('parsers extract flagship candidates across all 4 feeds and filter variants/resold models', () => {
  const md = parseModelsDev(
    {
      anthropic: {
        models: {
          'claude-opus-5-6': { name: 'Claude Opus 5.6', release_date: '2026-12-21', limit: { context: 1000000, output: 128000 }, cost: { input: 4, output: 20, cache_read: 0.2 }, modalities: { input: ['text', 'image', 'pdf'] }, open_weights: false },
          'claude-opus-6-0': { name: 'Claude Opus 6.0', release_date: '2026-12-26', limit: { context: 1000000, output: 128000 }, cost: { input: 5, output: 25, cache_read: 0.25 }, modalities: { input: ['text', 'image'] }, open_weights: false },
          'claude-opus-6-0-healthcare': { name: 'Claude Opus 6.0 Healthcare', release_date: '2026-12-26', limit: { context: 1000000, output: 128000 }, cost: { input: 5, output: 25 } },
        },
      },
      mistral: {
        models: {
          'zai-glm-5-4': { name: 'GLM-5.4', release_date: '2026-12-26', limit: { context: 1000000, output: 128000 }, cost: { input: 1.4, output: 4.4 } },
          'mistral-5-nano': { name: 'Mistral 5 Nano', release_date: '2026-12-26', limit: { context: 1000000, output: 128000 } },
        },
      },
      openai: {
        models: {
          'text-embedding-4-large': { name: 'Embedding 4', release_date: '2026-12-26' },
          'gpt-6-3-sol': { name: 'GPT-6.3 Sol', release_date: '2026-12-25', limit: { context: 1050000, output: 128000 }, cost: { input: 2, output: 10 } },
        },
      },
    },
    trackedConfig,
    NOW_MS,
    30,
  )
  assert.deepEqual(
    md.map((c) => c.key).sort(),
    ['claude-opus-5-6', 'claude-opus-6-0', 'gpt-6-3-sol'],
  )

  const or = parseOpenRouter(
    {
      data: [
        { id: 'moonshotai/kimi-k3.2-flash', name: 'Moonshot: Kimi K3.2 Flash', created: Math.floor(Date.parse('2026-12-22T00:00:00Z') / 1000), context_length: 1048576, pricing: { prompt: '0.0000003', completion: '0.0000012', input_cache_read: '0.000000006' }, architecture: { input_modalities: ['text', 'image', 'video'] } },
        { id: 'anthropic/claude-opus-6.0:batch', name: 'Batch', created: Math.floor(Date.parse('2026-12-26T00:00:00Z') / 1000) },
        { id: 'z-ai/glm-5.5:free', name: 'Free', created: Math.floor(Date.parse('2026-12-26T00:00:00Z') / 1000) },
        { id: 'z-ai/glm-5.5', name: 'Z.ai: GLM-5.5', created: Math.floor(Date.parse('2026-12-26T00:00:00Z') / 1000), context_length: 1048576, pricing: { prompt: '0.0000015', completion: '0.0000045', input_cache_read: '0.0000002' }, architecture: { input_modalities: ['text', 'image', 'video'] } },
      ],
    },
    trackedConfig,
    NOW_MS,
    30,
  )
  assert.deepEqual(
    or.map((c) => c.key).sort(),
    ['glm-5-5', 'kimi-k3-2-flash'],
  )
  const glm55 = or.find((c) => c.key === 'glm-5-5')
  assert.equal(glm55.inputPricePer1m, 1.5)
  assert.equal(glm55.outputPricePer1m, 4.5)
  assert.equal(glm55.cachedInputPricePer1m, 0.2)

  const ant = parseAnthropicModelsOverview(
    [
      '## Latest models',
      '',
      'Prose mentioning older `claude-haiku-5-4` regional updates and previously announced `claude-opus-4-2`.',
      '',
      '| Feature | Claude Fable 5.2 | Claude Opus 5.6 | Claude Opus 6.0 |',
      '| :---- | :---- | :---- | :---- |',
      '| Model page | [Claude Fable 5.2](https://platform.claude.com/docs/en/models/fable-5-2/overview) | [Claude Opus 5.6](https://platform.claude.com/docs/en/models/opus-5-6/overview) | [Claude Opus 6.0](https://platform.claude.com/docs/en/models/opus-6-0/overview) |',
      '| [Pricing](https://platform.claude.com/docs/en/about-claude/pricing) | $8 / input MTok, $40 / output MTok | $4 / input MTok, $20 / output MTok | $5 / input MTok, $25 / output MTok |',
      '| Claude API ID | `claude-fable-5-2` | `claude-opus-5-6` | `claude-opus-6-0` |',
      '| [Context window](https://platform.claude.com/docs/en/build-with-claude/context-windows) | 1M tokens | 1M tokens | 1M tokens |',
      '| Max output | 128K tokens | 128K tokens | 128K tokens |',
      '',
      '## All models',
      '',
      '| Model | Capabilities: Context window | Capabilities: Max output | Base tokens: Input | Base tokens: Output |',
      '| :---- | :---- | :---- | :---- | :---- |',
      '| [Claude Mythos 5.2](https://platform.claude.com/docs/en/models/mythos-5-2/overview) | 1M tokens | 128K tokens | $8 / MTok | $40 / MTok |',
      '| [Claude Opus 4.1](https://platform.claude.com/docs/en/models/opus-4-1/overview) | 200K tokens | 32K tokens | $15 / MTok | $75 / MTok |',
    ].join('\n'),
    trackedConfig,
  )
  assert.deepEqual(ant.map((c) => c.key), ['claude-fable-5-2', 'claude-opus-5-6', 'claude-opus-6-0'])
  const opus60 = ant.find((c) => c.key === 'claude-opus-6-0')
  assert.equal(opus60.displayName, 'Claude Opus 6.0')
  assert.equal(opus60.contextWindow, 1_000_000)
  assert.equal(opus60.maxOutputTokens, 128_000)
  assert.equal(opus60.inputPricePer1m, 5)
  assert.equal(opus60.outputPricePer1m, 25)
  assert.equal(opus60.openWeights, false)
  assert.equal(opus60.sourceUrls.includes('https://platform.claude.com/docs/en/models/opus-6-0/overview'), true)

  const hf = parseHuggingFaceOrg(
    'zai-org',
    [
      { id: 'zai-org/GLM-5.4-FP8', createdAt: '2026-12-25T00:00:00.000Z', pipeline_tag: 'text-generation' },
      { id: 'zai-org/GLM-5.4-BF16', createdAt: '2026-12-25T00:00:00.000Z', pipeline_tag: 'text-generation' },
      { id: 'zai-org/GLM-5.4', createdAt: '2026-12-25T00:00:00.000Z', pipeline_tag: 'text-generation' },
      { id: 'zai-org/GLM-5.5', createdAt: '2026-12-26T00:00:00.000Z', pipeline_tag: 'image-text-to-text' },
    ],
    trackedConfig,
    NOW_MS,
    30,
  )
  assert.deepEqual(hf.map((c) => c.key).sort(), ['glm-5-4', 'glm-5-5'])

  assert.equal(shouldIgnoreModel('zai-org/GLM-5.4-GGUF', trackedConfig), true)
  assert.equal(shouldIgnoreModel('deepseek-v4-flash-vision-exp', trackedConfig), true)
  assert.equal(shouldIgnoreModel('gpt-6-preview', trackedConfig), true)
  assert.equal(shouldIgnoreModel('gemini-4-preview-20261226', trackedConfig), true)
  assert.equal(shouldIgnoreModel('claude-opus-6-preview-20261225', trackedConfig), true)
  assert.equal(shouldIgnoreModel('gpt-6-preview@default', trackedConfig), true)
  assert.deepEqual(
    parseModelsDev(
      { openai: { models: { 'gpt-6-preview@default': { name: 'GPT-6 Preview', release_date: '2026-12-26' } } } },
      trackedConfig,
      NOW_MS,
      30,
    ),
    [],
  )
  assert.deepEqual(
    parseOpenRouter(
      { data: [{ id: 'openai/gpt-6-preview@default', name: 'GPT-6 Preview', created: Math.floor(Date.parse('2026-12-26T00:00:00Z') / 1000) }] },
      trackedConfig,
      NOW_MS,
      30,
    ),
    [],
  )
  assert.equal(isFlagshipCandidate('deepseek-v4.1-flash', trackedConfig), true)
  assert.equal(normalizeModelKey('zai-glm-5-4'), 'glm-5-4')
  assert.ok(normalizeModelKey('a'.repeat(300)).length <= 80)
})

test('listExistingRadarIssues paginates past 100 items and ignores pull requests', async () => {
  const calls = []
  const page1 = Array.from({ length: 100 }, (_, i) => ({
    number: i + 1,
    title: `Tracked ${i + 1}`,
    body: `<!-- radar-model-key: model-${i + 1} -->`,
    state: 'closed',
  }))
  const page2 = [
    { number: 101, title: 'PR item', body: '<!-- radar-model-key: ignored-pr -->', state: 'open', pull_request: {} },
    { number: 102, title: 'Older release', body: '<!-- radar-model-key: older-model -->', state: 'closed' },
  ]
  const issues = await listExistingRadarIssues('frankxai/frankx.ai-vercel-website', 'tok', async (_m, path) => {
    calls.push(path)
    return path.endsWith('&page=1') ? page1 : page2
  })
  assert.equal(calls.length, 2)
  assert.match(calls[0], /page=1/)
  assert.match(calls[1], /page=2/)
  assert.equal(issues.length, 101)
  assert.equal(issues.some((i) => i.body.includes('older-model')), true)
  assert.equal(issues.some((i) => i.body.includes('ignored-pr')), false)
})

test('issue title and body sanitize untrusted feed strings and reject non-HTTPS URLs', () => {
  const hostile = {
    key: normalizeModelKey('glm-' + 'x'.repeat(300)),
    canonicalId: 'glm-' + 'x'.repeat(300),
    displayName: 'GLM-5.5 | evil\n<!-- injected --> [click](https://evil.example) ' + 'y'.repeat(120),
    provider: 'zai|<script>',
    modelIds: ['z-ai/glm-5.5|bad`id'],
    sources: ['models.dev\nfake'],
    sourceUrls: [
      'javascript:alert(1)',
      'http://insecure.example/x',
      'https://models.dev/api.json>[evil](https://evil.example)',
      'https://models.dev/api.json',
    ],
    releasedAt: '2026-12-26',
    contextWindow: 1_048_576,
    maxOutputTokens: 131_072,
    inputPricePer1m: 1.5,
    outputPricePer1m: 4.5,
    cachedInputPricePer1m: 0.2,
    modalities: ['text|bad'],
    openWeights: true,
  }
  const title = renderIssueTitle(hostile)
  assert.doesNotMatch(title, /[\r\n]|<!--|-->/)
  assert.ok(title.length <= 160, `title too long: ${title.length}`)
  assert.equal(isValidHttpsUrl('https://models.dev/api.json>[evil](https://evil.example)'), false)
  const body = renderIssueBody(hostile, '2026-12-27T07:00:00Z')
  assert.equal((body.match(/<!--/g) ?? []).length, 1, 'only the canonical dedupe marker comment may appear')
  const sourcesSection = body.slice(body.indexOf('## Sources to verify before authoring'), body.indexOf('## 4-pack playbook checklist'))
  assert.doesNotMatch(sourcesSection, /javascript:alert|http:\/\/insecure\.example|evil\.example/)
  assert.doesNotMatch(body, /javascript:alert|http:\/\/insecure\.example|<script>|\[click\]\(https:\/\/evil\.example\)/)
  assert.match(body, /\\\[click\\\]\(https:\/\/evil\.example\)/)
  assert.doesNotMatch(body, /nothing was posted publicly/i)
  assert.match(sourcesSection, /<https:\/\/models\.dev\/api\.json>/)
})

test('Wave 1 models produce zero false alerts and duplicate issue markers + max-issues cap work', async () => {
  const result = await runRadar({
    config: trackedConfig,
    offline: true,
    nowMs: NOW_MS,
    maxIssues: 2,
    sinceDays: 30,
    fixtures: {
      modelsDev: {
        anthropic: {
          models: {
            'claude-opus-5-6': { name: 'Claude Opus 5.6', release_date: '2026-12-21', limit: { context: 1000000, output: 128000 }, cost: { input: 4, output: 20 } },
            'claude-opus-6-0': { name: 'Claude Opus 6.0', release_date: '2026-12-26', limit: { context: 1000000, output: 128000 }, cost: { input: 5, output: 25 } },
          },
        },
        openai: {
          models: {
            'gpt-6-3-astra': { name: 'GPT-6.3 Astra', release_date: '2026-12-25', limit: { context: 1050000, output: 128000 }, cost: { input: 8, output: 40 } },
            'gpt-6-4-sol': { name: 'GPT-6.4 Sol', release_date: '2026-12-24', limit: { context: 1050000, output: 128000 }, cost: { input: 2, output: 10 } },
          },
        },
      },
      openRouter: {
        data: [
          { id: 'moonshotai/kimi-k3.2-flash', name: 'Kimi K3.2 Flash', created: Math.floor(Date.parse('2026-12-22T00:00:00Z') / 1000) },
          { id: 'z-ai/glm-5.4', name: 'GLM-5.4', created: Math.floor(Date.parse('2026-12-01T00:00:00Z') / 1000) },
          { id: 'z-ai/glm-5.5', name: 'GLM-5.5', created: Math.floor(Date.parse('2026-12-23T00:00:00Z') / 1000) },
        ],
      },
      existingIssues: [
        { number: 42, title: 'Old radar issue', body: '<!-- radar-model-key: claude-opus-6-0 -->', state: 'open' },
      ],
    },
  })

  const keys = result.newReleases.map((c) => c.key)
  assert.equal(keys.includes('claude-opus-5-6'), false)
  assert.equal(keys.includes('kimi-k3-2-flash'), false)
  assert.equal(keys.includes('glm-5-4'), false)
  assert.deepEqual(result.skippedDuplicateIssues, ['claude-opus-6-0'])
  assert.equal(result.openedIssues.length, 2, 'must enforce --max-issues cap')
  assert.equal(hasExistingIssue(result.newReleases[0], [{ number: 1, title: '', body: '<!-- radar-model-key: claude-opus-6-0 -->', state: 'closed' }]), true)

  const sample = detectNewReleases(
    [
      {
        key: 'glm-5-5',
        canonicalId: 'glm-5-5',
        displayName: 'GLM-5.5',
        provider: 'zai',
        modelIds: ['glm-5.5', 'z-ai/glm-5.5'],
        sources: ['models.dev', 'openrouter'],
        sourceUrls: ['https://models.dev/api.json', 'https://openrouter.ai/z-ai/glm-5.5'],
        releasedAt: '2026-12-26',
        contextWindow: 1_048_576,
        maxOutputTokens: 131_072,
        inputPricePer1m: 1.5,
        outputPricePer1m: 4.5,
        cachedInputPricePer1m: 0.2,
        modalities: ['text', 'image', 'video'],
        openWeights: true,
      },
    ],
    trackedConfig,
  )[0]
  assert.match(renderIssueTitle(sample), /\[Model Radar\] New flagship playbook needed: GLM-5\.5 \(glm-5-5\)/)
  const body = renderIssueBody(sample, '2026-12-27T07:00:00Z')
  assert.match(body, /<!-- radar-model-key: glm-5-5 -->/)
  assert.match(body, /\$1\.5 \/ \$4\.5 \/ \$0\.2/)
  assert.match(body, /1,048,576/)
  assert.match(body, /content\/guides\/glm-5-5-prompting-guide\.mdx/)
  assert.match(body, /data\/x-drops\.ts/)
  assert.match(body, /public\/images\/guides\/model-playbooks\/glm-5-5-cheat-card\.png/)
  assert.match(body, /data\/model-arena\.ts/)
  assert.match(body, /Draft 3 X posts locally/)
})

test('data/model-arena.ts stays aligned 1:1 with data/model-registry.json and contains zero invented benchmarks', () => {
  assert.equal(WAVE_1_ARENA_SCORECARDS.length, 3)
  const expectedIds = ['claude-opus-5-6', 'kimi-k3-2-flash', 'glm-5-4']
  assert.deepEqual(
    WAVE_1_ARENA_SCORECARDS.map((c) => c.registryId),
    expectedIds,
  )

  for (const card of WAVE_1_ARENA_SCORECARDS) {
    const entry = registry.models[card.registryId]
    assert.ok(entry, `missing registry entry for ${card.registryId}`)
    assert.equal(card.model, entry.name, `display name mismatch for ${card.registryId}`)
    assert.deepEqual(entry.benchmarks ?? {}, {}, `no unverified benchmarks allowed for ${card.registryId}`)
    assert.equal(card.receiptSlots.length, 3, `${card.registryId} must define exactly 3 reproducible receipt slots`)
    for (const slot of card.receiptSlots) {
      assert.equal(slot.runnerStatus, 'planned')
      assert.equal(slot.status, 'pending_receipt')
      assert.equal(slot.receiptPath, null)
      assert.equal(slot.measuredAt, null)
      assert.equal(slot.scoreSummary, null)
    }
    const serialized = JSON.stringify(card)
    assert.doesNotMatch(serialized, /run-wave1-eval\.ts/)
    assert.doesNotMatch(serialized, /\/newsletter|\/work-with-me/i)
    assert.doesNotMatch(serialized, /65K\+|tens of thousands/i)
  }

  const wave1Section = arenaPageSource.slice(arenaPageSource.indexOf('id="wave-1-authority-heading"'))
  const h2Block = wave1Section.slice(0, wave1Section.indexOf('</h2>'))
  assert.doesNotMatch(h2Block, /\buppercase\b/, 'Wave 1 heading must stay sentence case')
  const h4Start = wave1Section.indexOf('<h4')
  const h4Block = wave1Section.slice(h4Start, wave1Section.indexOf('</h4>', h4Start))
  assert.doesNotMatch(h4Block, /\buppercase\b/, 'Planned receipt slots heading must stay sentence case')

  assert.equal(registry.models['kimi-k3-2-flash'].max_output_tokens, undefined)
  assert.equal(WAVE_1_ARENA_SCORECARDS.find((c) => c.registryId === 'kimi-k3-2-flash').maxOutputTokens, null)
  assert.ok(registry.organizations.moonshot.models.includes('kimi-k3-2-flash'))
  assert.ok(registry.organizations.zai.models.includes('glm-5-4'))
})

test('model-release-radar workflow satisfies schedule, SHA pinning, and expression-injection guards', (t) => {
  if (workflowYaml === null) {
    t.skip('.github/workflows/model-release-radar.yml ships separately in PR #1564 (FRANK_PATHS human gate)')
    return
  }
  assert.match(workflowYaml, /cron:\s*'0 7 \* \* \*'/)
  assert.match(workflowYaml, /persist-credentials:\s*false/)
  assert.match(workflowYaml, /^permissions:\s*\r?\n\s*contents:\s*read/m)
  assert.match(workflowYaml, /actions\/checkout@[0-9a-f]{40}/)
  assert.match(workflowYaml, /actions\/setup-node@[0-9a-f]{40}/)
  const runBlock = workflowYaml.slice(workflowYaml.indexOf('run: |'))
  assert.doesNotMatch(runBlock, /\$\{\{\s*inputs\./, 'inputs must only enter run scripts via env:')
  assert.doesNotMatch(workflowYaml, /OPENAI_API_KEY|ANTHROPIC_API_KEY|OPENROUTER_API_KEY/)
  assert.doesNotMatch(workflowYaml, /never posts publicly/i)
})
