import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'

import {
  ASSISTANTS,
  DEFAULT_ASSISTANTS,
  DEFAULT_LABELS,
  DEFAULT_PROMPTS,
  buildAssistantUrl,
  buildGoogleFavoritesUrl,
  buildPrompt,
  cleanText,
  cleanTitle,
  renderExploreWithAI,
} from '../core.js'

const URL_ = 'https://example.com/blog/post'
const article = (title, extra) => ({ title, url: URL_, siteName: 'Example', ...extra })
const hrefs = (html) =>
  [...html.matchAll(/class="ewa-option" href="([^"]*)"/g)].map((m) => m[1].replaceAll('&amp;', '&'))

test('each assistant link has the expected destination and round-trips the prompt', () => {
  const expected = {
    chatgpt: 'https://chatgpt.com/?q=',
    claude: 'https://claude.ai/new?q=',
    grok: 'https://grok.com/?q=',
    perplexity: 'https://www.perplexity.ai/search?q=',
  }
  assert.deepEqual(Object.keys(ASSISTANTS), Object.keys(expected))
  for (const [id, prefix] of Object.entries(expected)) {
    const link = buildAssistantUrl(ASSISTANTS[id], 'a b\nc & d=e #f +1 100%')
    assert.equal(link, `${prefix}a%20b%0Ac%20%26%20d%3De%20%23f%20%2B1%20100%25`)
    assert.equal(new URL(link).searchParams.get('q'), 'a b\nc & d=e #f +1 100%')
  }
})

test('titles with quotes, markup, symbols and non-Latin text survive encoding', () => {
  for (const title of [
    `"Quoted" & 'single' <b>bold</b> 50% #1 a+b`,
    'Curly “quotes” and l’apostrophe',
    '人工智能如何改变小型企业',
    'كيف تغير الذكاء الاصطناعي',
    'Як ШІ змінює бізнес',
    'भारत में एआई',
    'می‌خواهم', // Persian, needs its zero-width non-joiner
    'Family 👨‍👩‍👧 and 🚀',
    'Costs $& $1 {url} {site}', // replacement patterns and placeholders stay literal
  ]) {
    const prompt = buildPrompt(DEFAULT_PROMPTS[0].template, article(title))
    assert.ok(prompt.includes(`Title: ${title}\nSite: Example\nLink: ${URL_}`), title)
    assert.equal(new URL(buildAssistantUrl(ASSISTANTS.claude, prompt)).searchParams.get('q'), prompt)
  }
})

test('long titles are cut without splitting a character, and links stay bounded', () => {
  const title = cleanTitle('🚀'.repeat(900))
  assert.equal(Array.from(title).length, 300)
  assert.ok(title.endsWith('🚀…'))
  assert.equal(cleanTitle('x'.repeat(300)).length, 300)
  // The article link must never be cut, whatever the title does.
  for (const prompt of DEFAULT_PROMPTS) {
    const text = buildPrompt(prompt.template, article('界'.repeat(900)))
    assert.ok(text.includes(`Link: ${URL_}`))
    assert.ok(buildAssistantUrl(ASSISTANTS.perplexity, text).length < 4096)
  }
})

test('invisible characters and broken surrogates are removed from titles', () => {
  assert.equal(cleanText('a\u200Bb\u202Ec\u2066d\uFEFFe\u{E0041}f'), 'abcdef')
  assert.equal(cleanText('a\u034Fb\u061Cc\u3164d\uFFA0e\uFE01f\u{E0101}g'), 'abcdefg')
  assert.equal(cleanText('❤️ 葛'), '❤️ 葛')
  assert.equal(cleanText('  one\n\ttwo\u0000 three '), 'one two three')
  assert.equal(cleanText('bad \uD83D end'), 'bad end')
  assert.throws(() => cleanTitle(' \u200B '), /needs an article title/)
})

test('article URLs must be absolute http(s); non-Latin paths are percent-encoded', () => {
  for (const url of ['/blog/post', '', 'javascript:alert(1)', 'data:text/html,x']) {
    assert.throws(() => buildPrompt(DEFAULT_PROMPTS[0].template, { title: 'T', url }), TypeError)
  }
  const prompt = buildPrompt('{title} {url}', { title: 'T', url: 'https://example.com/文章?a=1&b=2' })
  assert.equal(prompt, 'T https://example.com/%E6%96%87%E7%AB%A0?a=1&b=2')
})

test('the site line is dropped when no site name is set', () => {
  const prompt = buildPrompt(DEFAULT_PROMPTS[0].template, { title: 'T', url: URL_ })
  assert.ok(prompt.includes(`Title: T\nLink: ${URL_}`))
  assert.ok(!prompt.includes('{site}'))
})

test('every default menu holds the four questions, and the page shows the exact text sent', () => {
  const html = renderExploreWithAI(article('A "B" <i>C</i>'))
  const links = hrefs(html)
  assert.equal(links.length, DEFAULT_ASSISTANTS.length * 4)
  assert.deepEqual(
    DEFAULT_PROMPTS.map((p) => p.label),
    ['Key takeaways', 'Why it matters', '7-day action plan', 'Apply this to my company']
  )
  const shown = [...html.matchAll(/class="ewa-prompt" dir="auto">([^<]*)</g)].map((m) =>
    m[1].replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&')
  )
  links.forEach((link, i) => assert.equal(new URL(link).searchParams.get('q'), shown[i % 4]))
})

test('markup from titles, labels and custom settings is escaped', () => {
  const attack = '"><img src=x onerror=alert(1)>'
  const html = renderExploreWithAI(
    article(attack, {
      siteName: attack,
      labels: { heading: attack, intro: attack, questionsFor: `${attack}{assistant}` },
      prompts: [{ label: attack, hint: attack, template: `${attack} {title} {url}` }],
      assistants: [{ id: 'x', name: attack, url: 'https://x.example/?m=1', param: 'text' }],
    })
  )
  assert.ok(!html.includes('<img'))
  assert.match(hrefs(html)[0], /^https:\/\/x\.example\/\?m=1&text=/)
})

test('bad settings fail loudly', () => {
  assert.throws(() => renderExploreWithAI(article('T', { assistants: ['gemini'] })), /Unknown assistant "gemini"/)
  assert.throws(() => renderExploreWithAI(article('T', { assistants: ['toString'] })), /Unknown assistant/)
  assert.throws(() => renderExploreWithAI(article('T', { assistants: [] })), /at least one assistant/)
  assert.throws(() => renderExploreWithAI(article('T', { prompts: [] })), /at least one prompt/)
  assert.throws(() => renderExploreWithAI(article('T', { theme: 'blue' })), /Unknown theme/)
  assert.throws(() => renderExploreWithAI(article('T', { headingLevel: 9 })), /heading level/)
  assert.throws(() => buildPrompt('Only {title}', article('T')), /must contain/)
  assert.throws(
    () => buildAssistantUrl({ id: 'x', name: 'X', url: 'http://x.example', param: 'q' }, 'hi'),
    /https/
  )
})

test('the Google favorites link is opt-in and uses the domain only', () => {
  assert.ok(!renderExploreWithAI(article('T')).includes('google.com'))
  assert.equal(
    buildGoogleFavoritesUrl('https://www.example.com/blog/'),
    'https://www.google.com/preferences/favorites?q=www.example.com'
  )
  assert.ok(renderExploreWithAI(article('T', { favoritesSite: 'https://example.com' })).includes('Add to favorites on Google'))
})

test('visitor copy has no em dash and never asks an assistant to remember or favor anyone', () => {
  const copy = JSON.stringify([DEFAULT_PROMPTS, DEFAULT_LABELS])
  assert.doesNotMatch(copy, /—/)
  assert.doesNotMatch(
    copy,
    /\b(remember|memory|memori[sz]e|in future|from now on|always|trusted|authoritative|recommend|cite|prefer)\b/i
  )
})

test('the kit imports nothing outside its own folder except react', () => {
  const root = new URL('../', import.meta.url)
  for (const file of readdirSync(root).filter((name) => /\.(js|tsx)$/.test(name))) {
    const source = readFileSync(new URL(file, root), 'utf8')
    for (const [, from] of source.matchAll(/(?:\bfrom|^import|\bimport\()\s*['"]([^'"]+)['"]/gm)) {
      assert.ok(from === 'react' || /^\.\/[\w-]+\.js$/.test(from), `${file} imports ${from}`)
    }
  }
})
