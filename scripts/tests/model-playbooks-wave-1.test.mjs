import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

import { getGuide } from '../../lib/guides.ts'
import { X_DROPS } from '../../data/x-drops.ts'
import { WAVE_1_ARENA_SCORECARDS } from '../../data/model-arena.ts'
import { MODEL_PLAYBOOKS } from '../../lib/llm-hub/articles.ts'
import { MODEL_EDITORIAL } from '../../lib/llm-hub/editorial.ts'

const ROOT = process.cwd()
const MAX_PNG_BYTES = 1024 * 1024

const PLAYBOOKS = [
  {
    guideSlug: 'claude-opus-5-6-prompting-guide',
    dropSlug: 'claude-opus-5-6-prompt-sheet',
    image: '/images/guides/model-playbooks/claude-opus-5-6-cheat-card.png',
    mustMention: ['output_config.effort', '128000', '1-hour', 'CLAUDE.md', 'schema_enforcement_failed'],
  },
  {
    guideSlug: 'kimi-k3-2-flash-prompting-guide',
    dropSlug: 'kimi-k3-2-flash-prompt-sheet',
    image: '/images/guides/model-playbooks/kimi-k3-2-flash-cheat-card.png',
    mustMention: ['$0.006', '$0.30', 'AGENTS.md', 'reasoning_effort', '98%'],
  },
  {
    guideSlug: 'glm-5-4-prompting-guide',
    dropSlug: 'glm-5-4-prompt-sheet',
    image: '/images/guides/model-playbooks/glm-5-4-cheat-card.png',
    mustMention: ['Loop Transformer', 'clear_thinking', 'tool_stream', 'top_p', 'Generalized Coding'],
  },
]

test('all 3 Wave 1 prompting playbooks load cleanly with FAQ/decision schema and required sections', () => {
  const imageHashes = new Set()

  for (const item of PLAYBOOKS) {
    const guide = getGuide(item.guideSlug)
    assert.ok(guide, `guide missing: ${item.guideSlug}`)
    assert.equal(guide.image, item.image)
    assert.ok(guide.faqs && guide.faqs.length >= 4, `${item.guideSlug} needs >= 4 FAQs`)
    assert.ok(guide.decisions && guide.decisions.length >= 2, `${item.guideSlug} needs >= 2 decisions`)

    for (const heading of ['TL;DR', 'Harness matrix', 'Starlight Kernel overlay', 'GenCreator', '/inner-circle']) {
      assert.ok(guide.content.includes(heading), `${item.guideSlug} missing required section/link: ${heading}`)
    }
    for (const token of item.mustMention) {
      assert.ok(guide.content.includes(token), `${item.guideSlug} missing spec token: ${token}`)
    }

    assert.ok(!guide.content.includes('/newsletter'), `${item.guideSlug} must not link to /newsletter`)
    assert.ok(!guide.content.includes('/work-with-me'), `${item.guideSlug} must not link to /work-with-me`)
    const proseWithoutFences = guide.content.replace(/```[\s\S]*?```/g, '')
    assert.ok(!/^#\s+/m.test(proseWithoutFences), `${item.guideSlug} must not duplicate H1 inside MDX body`)

    const imgDisk = join(ROOT, 'public', item.image.replace(/^\//, ''))
    assert.ok(existsSync(imgDisk), `missing cheat card PNG: ${imgDisk}`)
    const bytes = statSync(imgDisk).size
    assert.ok(bytes > 50_000 && bytes <= MAX_PNG_BYTES, `PNG size out of bounds (${bytes} bytes): ${imgDisk}`)
    const hash = createHash('sha256').update(readFileSync(imgDisk)).digest('hex')
    assert.ok(!imageHashes.has(hash), `duplicate cheat card bytes for ${item.guideSlug}`)
    imageHashes.add(hash)
  }
})

test('all 3 Wave 1 /x drops resolve to canonical guides and cheat card PNGs', () => {
  for (const item of PLAYBOOKS) {
    const drop = X_DROPS.find((d) => d.slug === item.dropSlug)
    assert.ok(drop, `missing X drop: ${item.dropSlug}`)
    assert.equal(drop.type, 'prompt')
    assert.equal(drop.guideUrl, `/guides/${item.guideSlug}`)
    assert.equal(drop.cheatCardImage, item.image)
    assert.ok(drop.copyablePrompt.length > 150, `${item.dropSlug} copyablePrompt too short`)
    assert.ok(!drop.copyablePrompt.includes('/newsletter'))
    assert.ok(!drop.copyablePrompt.includes('/work-with-me'))
  }
})

test('local X post drafts file contains 9 drafts (3 per model) with no banned links', () => {
  const draftsPath = join(ROOT, 'content/social/model-playbooks-wave-1-x-drafts.md')
  assert.ok(existsSync(draftsPath), 'missing local X drafts file')
  const text = readFileSync(draftsPath, 'utf8')
  const drafts = text.match(/^### Draft \d+/gm) ?? []
  assert.equal(drafts.length, 9, `expected 9 X drafts, got ${drafts.length}`)
  assert.ok(!text.includes('/newsletter'))
  assert.ok(!text.includes('/work-with-me'))
  assert.ok(text.includes('https://www.frankx.ai/inner-circle'))
})

test('Wave 1 models wire registry, live OpenRouter IDs, editorial playbooks, and planned Arena slots', () => {
  const registry = JSON.parse(readFileSync(join(ROOT, 'data/model-registry.json'), 'utf8'))
  const expected = [
    { id: 'claude-opus-5-6', openrouterId: 'anthropic/claude-opus-5.6', guideSlug: 'claude-opus-5-6-prompting-guide', dropSlug: 'claude-opus-5-6-prompt-sheet' },
    { id: 'kimi-k3-2-flash', openrouterId: 'moonshotai/kimi-k3.2-flash', guideSlug: 'kimi-k3-2-flash-prompting-guide', dropSlug: 'kimi-k3-2-flash-prompt-sheet' },
    { id: 'glm-5-4', openrouterId: 'z-ai/glm-5.4', guideSlug: 'glm-5-4-prompting-guide', dropSlug: 'glm-5-4-prompt-sheet' },
  ]

  for (const item of expected) {
    assert.ok(registry.models[item.id], `missing registry entry: ${item.id}`)
    assert.equal(MODEL_EDITORIAL[item.id]?.openrouterId, item.openrouterId, `openrouterId mismatch for ${item.id}`)
    assert.deepEqual(MODEL_PLAYBOOKS[item.id], { guideSlug: item.guideSlug, dropSlug: item.dropSlug })
    assert.ok(getGuide(item.guideSlug), `missing guide for ${item.id}`)
    assert.ok(X_DROPS.some((d) => d.slug === item.dropSlug), `missing drop for ${item.id}`)

    const card = WAVE_1_ARENA_SCORECARDS.find((c) => c.registryId === item.id)
    assert.ok(card, `missing arena scorecard for ${item.id}`)
    assert.equal(card.receiptSlots.length, 3, `${item.id} should have 3 planned receipt slots`)
    for (const slot of card.receiptSlots) {
      assert.equal(slot.status, 'pending_receipt')
      assert.equal(slot.runnerStatus, 'planned')
      assert.equal(slot.receiptPath, null)
      assert.equal(slot.measuredAt, null)
      assert.equal(slot.scoreSummary, null)
    }
  }
})

test('LLM Hub model page, llms.txt, and Kimi guide stay aligned', () => {
  const slugPage = readFileSync(join(ROOT, 'app/llm-hub/[slug]/page.tsx'), 'utf8')
  assert.match(slugPage, /playbookForModel/)
  assert.match(slugPage, /href="\/research\/model-arena"/)
  assert.doesNotMatch(slugPage, /\/ai-ops\/models-2026/)

  const llms = readFileSync(join(ROOT, 'app/llms.txt/route.ts'), 'utf8')
  assert.match(llms, /\$\{SITE_URL\}\/x\)/)
  assert.match(llms, /\$\{SITE_URL\}\/llm-hub\)/)
  assert.match(llms, /\$\{SITE_URL\}\/research\/model-arena\)/)

  const kimi = readFileSync(join(ROOT, 'content/guides/kimi-k3-2-flash-prompting-guide.mdx'), 'utf8')
  assert.match(kimi, /`kimi-k3\.2-flash`/)
  assert.match(kimi, /moonshotai\/kimi-k3\.2-flash/)

  assert.match(MODEL_EDITORIAL['claude-opus-5-6']?.watchOut ?? '', /Default output_config\.effort is medium/)
  assert.doesNotMatch(MODEL_EDITORIAL['claude-opus-5-6']?.watchOut ?? '', /Default effort is high/)

  const arenaData = readFileSync(join(ROOT, 'data/model-arena.ts'), 'utf8')
  assert.match(arenaData, /usage\.prompt_tokens_details\.cached_tokens/)
  assert.doesNotMatch(arenaData, /usage\.cached_tokens/)

  const hubPage = readFileSync(join(ROOT, 'app/llm-hub/page.tsx'), 'utf8')
  assert.match(hubPage, /href="\/research\/model-arena#wave-1-authority-heading"/)
  assert.doesNotMatch(hubPage, /#wave-1-model-playbooks/)
  const wave1Start = hubPage.indexOf('aria-labelledby="wave-1-playbooks"')
  const wave1Head = hubPage.slice(wave1Start, hubPage.indexOf('<h2', wave1Start))
  assert.doesNotMatch(wave1Head, /\buppercase\b/)
})
