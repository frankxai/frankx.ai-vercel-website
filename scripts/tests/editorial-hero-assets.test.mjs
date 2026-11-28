import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import test from 'node:test'

const root = new URL('../../', import.meta.url)
const { heroes } = JSON.parse(readFileSync(new URL('data/blog-heroes.json', root), 'utf8'))

test('every published gallery and lightbox image exists in public', () => {
  for (const hero of heroes) {
    for (const path of [hero.image, hero.proImage, hero.oldImage].filter(Boolean)) {
      assert.match(path, /^\/(?!\/)/)
      assert.ok(statSync(new URL('public' + path, root)).isFile(), hero.id + ': ' + path)
    }
  }
})

test('recovered covers match the linked article without inheriting a render review', () => {
  for (const hero of heroes.filter(item => item.sourceKind === 'article-cover')) {
    const article = readFileSync(new URL('content' + hero.blog + '.mdx', root), 'utf8')
    const frontmatter = article.split(/^---\s*$/m)[1]
    const cover = frontmatter.match(/^image:\s*['"]?([^'"\n]+)['"]?$/m)
    assert.equal(hero.image, cover?.[1]?.trim(), hero.id)
    assert.equal(hero.score, null, hero.id)
    assert.equal(hero.prompt, null, hero.id)
    assert.equal(hero.model, null, hero.id)
    assert.equal(hero.proImage, undefined, hero.id)
  }
})
