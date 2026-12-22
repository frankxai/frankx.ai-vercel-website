import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

// Acceptance rules for the studio homepage: docs/strategy/HOMEPAGE-STUDIO-CONTRACT.md.
// They bind once app/page.tsx renders HomeStudio. Until then only the self-test below does work.

const ROOT = fileURLToPath(new URL('../../', import.meta.url))

const SECTIONS = [
  'StudioOpening',
  'SystemsRoom',
  'ReleaseRoom',
  'CharacterRoom',
  'BookShelf',
  'WritingRoom',
  'MoreRooms',
  'FounderInvitation',
  'StudioLetters',
  'StudioQuestions',
]

const ROUTES = [
  '/architect',
  '/work-with-me',
  '/acos',
  '/ai-architecture',
  '/products',
  '/music',
  '/music-lab',
  '/frankx',
  '/books',
  '/blog',
  '/library',
  '/ecosystem',
  '/design-lab',
  '/guides',
  '/mental-models',
  '/tools',
  '/start',
  '/founder-stack',
  '/founders-circle',
]

const withoutComments = (source) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1')

/** Returns every broken rule. `page` is app/page.tsx, `home` is HomeStudio.tsx, `parts` is components/home/studio/**. */
function problems({ page, home, parts, hasOrigin }) {
  const found = []
  const need = (ok, message) => ok || found.push(message)
  const order = withoutComments(home)
  const all = withoutComments(`${home}\n${parts}`)

  need(!/<HomePageElite\b/.test(page), 'app/page.tsx renders two homepages')
  for (const prop of ['books', 'faqs', 'latestPosts', 'featuredTrack']) {
    need(new RegExp(`<HomeStudio\\b[\\s\\S]*?\\b${prop}=\\{`).test(page), `HomeStudio does not receive ${prop}`)
  }

  const positions = SECTIONS.map((name) => order.search(new RegExp(`<${name}\\b`)))
  SECTIONS.forEach((name, i) => need(positions[i] >= 0, `section missing: ${name}`))
  need(positions.every((at, i) => i === 0 || at > positions[i - 1]), 'sections are out of order')

  need((all.match(/<h1\b/g) ?? []).length === 1, 'the page needs exactly one h1')
  need(/const heroHeadline = 'Get extraordinary with AI'/.test(all), 'headline changed')
  need(/<h1\b[^>]*>\s*\{heroHeadline\}\s*<\/h1>/.test(all), 'the h1 must hold the fixed headline and nothing else')
  const ambitions = [...(all.match(/const heroAmbitions = \[([\s\S]*?)\n\]/)?.[1] ?? '').matchAll(/\['([^']+)', '([^']+)'\]/g)]
    .map((m) => `${m[1]} ${m[2]}`)
  need(ambitions.length >= 4 && ambitions.length <= 10, `keep 4 to 10 rotating lines, found ${ambitions.length}`)
  need(ambitions[0] === 'Build your AI OS', 'the first rotating line is the one shown without motion')
  need(ambitions.every((line) => line.length <= 40 && !/[.!]$/.test(line)), 'a rotating line is too long or ends in a full stop')
  need(/Pause changing headline/.test(all) && /Play changing headline/.test(all), 'the rotating line needs a pause button')
  need(/useReducedMotion|prefers-reduced-motion/.test(all), 'reduced motion is not handled')
  need(/href="\/architect"[\s\S]{0,900}Meet your AI Architect/.test(all), 'first button missing')
  need(/href="\/work-with-me"[\s\S]{0,900}Work with Frank/.test(all), 'second button missing')
  need(/\/images\/home\/music-lab-studio-v2\.webp/.test(all), 'the studio photo is missing')

  need(/<(?:ListenButton|FeaturedTrackPlayer)\b/.test(all), 'the release cannot be played')
  need(!/\bautoPlay\b|autoplay=(?:1|true)/.test(all), 'media must never start by itself')

  for (const route of ROUTES) {
    need(new RegExp(`href(?:=|:\\s*)["']${route}["']`).test(all), `no link to ${route}`)
  }
  need(/<EmailSignup\b/.test(all), 'newsletter sign-up missing')
  need(/\bfaqs\.map\(/.test(all), 'questions missing')
  need(/\blatestPosts\b[\s\S]{0,60}\.map\(/.test(all), 'articles must come from the blog')
  need(/\bbooks\b[\s\S]{0,60}\.map\(/.test(all), 'books must come from the registry')

  need(/Not affiliated with, endorsed by, or sponsored by Oracle/.test(all), 'the Oracle sentence is missing')
  need(!/Innovation Architect/.test(all), 'the title is AI Architect')
  need(!/€|\bEUR\b|\$\d/.test(all), 'no prices on the homepage')
  for (const [, text] of all.matchAll(/<h[1-3]\b[^>]*>([^<{]+)</g)) {
    need(!/\.$/.test(text.trim()), `heading ends in a full stop: ${text.trim()}`)
  }
  need(!/\buppercase\b/.test(all), 'no all caps')
  const small = [...all.matchAll(/(?<![\w-])text-(?:xs|sm|\[(\d+(?:\.\d+)?)px\])/g)].filter((m) => !m[1] || Number(m[1]) < 16)
  need(small.length === 0, `text smaller than 16px: ${small.map((m) => m[0]).join(', ')}`)
  for (const [, image] of all.matchAll(/["'](\/images\/(?:home|flagship-preview)\/[^"']+)["']/g)) {
    need(hasOrigin(image), `no origin file for ${image}`)
  }
  return found
}

function readTree(dir) {
  if (!existsSync(dir)) return ''
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
    .map((entry) => readFileSync(path.join(entry.parentPath, entry.name), 'utf8'))
    .join('\n')
}

test('the studio homepage keeps what Frank approved', (t) => {
  const page = readFileSync(path.join(ROOT, 'app/page.tsx'), 'utf8')
  if (!/<HomeStudio\b/.test(page)) return t.skip('app/page.tsx still renders the current homepage')
  const home = path.join(ROOT, 'components/home/HomeStudio.tsx')
  assert.ok(existsSync(home), 'HomeStudio belongs in components/home/HomeStudio.tsx')
  assert.deepEqual(
    problems({
      page,
      home: readFileSync(home, 'utf8'),
      parts: readTree(path.join(ROOT, 'components/home/studio')),
      hasOrigin: (image) => existsSync(path.join(ROOT, 'public', `${image}.vis.provenance.json`)),
    }),
    [],
  )
})

const sample = () => ({
  page: '<HomeStudio latestPosts={latestPosts} faqs={homepageFAQs} featuredTrack={homepageFeaturedRelease} books={books} />',
  home: SECTIONS.map((name) => `<${name} />`).join('\n'),
  parts: [
    "const heroHeadline = 'Get extraordinary with AI'",
    "const heroAmbitions = [\n  ['Build', 'your AI OS'],\n  ['Architect', 'intelligence that compounds'],\n  ['Design', 'systems that last'],\n  ['Make', 'the work you imagined'],\n]",
    'const reduced = useReducedMotion()',
    '<h1 id="title">{heroHeadline}</h1>',
    "<button aria-label={paused ? 'Play changing headline' : 'Pause changing headline'} />",
    '<Link href="/architect">Meet your AI Architect</Link>',
    '<Link href="/work-with-me">Work with Frank</Link>',
    '<Image src="/images/home/music-lab-studio-v2.webp" />',
    '<ListenButton />',
    '<h2 className="text-4xl">The studio has a cast</h2>',
    '<p className="text-[17px]">Not affiliated with, endorsed by, or sponsored by Oracle.</p>',
    ...ROUTES.slice(2).map((route) => `<Link href="${route}">Open</Link>`),
    '<EmailSignup />',
    '{faqs.map((faq) => faq)}',
    '{latestPosts.slice(0, 4).map((post) => post)}',
    '{books.slice(0, 3).map((book) => book)}',
  ].join('\n'),
  hasOrigin: () => true,
})

test('the rules accept a correct page and reject each broken one', () => {
  assert.deepEqual(problems(sample()), [])

  const swap = (key, from, to) => {
    const input = sample()
    assert.ok(input[key].includes(from), `sample does not contain ${from}`)
    return { ...input, [key]: input[key].replace(from, to) }
  }
  const broken = {
    'two homepages': swap('page', '<HomeStudio', '<HomePageElite /><HomeStudio'),
    'questions not passed on': swap('page', ' faqs={homepageFAQs}', ''),
    'section missing': swap('home', '<StudioLetters />', ''),
    'section only in a comment': swap('home', '<BookShelf />', '{/* <BookShelf /> */}'),
    'wrong order': swap('home', '<StudioOpening />\n<SystemsRoom />', '<SystemsRoom />\n<StudioOpening />'),
    'other headline': swap('parts', "'Get extraordinary with AI'", "'Build a world you can hear'"),
    'rotating text inside the h1': swap('parts', '{heroHeadline}</h1>', '{heroHeadline}<Rotating /></h1>'),
    'second h1': swap('parts', '<h2 className="text-4xl">The studio has a cast</h2>', '<h1>The studio has a cast</h1>'),
    'no pause button': swap('parts', 'Pause changing headline', ''),
    'motion for everyone': swap('parts', 'useReducedMotion()', 'false'),
    'button leads elsewhere': swap('parts', 'href="/architect"', 'href="/start"'),
    'photo replaced': swap('parts', 'music-lab-studio-v2.webp', 'other.webp'),
    'nothing to play': swap('parts', '<ListenButton />', ''),
    'plays by itself': swap('parts', '<ListenButton />', '<ListenButton /><audio autoPlay />'),
    'lost route': swap('parts', '<Link href="/library">Open</Link>', ''),
    'no newsletter': swap('parts', '<EmailSignup />', ''),
    'fixed article list': swap('parts', '{latestPosts.slice(0, 4).map((post) => post)}', ''),
    'Oracle sentence gone': swap('parts', 'Not affiliated with', 'Friends with'),
    'price shown': swap('parts', '>Open<', '>€2,997 per quarter<'),
    'full stop in a heading': swap('parts', 'has a cast</h2>', 'has a cast.</h2>'),
    'all caps': swap('parts', 'text-4xl', 'text-4xl uppercase'),
    'small text': swap('parts', 'text-[17px]', 'text-[15px]'),
    'small text by name': swap('parts', 'text-[17px]', 'sm:text-sm'),
    'picture without origin': { ...sample(), hasOrigin: () => false },
  }
  for (const [name, input] of Object.entries(broken)) {
    assert.notDeepEqual(problems(input), [], `not caught: ${name}`)
  }
})
