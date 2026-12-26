// Rules for the studio homepage: docs/strategy/HOMEPAGE-STUDIO-CONTRACT.md.
//
// sourceProblems reads the code and runs without a build. renderedProblems reads the HTML a visitor
// gets, so it also covers shared components such as EmailSignup. This file sits in helpers/ on
// purpose: check-contract-guard.mjs refuses a homepage pull request that touches it.

export const HEADLINE = 'Get extraordinary with AI'

// Component name, and the value of data-home-section on the rendered section.
export const SECTIONS = [
  ['StudioOpening', 'opening'],
  ['SystemsRoom', 'systems'],
  ['EcosystemAtlas', 'atlas'],
  ['ReleaseRoom', 'release'],
  ['CharacterRoom', 'cast'],
  ['BookShelf', 'books'],
  ['WritingRoom', 'writing'],
  ['MoreRooms', 'more'],
  ['FounderInvitation', 'founders'],
  ['StudioLetters', 'letters'],
  ['StudioQuestions', 'questions'],
]

/** What each section has to link to. The opening's two buttons are checked by their words. */
export const ROUTES = {
  systems: ['/acos', '/ai-architecture', '/products'],
  atlas: ['/ai-architecture', '/acos', '/library', '/music', '/ecosystem'],
  release: ['/music', '/music-lab'],
  cast: ['/frankx', '/frank-riemer', '/guides/mini-me-storyboard'],
  books: ['/books'],
  writing: ['/blog', '/library'],
  more: ['/ecosystem', '/map', '/design-lab', '/lab', '/guides', '/students', '/watch', '/mental-models', '/tools'],
  founders: ['/start', '/founder-stack', '/founders-circle'],
}

/** The homepage answered six questions on 22 December 2026. More is fine, fewer is a loss. */
export const QUESTIONS = 6

const PROPS = ['books', 'faqs', 'latestPosts', 'featuredTrack']
const HANDED_ON = [
  ['StudioOpening', 'featuredTrack'],
  ['ReleaseRoom', 'featuredTrack'],
  ['BookShelf', 'books'],
  ['WritingRoom', 'latestPosts'],
  ['StudioQuestions', 'faqs'],
]

const withoutComments = (source) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1')

function collector() {
  const found = []
  return { found, need: (ok, message) => ok || found.push(message) }
}

/** `page` is app/page.tsx, `home` is HomeStudio.tsx, `parts` is everything in components/home/studio. */
export function sourceProblems({ page, home, parts, hasOrigin }) {
  const { found, need } = collector()
  const order = withoutComments(home)
  const all = withoutComments(`${home}\n${parts}`)

  for (const prop of PROPS) {
    need(new RegExp(`<HomeStudio\\b[^>]*\\b${prop}=\\{`).test(page), `HomeStudio does not receive ${prop}`)
  }
  for (const [room, prop] of HANDED_ON) {
    need(new RegExp(`<${room}\\b[^>]*\\b${prop}=\\{${prop}\\}`).test(order), `${room} does not receive ${prop}`)
  }
  const positions = SECTIONS.map(([name]) => order.search(new RegExp(`<${name}\\b`)))
  SECTIONS.forEach(([name], i) => need(positions[i] >= 0, `section missing: ${name}`))
  need(positions.every((at, i) => i === 0 || at > positions[i - 1]), 'sections are out of order')

  need(all.includes(`const heroHeadline = '${HEADLINE}'`), 'headline changed')
  const ambitions = [...(all.match(/const heroAmbitions = \[([\s\S]*?)\n\]/)?.[1] ?? '').matchAll(/\['([^']+)', '([^']+)'\]/g)]
    .map((m) => `${m[1]} ${m[2]}`)
  need(ambitions.length >= 4 && ambitions.length <= 10, `keep 4 to 10 rotating lines, found ${ambitions.length}`)
  need(ambitions[0] === 'Build your AI OS', 'the first rotating line is the one shown without motion')
  need(ambitions.every((line) => line.length <= 40 && !/[.!]$/.test(line)), 'a rotating line is too long or ends in a full stop')
  need(/\{[^{}]*heroAmbitions\[/.test(all), 'the rotating line is never shown')
  need(/\bset(?:Interval|Timeout)\(/.test(all), 'the rotating line never changes')
  const pause = all.match(/<button\b(?:(?!<\/button>)[\s\S])*?changing headline(?:(?!<\/button>)[\s\S])*/)?.[0] ?? ''
  need(/\bonClick=\{/.test(pause), 'the pause button does nothing')
  need(/useReducedMotion|prefers-reduced-motion/.test(all), 'reduced motion is not handled')
  need(/<EmailSignup\b/.test(all), 'the newsletter must use the shared sign-up form')
  need(
    /<FeaturedTrackPlayer\b[^>]*\btrack=\{/.test(all) || (/\buseMusicRuntime\(\)/.test(all) && /\.selectSuno\(/.test(all)),
    'the release must play through the shared music player',
  )

  need(!/\bautoPlay\b(?!=\{false\})|autoplay=(?:1|true)/.test(all), 'media must never start by itself')
  for (const [, image] of all.matchAll(/["'](\/images\/(?:home|flagship-preview)\/[^"']+)["']/g)) {
    need(hasOrigin(image), `no origin file for ${image}`)
  }
  return found
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#x27': "'", '#39': "'" }
const textOf = (html) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(#?\w+);/g, (all, name) => ENTITIES[name] ?? all)
    .replace(/\s+/g, ' ')
    .trim()

const NAMES = new Set(['Frank', 'FrankX', 'Mini', 'Music', 'Design', 'Lab', 'Claude', 'Amsterdam', 'Oracle', 'Arcanea'])

/** True for "Get Extraordinary With AI" and "GET EXTRAORDINARY", false for "Meet Mini Frank". */
function shouts(heading) {
  const words = heading.split(' ').map((word) => word.replace(/[^\p{L}]/gu, '')).filter((word) => word.length > 3)
  if (words.length > 1 && words.every((word) => word === word.toUpperCase())) return true
  const later = words.slice(1).filter((word) => !NAMES.has(word))
  return later.length > 1 && later.every((word) => /^\p{Lu}/u.test(word))
}

const SIZE = /^text-(?:(?:xs|sm|base|lg|\d?xl)(?:\/|$)|\[(?:clamp\(|min\(|max\(|calc\(|length:|[\d.]))/
function isSmall(base) {
  if (/^text-(?:xs|sm)(?:\/|$)/.test(base)) return true
  const size = base.match(/^text-\[(?:clamp\()?(\d*\.?\d+)(px|rem|em)/)
  return Boolean(size) && Number(size[1]) * (size[2] === 'px' ? 1 : 16) < 16
}

/** Small sizes that apply to an element: its own, plus the ones it inherits and does not replace. */
function smallSizes(classes, inherited) {
  let sizes = classes
    .map((token) => ({ token, variant: token.includes(':'), base: token.slice(token.lastIndexOf(':') + 1) }))
    .map((size) => ({ ...size, important: size.base.startsWith('!'), base: size.base.replace(/^!/, '') }))
    .filter((size) => SIZE.test(size.base))
  if (sizes.some((size) => size.important && !size.variant)) sizes = sizes.filter((size) => size.important)
  const own = sizes.filter((size) => isSmall(size.base)).map((size) => size.token)
  return sizes.some((size) => !size.variant) ? own : [...inherited, ...own]
}

const VOID = new Set(['area', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])
const unescape = (value) => value.replace(/&(#?\w+);/g, (all, name) => ENTITIES[name] ?? all)

/** The widths the contract asks to look at: phone, tablet, desktop. */
const WIDTHS = [375, 768, 1440]
const BREAKPOINTS = { xs: 475, sm: 640, md: 768, lg: 1024, xl: 1280, '2xl': 1536 }

/** From which width a class applies: 0 without a variant, null when it does not apply here. */
function appliesFrom(token, width) {
  const variant = token.includes(':') ? token.slice(0, token.lastIndexOf(':')) : ''
  if (variant === '') return 0
  const [, max, name, pixels] = variant.match(/^(max-|min-)?(?:(xs|sm|md|lg|xl|2xl)|\[(\d+)px\])$/) ?? []
  const limit = name ? BREAKPOINTS[name] : Number(pixels)
  if (!limit) return null
  if (max === 'max-') return width < limit ? 1 : null
  return width >= limit ? limit : null
}

function isHidden(tag, attributes, width) {
  if (/\shidden(?=[\s=/]|$)/.test(attributes.replace(/"[^"]*"/g, ''))) return true
  if (/\sstyle="[^"]*(?:display:\s*none|visibility:\s*hidden)/.test(attributes)) return true
  const classes = unescape(attributes.match(/\sclass="([^"]*)"/)?.[1] ?? '').split(/\s+/)
  const last = (names) =>
    classes
      .map((token) => ({ base: token.slice(token.lastIndexOf(':') + 1).replace(/^!/, ''), from: appliesFrom(token, width) }))
      .filter((rule) => rule.from !== null && names.test(rule.base))
      .sort((a, b) => a.from - b.from)
      .at(-1)?.base
  // Smaller parts may fade in or speak to screen readers only. The page and its sections may not.
  if (tag === 'main' || /\sdata-home-section=/.test(attributes)) {
    if (last(/^(?:not-)?sr-only$/) === 'sr-only' || last(/^opacity-/) === 'opacity-0') return true
  }
  return last(/^(?:hidden|block|flex|grid|table|contents|flow-root|inline(?:-\w+)?)$/) === 'hidden' || last(/^(?:visible|invisible)$/) === 'invisible'
}

/** The HTML without elements that are hidden at this screen width. */
function visible(html, width) {
  let out = ''
  let skipped = null
  for (const [piece, close, tag, attributes] of html.matchAll(/<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|[^">])*)>|[^<]+|</g)) {
    const opens = tag && !close && !VOID.has(tag) && !attributes.endsWith('/')
    if (skipped) {
      if (tag === skipped.tag) skipped.depth += close ? -1 : Number(opens)
      if (skipped.depth === 0) skipped = null
    } else if (tag && !close && isHidden(tag, attributes, width)) {
      if (opens) skipped = { tag, depth: 1 }
    } else {
      out += piece
    }
  }
  return out
}

/** Small sizes on text a visitor sees. Icons, empty elements and screen reader text do not count. */
function smallText(html) {
  const found = new Set()
  const open = [{ tag: '', small: [], hidden: false }]
  for (const [, close, tag, attributes, words] of html.matchAll(/<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|[^">])*)>|([^<]+)/g)) {
    const parent = open.at(-1)
    if (words !== undefined) {
      if (unescape(words).trim() && !parent.hidden) parent.small.forEach((token) => found.add(token))
      continue
    }
    if (close) {
      const at = open.findLastIndex((element) => element.tag === tag)
      if (at > 0) open.length = at
      continue
    }
    const classes = unescape(attributes.match(/\sclass="([^"]*)"/)?.[1] ?? '').split(/\s+/)
    const element = {
      tag,
      small: smallSizes(classes, parent.small),
      hidden: parent.hidden || tag === 'svg' || classes.includes('sr-only'),
    }
    // A form field shows what a visitor types, so its own size counts.
    if (tag === 'input' && !element.hidden && !/type="(?:hidden|range|checkbox|radio)"/.test(attributes)) {
      element.small.forEach((token) => found.add(token))
    }
    if (!VOID.has(tag) && !attributes.endsWith('/')) open.push(element)
  }
  return [...found]
}

/** The questions and answers the page declares to search engines, whatever way the source writes them. */
function declaredQuestions(html) {
  const declared = []
  const visit = (node) => {
    if (Array.isArray(node)) return node.forEach(visit)
    if (!node || typeof node !== 'object') return
    if (node['@type'] === 'Question') {
      declared.push({ question: String(node.name).replace(/\s+/g, ' ').trim(), answer: String(node.acceptedAnswer?.text ?? '') })
    }
    Object.values(node).forEach(visit)
  }
  for (const [, json] of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) visit(JSON.parse(json))
  return declared
}

const enabled = (tag) => Boolean(tag) && !/\sdisabled(?=[\s=/>])/.test(tag.replace(/\bclass="[^"]*"/g, ''))

/** `html` is the served page. `release` is the title in data/homepage-featured-release.ts. */
export function renderedProblems(html, { release }) {
  const at = new Map()
  for (const width of WIDTHS) {
    for (const problem of problemsAt(width, html, release)) at.set(problem, [...(at.get(problem) ?? []), width])
  }
  return [...at].map(([problem, widths]) => (widths.length === WIDTHS.length ? problem : `${problem} (at ${widths.join(' and ')} pixels)`))
}

function problemsAt(width, html, release) {
  const { found, need } = collector()
  const questions = declaredQuestions(html)
  const clean = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|template)\b[\s\S]*?<\/\1>/g, '')
  const main = visible(clean, width).match(/<main\b[\s\S]*<\/main>/)?.[0] ?? ''
  const text = textOf(main)

  const marks = [...main.matchAll(/<section\b[^>]*\bdata-home-section="([^"]+)"/g)]
  need(marks.map((m) => m[1]).join() === SECTIONS.map(([, id]) => id).join(), `sections on the page: ${marks.map((m) => m[1]).join(', ')}`)
  const section = {}
  marks.forEach((m, i) => (section[m[1]] = main.slice(m.index, marks[i + 1]?.index)))
  const linksIn = (id) => [...(section[id] ?? '').matchAll(/<a\b[^>]*\bhref="([^"#?]*)[^"]*"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({ to: m[1], text: textOf(m[2]) }))
  const button = (to, label) => linksIn('opening').some((link) => link.to === to && link.text.includes(label))
  const inside = (id, pattern) => pattern.test(section[id] ?? '')
  const says = (id, words) => textOf(section[id] ?? '').includes(words)
  // Entries count when they show something: words, or a cover with a description.
  const entries = (id, prefix) => {
    const found = [...(section[id] ?? '').matchAll(/<a\b[^>]*\bhref="([^"#?]*)[^"]*"[^>]*>([\s\S]*?)<\/a>/g)]
    return new Set(found.filter((m) => m[1].startsWith(`${prefix}/`) && (textOf(m[2]) !== '' || /<img\b[^>]*\salt="[^"]*[^"\s]/.test(m[2]))).map((m) => m[1])).size
  }

  const headings = [...main.matchAll(/<h([1-3])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({ level: m[1], text: textOf(m[2]) }))
  const first = headings.filter((h) => h.level === '1')
  need(first.length === 1 && first[0].text === HEADLINE, `the h1 must read "${HEADLINE}" and nothing else`)
  // Level 3 holds titles of books and articles, which keep their own style. So does the release.
  for (const heading of headings.filter((h) => h.level !== '3' && h.text !== release)) {
    need(!/\.$/.test(heading.text), `heading ends in a full stop: ${heading.text}`)
    need(!shouts(heading.text), `heading is not in sentence case: ${heading.text}`)
  }

  need(says('opening', 'Build your AI OS'), 'the first rotating line is not in the opening')
  need(inside('opening', /<button\b[^>]*aria-label="(?:Pause|Play) changing headline"/), 'the pause button is not in the opening')
  // A static import adds a hash: music-lab-studio-v2.1234abcd.webp or obsidian-prism-hero.1234abcd.webp.
  need(
    inside('opening', /(?:music-lab-studio-v2|obsidian-prism-hero)(?:\.[\w-]+)?\.webp/),
    'the opening hero image is missing',
  )
  need(button('/architect', 'Meet your AI Architect'), 'first button missing')
  need(button('/work-with-me', 'Work with Frank'), 'second button missing')
  const buttons = (section.opening ?? '').match(/<button\b[\s\S]*?<\/button>/g) ?? []
  const play = buttons.filter((html) => /\b(?:Play|Listen)\b(?! changing)/.test(html))
  need(says('opening', release) && play.some((html) => enabled(html.match(/^<button[^>]*>/)[0])), 'the release cannot be played in the opening')

  need(says('release', release), 'the current release is not in its section')
  need(says('cast', 'Mini Frank') && says('cast', 'FRANK-Ω'), 'the cast needs Mini Frank and FRANK-Ω')
  need(entries('books', '/books') >= 3, 'the shelf shows fewer than three books')
  need(entries('writing', '/blog') >= 4, 'fewer than four articles')
  const form = (section.letters ?? '').match(/<form\b[\s\S]*?<\/form>/)?.[0] ?? ''
  need(enabled(form.match(/<input\b[^>]*type="email"[^>]*>/)?.[0]), 'the newsletter form has no usable email field')
  need(enabled(form.match(/<button\b[^>]*type="submit"[^>]*>/)?.[0]), 'the newsletter form cannot be sent')
  need(questions.length >= QUESTIONS, `expected at least ${QUESTIONS} questions, found ${questions.length}`)
  need(questions.every(({ question }) => says('questions', question)), 'a declared question is not on the page')
  // A closed answer may be hidden until a visitor opens it, but it has to be in the page.
  const squeeze = (value) => value.replace(/\s+/g, '')
  const last = squeeze(textOf(clean.slice(Math.max(0, clean.indexOf('data-home-section="questions"')))))
  need(questions.every(({ answer }) => answer.trim() !== '' && last.includes(squeeze(answer))), 'a question has no answer on the page')

  for (const [, id] of SECTIONS.slice(1)) {
    const title = (section[id] ?? '').match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/)?.[1] ?? ''
    need(textOf(title) !== '', `section without a heading: ${id}`)
    const links = linksIn(id).filter((link) => link.text !== '').map((link) => link.to)
    for (const route of ROUTES[id] ?? []) need(links.includes(route), `no link to ${route} in ${id}`)
  }

  need(text.includes('Not affiliated with, endorsed by, or sponsored by Oracle'), 'the Oracle sentence is missing')
  need(!/€|\bEUR\b|\$\s?\d/.test(text), 'no prices on the homepage')
  need(
    !/\b(?:Senior|Lead|Principal|Chief|Head|Innovation|Systems?|Solutions?|Enterprise|Cloud|Agentic)\s+(?:AI\s+)?Architect\b/.test(text),
    'the title is AI Architect',
  )

  const tokens = [...main.matchAll(/\bclass="([^"]*)"/g)].flatMap((m) => m[1].replace(/&amp;/g, '&').split(/\s+/))
  need(!tokens.some((token) => /(?:^|:)uppercase$/.test(token)), 'no all caps')
  const small = smallText(main)
  need(small.length === 0, `text smaller than 16px: ${small.join(', ')}`)
  return found
}
