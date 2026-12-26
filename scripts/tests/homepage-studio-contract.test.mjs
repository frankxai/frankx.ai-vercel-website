import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { HEADLINE, QUESTIONS, ROUTES, SECTIONS, renderedProblems, sourceProblems } from './helpers/studio-homepage-rules.mjs'

// The rules bind once app/page.tsx renders HomeStudio. Until then the two self-tests keep them honest.
// The served page is checked in homepage-html-budget.rendered.test.mjs, which runs after the build.

const ROOT = fileURLToPath(new URL('../../', import.meta.url))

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
    sourceProblems({
      page,
      home: readFileSync(home, 'utf8'),
      parts: readTree(path.join(ROOT, 'components/home/studio')),
      hasOrigin: (image) => existsSync(path.join(ROOT, 'public', `${image}.vis.provenance.json`)),
    }),
    [],
  )
})

/** Breaks a good sample in one place per case and expects a complaint each time. */
function rejectsEach(good, check, cases) {
  assert.deepEqual(check(good), [])
  for (const [name, [key, from, to]] of Object.entries(cases)) {
    assert.ok(good[key].includes(from), `${name}: the sample does not contain ${from}`)
    assert.notDeepEqual(check({ ...good, [key]: good[key].replace(from, () => to) }), [], `not caught: ${name}`)
  }
}

test('the code rules accept a correct page and reject each broken one', () => {
  const given = { StudioOpening: 'featuredTrack', ReleaseRoom: 'featuredTrack', BookShelf: 'books', WritingRoom: 'latestPosts', StudioQuestions: 'faqs' }
  const good = {
    page: '<HomeStudio latestPosts={latestPosts} faqs={homepageFAQs} featuredTrack={homepageFeaturedRelease} books={books} />',
    home: SECTIONS.map(([name]) => (given[name] ? `<${name} ${given[name]}={${given[name]}} />` : `<${name} />`)).join('\n'),
    parts: `const heroHeadline = '${HEADLINE}'
const heroAmbitions = [
  ['Build', 'your AI OS'],
  ['Architect', 'intelligence that compounds'],
  ['Design', 'systems that last'],
  ['Make', 'the work you imagined'],
]
const reduced = useReducedMotion()
window.setInterval(next, 4000)
<span>{heroAmbitions[index % heroAmbitions.length][0]}</span>
<button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play changing headline' : 'Pause changing headline'}></button>
<EmailSignup listType="newsletter" />
<FeaturedTrackPlayer track={featuredTrack} />
<audio autoPlay={false} controls />
<Image src="/images/home/music-lab-studio-v2.webp" />`,
  }
  const check = (input) => sourceProblems({ hasOrigin: () => true, ...input })
  rejectsEach(good, check, {
    'questions not passed to the page': ['page', ' faqs={homepageFAQs}', ''],
    'books not passed to the shelf': ['home', '<BookShelf books={books} />', '<BookShelf />'],
    'section missing': ['home', '<StudioLetters />', ''],
    'section only in a comment': ['home', '<CharacterRoom />', '{/* <CharacterRoom /> */}'],
    'other headline': ['parts', HEADLINE, 'Build a world you can hear'],
    'other first line': ['parts', "['Build', 'your AI OS']", "['Write', 'your AI OS']"],
    'rotating line declared and never shown': ['parts', '{heroAmbitions[index % heroAmbitions.length][0]}', ''],
    'rotating line never changes': ['parts', 'window.setInterval(next, 4000)', ''],
    'pause button without an action': ['parts', 'onClick={() => setPaused(!paused)} ', ''],
    'motion for everyone': ['parts', 'useReducedMotion()', 'false'],
    'plays by itself': ['parts', 'autoPlay={false}', 'autoPlay'],
    'play button without the player': ['parts', '<FeaturedTrackPlayer track={featuredTrack} />', '<button type="button">Play</button>'],
    'own form instead of the shared one': ['parts', '<EmailSignup listType="newsletter" />', ''],
  })
  const ownButton = good.parts.replace('<FeaturedTrackPlayer track={featuredTrack} />', () => 'const music = useMusicRuntime()\nmusic.selectSuno(track.sunoId, track.title)')
  assert.deepEqual(check({ ...good, parts: ownButton }), [], 'a smaller button may drive the same player')
  const swapped = good.home.split('\n')
  ;[swapped[1], swapped[2]] = [swapped[2], swapped[1]]
  assert.notDeepEqual(check({ ...good, home: swapped.join('\n') }), [], 'not caught: wrong order')
  assert.notDeepEqual(sourceProblems({ ...good, hasOrigin: () => false }), [], 'not caught: picture without origin')
})

test('the page rules accept a correct page and reject each broken one', () => {
  const release = 'Star Show Us'
  const links = (id) => ROUTES[id].map((route) => `<a href="${route}">Open</a>`).join('')
  const questions = ['What is FrankX?', "What's next?", ...Array.from({ length: QUESTIONS - 2 }, (_, i) => `Question ${i + 3}?`)]
  const answers = questions.map((_, i) => (i === 0 ? 'Answer 1, with a link.' : `Answer ${i + 1}.`))
  const body = {
    opening: `<img src="/_next/image?url=%2Fimages%2Fhome%2Fmusic-lab-studio-v2.webp"/><h1 id="t">${HEADLINE}</h1><p><span>Build</span> <span>your AI OS</span></p><button type="button" aria-label="Pause changing headline"></button><a href="/architect">Meet your AI Architect</a><a href="/work-with-me">Work with Frank</a><p>Star Show Us</p><button type="button"><svg></svg>Play Star Show Us</button>`,
    systems: '<h2 class="text-4xl">The same patience goes into the systems</h2><p class="text-[17px]">Built with care.</p>' + links('systems'),
    atlas: '<h2>Connected ecosystem</h2>' + links('atlas'),
    release: '<h2>Star Show Us</h2>' + links('release'),
    cast: '<h2>Meet Mini Frank</h2><p>FRANK-Ω keeps him company.</p>' + links('cast'),
    books: '<h2>Some of it ends up as books</h2><h3>The Wordless Laws: In Practice</h3><a href="/books/a">A</a><a href="/books/b">B</a><a href="/books/c">C</a>' + links('books'),
    writing: '<h2>Recent writing</h2><a href="/blog/a">A</a><a href="/blog/b">B</a><a href="/blog/c">C</a><a href="/blog/d">D</a>' + links('writing'),
    more: '<h2>More rooms</h2>' + links('more'),
    founders: '<h2>For founders</h2><p>Not affiliated with, endorsed by, or sponsored by Oracle.</p>' + links('founders'),
    letters: '<h2>Letters from the studio</h2><form><input class="text-base disabled:opacity-50" type="email"/><button class="disabled:opacity-50" type="submit">Subscribe</button></form>',
    questions: '<h2>Questions</h2><h3>What is FrankX?</h3><p>Answer 1, with <a href="/frankx">a link</a>.</p><h3>What&#x27;s<!-- --> next?</h3><p>Answer 2.</p>' + questions.slice(2).map((question, i) => `<h3>${question}</h3><p>${answers[i + 2]}</p>`).join(''),
  }
  const good = {
    html: `<body><script type="application/ld+json">${JSON.stringify({ '@type': 'FAQPage', mainEntity: questions.map((name, i) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: answers[i] } })) })}</script><nav class="text-xs uppercase">Menu</nav><main>${SECTIONS.map(([, id]) => `<section data-home-section="${id}">${body[id]}</section>`).join('\n')}</main></body>`,
  }
  const check = ({ html }) => renderedProblems(html, { release })
  rejectsEach(good, check, {
    'section missing': ['html', 'data-home-section="letters"', 'data-home-section="other"'],
    'two sections swapped': ['html', '<section data-home-section="systems">', '<section data-home-section="release"></section><section data-home-section="systems">'],
    'text added to the h1': ['html', `${HEADLINE}</h1>`, `${HEADLINE} today</h1>`],
    'second h1': ['html', '<h2>Meet Mini Frank</h2>', '<h1>Meet Mini Frank</h1>'],
    'rotating line not on the page': ['html', '<span>your AI OS</span>', ''],
    'no pause button': ['html', 'aria-label="Pause changing headline"', ''],
    'button leads elsewhere': ['html', 'href="/architect"', 'href="/start"'],
    'photo replaced': ['html', 'music-lab-studio-v2.webp', 'other.webp'],
    'release cannot be played': ['html', '<button type="button"><svg></svg>Play Star Show Us</button>', ''],
    'other release in its section': ['html', '<h2>Star Show Us</h2>', '<h2>Old song</h2>'],
    'empty shelf': ['html', '<a href="/books/c">C</a>', ''],
    'book link without a title': ['html', '<a href="/books/c">C</a>', '<a href="/books/c"><span> </span></a>'],
    'cover without a description': ['html', '<a href="/books/c">C</a>', '<a href="/books/c"><img alt="" src="/c.webp"/></a>'],
    'article link without a title': ['html', '<a href="/blog/d">D</a>', '<a href="/blog/d"></a>'],
    'too few articles': ['html', '<a href="/blog/d">D</a>', ''],
    'play button switched off': ['html', '<button type="button"><svg></svg>', '<button type="button" disabled=""><svg></svg>'],
    'systems section empty': ['html', body.systems, ''],
    'systems links only in another section': ['html', links('systems'), ''],
    'section without a heading': ['html', '<h2>For founders</h2>', ''],
    'students link without words': ['html', '<a href="/students">Open</a>', '<a href="/students"></a>'],
    'a question dropped': ['html', '<h3>What is FrankX?</h3>', ''],
    'no newsletter': ['html', 'type="email"', 'type="text"'],
    'email field switched off': ['html', 'type="email"', 'type="email" disabled=""'],
    'form without a send button': ['html', 'type="submit"', 'type="button"'],
    'question without its answer': ['html', '<p>Answer 2.</p>', ''],
    'question declared without an answer': ['html', '"text":"Answer 2."', '"text":""'],
    'whole page hidden': ['html', '<main>', '<main hidden="">'],
    'section hidden by attribute': ['html', '<section data-home-section="systems">', '<section hidden data-home-section="systems">'],
    'section hidden by class': ['html', '<section data-home-section="books">', '<section class="mt-4 hidden" data-home-section="books">'],
    'section hidden by style': ['html', '<section data-home-section="cast">', '<section style="display:none" data-home-section="cast">'],
    'page empty on phones': ['html', '<main>', '<main class="hidden md:block">'],
    'page empty on tablets': ['html', '<main>', '<main class="md:hidden lg:block">'],
    'section empty on desktops': ['html', '<section data-home-section="cast">', '<section class="lg:hidden" data-home-section="cast">'],
    'section empty below a width': ['html', '<section data-home-section="cast">', '<section class="max-md:hidden" data-home-section="cast">'],
    'page for screen readers only': ['html', '<main>', '<main class="sr-only">'],
    'page transparent': ['html', '<main>', '<main class="opacity-0">'],
    'section transparent on phones': ['html', '<section data-home-section="books">', '<section class="opacity-0 md:opacity-100" data-home-section="books">'],
    'content hidden inside a section': ['html', body.founders, `<div><div hidden=""><div>x</div>${body.founders}</div></div>`],
    'questions not declared': ['html', 'application/ld+json', 'text/plain'],
    'FRANK-Ω left out': ['html', 'FRANK-Ω keeps', 'A robot keeps'],
    'students page lost': ['html', '<a href="/students">Open</a>', ''],
    'Oracle sentence gone': ['html', 'Not affiliated with', 'Friends with'],
    'price shown': ['html', '>Open<', '>€2,997 per quarter<'],
    'heading in capitals': ['html', 'Some of it ends up as books', 'SOME OF IT ENDS UP AS BOOKS'],
    'heading in title case': ['html', 'Some of it ends up as books', 'Some Things Become Printed Books'],
    'full stop inside a nested heading': ['html', '<h2>Some of it ends up as books</h2>', '<h2><span>Some of it ends up as books.</span></h2>'],
    'AI Systems Architect': ['html', '>Built with care.<', '>AI Systems Architect<'],
    'Senior AI Architect': ['html', '>Built with care.<', '>Senior AI Architect<'],
    'Innovation Architect': ['html', '>Built with care.<', '>Innovation Architect<'],
    'capitals by style': ['html', 'text-4xl', 'text-4xl sm:uppercase'],
    'small text in pixels': ['html', 'text-[17px]', 'text-[15px]'],
    'small text inherited from a wrapper': ['html', '<p class="text-[17px]">Built with care.</p>', '<div class="text-sm"><p>Built with care.</p></div>'],
    'small text on phones only': ['html', 'text-[17px]', 'text-sm md:text-base'],
    'small text from a shared part': ['html', 'class="text-base disabled', 'class="text-base sm:text-xs disabled'],
  })
  const dropped = good.html.replace('<h3>Question 3?</h3><p>Answer 3.</p>', '').replace(/\{"@type":"Question","name":"Question 3\?".*?\}\},/, '')
  assert.equal(dropped.includes('Question 3?'), false)
  assert.notDeepEqual(check({ html: dropped }), [], 'not caught: a question dropped from the page and its data')

  const stillCorrect = {
    'photo from a static import': ['%2Fimages%2Fhome%2Fmusic-lab-studio-v2.webp', '%2F_next%2Fstatic%2Fmedia%2Fmusic-lab-studio-v2.1234abcd.webp'],
    'obsidian prism opening photo': ['music-lab-studio-v2.webp', 'obsidian-prism-hero.webp'],
    'closed answer': ['<p>Answer 2.</p>', '<div hidden=""><p>Answer 2.</p></div>'],
    'part shown on wide screens only': ['<p class="text-[17px]">', '<div class="hidden md:block"><p>More</p></div><p class="text-[17px]">'],
    'separate versions for phones and desktops': [body.cast, `<div class="md:hidden">${body.cast}</div><div class="hidden md:grid">${body.cast}</div>`],
    'book shown by its cover': ['<a href="/books/c">C</a>', '<a href="/books/c"><img alt="Cover of C" src="/c.webp"/></a>'],
    'heading for screen readers only': ['<h2>For founders</h2>', '<h2 class="sr-only">For founders</h2>'],
    'part that fades in': ['<p class="text-[17px]">', '<p class="text-[17px] opacity-0">'],
    'button words in two elements': ['Meet your AI Architect</a>', 'Meet <span>your AI Architect</span></a>'],
    'small default overridden': ['class="text-[17px]"', 'class="text-sm !text-base"'],
    'small wrapper, normal text': ['<p class="text-[17px]">Built with care.</p>', '<div class="text-sm"><p class="text-base">Built with care.</p></div>'],
    'small class on an icon': ['<svg></svg>', '<svg class="text-xs"><path d="M0 0"/></svg>'],
    'small text for screen readers': ['Built with care.', 'Built with care.<span class="sr-only text-xs">Opens here</span>'],
  }
  for (const [name, [from, to]] of Object.entries(stillCorrect)) {
    assert.ok(good.html.includes(from), `${name}: the sample does not contain ${from}`)
    assert.deepEqual(check({ html: good.html.replace(from, () => to) }), [], `wrongly refused: ${name}`)
  }
})
