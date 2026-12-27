import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

import { getGuide } from '../../lib/guides.ts'
import { X_DROPS } from '../../data/x-drops.ts'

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
