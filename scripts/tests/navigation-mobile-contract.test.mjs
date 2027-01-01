import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const readRepoFile = (path) => readFile(new URL(`../../${path}`, import.meta.url), 'utf8')

test('the global mobile menu renders a real overlay at every non-desktop breakpoint', async () => {
  const navigation = await readRepoFile('components/NavigationMega.tsx')
  const overlay = await readRepoFile('components/MobileNavOverlay.tsx')

  assert.match(navigation, /import MobileNavOverlay from '@\/components\/MobileNavOverlay'/)
  assert.match(navigation, /<MobileNavOverlay isOpen=\{isOpen\}/)
  assert.match(navigation, /aria-controls="mobile-site-navigation"/)
  assert.doesNotMatch(navigation, /Mobile nav overlay removed/)
  assert.doesNotMatch(navigation, /import MobileNavOverlay.*\/\//)

  assert.match(overlay, /id="mobile-site-navigation"/)
  assert.match(overlay, /className="fixed inset-0[^\n]+lg:hidden"/)
  assert.doesNotMatch(overlay, /text-white md:hidden/)
  assert.match(overlay, /role="dialog"/)
  assert.match(overlay, /aria-modal="true"/)
})

test('the mobile menu contains focus, restores focus, and respects motion preferences', async () => {
  const overlay = await readRepoFile('components/MobileNavOverlay.tsx')

  assert.match(overlay, /previousFocus/)
  assert.match(overlay, /previousFocus\?\.focus\(\)/)
  assert.match(overlay, /e\.key === 'Tab'/)
  assert.match(overlay, /e\.key === 'Escape'/)
  assert.match(overlay, /data-mobile-nav-view="home"/)
  assert.match(overlay, /data-mobile-nav-view="section"/)
  assert.doesNotMatch(overlay, /offsetParent/)
  assert.match(overlay, /data-mobile-nav-autofocus/)
  assert.match(overlay, /sectionTriggerRef/)
  assert.match(overlay, /data-mobile-nav-section-autofocus/)
  assert.match(overlay, /onSelectSection\(section\.key, event\.currentTarget\)/)
  assert.match(overlay, /useReducedMotion\(\)/)
  assert.match(overlay, /document\.body\.style\.overflow = 'hidden'/)
})

test('desktop and mobile navigation expose the founder operating model', async () => {
  const navigation = await readRepoFile('components/NavigationMega.tsx')
  const overlay = await readRepoFile('components/MobileNavOverlay.tsx')

  // The "Public agentic workspace" micro-caps under the wordmark are gone —
  // 8px uppercase mono at 60% opacity, in both the desktop nav and the mobile
  // overlay. The authorship model is still asserted below, by the parts that
  // carry it at a legible size. A tagline is not the contract; the Workspace
  // section and its founder path are.
  assert.doesNotMatch(navigation, /Public agentic workspace/)
  assert.doesNotMatch(navigation, /text-\[8px\]/)
  assert.match(navigation, /label: 'Founder'/)
  assert.match(navigation, /title: 'Map your Founder Stack'/)
  assert.match(navigation, /label: 'Founder path'/)
  assert.match(navigation, /href: '\/founder-stack'/)
  assert.match(navigation, /const desktopSections: NavKey\[\] = \[\s*'explore',\s*'build',\s*'learn',\s*'gencreators',\s*'music'/)
  assert.doesNotMatch(navigation, /router\.push/)

  assert.doesNotMatch(overlay, /Public agentic workspace/)
  assert.doesNotMatch(overlay, /text-\[8px\]/)
  assert.match(overlay, /label: 'Founder'/)
  assert.match(overlay, /title: 'Map your Founder Stack'/)
  assert.match(overlay, /label: 'Founder path'/)
  assert.match(overlay, /Map Your Stack/)
})

// PR #409 collapsed the nav to four doors without being asked. Music is its own
// door because the catalog is primary work, not a sub-item of Create.
// (The all-caps micro-tagline #409 also added was deleted outright in #432; the
// assertions that it stays gone live in the workspace-authorship test above.)
test('site chrome keeps Music as its own door and keeps serif out of dense UI', async () => {
  const navigation = await readRepoFile('components/NavigationMega.tsx')
  const overlay = await readRepoFile('components/MobileNavOverlay.tsx')

  assert.match(navigation, /label: 'Music'/)
  assert.match(overlay, /key: 'music'/)

  // The serif is the scarce premium accent, not a replacement tic. It stays out
  // of dense UI (menu columns, footer columns) per WEB_EXPERIENCE_STANDARD.
  const menuGroupHeading = navigation.match(/<h5 className="([^"]*)"/)?.[1] ?? ''
  assert.doesNotMatch(menuGroupHeading, /uppercase|font-serif/, 'menu group headings: no caps, no serif')
})

// All-caps is near-banned. The chrome renders on every page, so it is the one
// place the rule is absolute — a sitewide sweep of the remaining ~640 violations
// is tracked separately.
test('global chrome carries no all-caps at all', async () => {
  for (const path of [
    'components/NavigationMega.tsx',
    'components/MobileNavOverlay.tsx',
    'components/Footer.tsx',
    'components/CommandPalette.tsx',
  ]) {
    const source = await readRepoFile(path)
    const offenders = source.match(/className="[^"]*\buppercase\b[^"]*"/g) ?? []
    assert.deepEqual(offenders, [], `${path} must not use uppercase`)
  }
})

// A door this wide needs wayfinding on mobile too — a flat 20+ item list is 20+
// uninterrupted tab stops for keyboard and screen-reader users.
test('the widest mobile door renders grouped, not as one flat list', async () => {
  const overlay = await readRepoFile('components/MobileNavOverlay.tsx')

  assert.match(overlay, /groups\?: \{ label: string; items: string\[\] \}\[\]/)
  assert.match(overlay, /section\.groups \? \(/)
  for (const label of ['Founder path', 'Current work', 'Systems & products', 'Connect']) {
    assert.ok(overlay.includes(`label: '${label}'`), `mobile founder door needs the ${label} group`)
  }
})

// Routes #409 orphaned by dropping them from the menu. They all still exist, so
// unlinking them only made them unreachable.
test('the workspace door still reaches the routes #409 orphaned', async () => {
  const navigation = await readRepoFile('components/NavigationMega.tsx')

  for (const href of [
    '/intelligence-atlas',
    '/starlight-intelligence-system',
    '/acos',
    '/resources',
    '/downloads',
    '/vault',
    '/magic',
    '/bio',
    '/media-kit',
    '/licensing',
    '/contact',
  ]) {
    assert.ok(navigation.includes(`href: '${href}'`), `navigation must link ${href}`)
  }
})

test('switching mobile menu panels focuses the destination without scrolling the sliding viewport', async () => {
  const overlay = await readRepoFile('components/MobileNavOverlay.tsx')
  const effect = overlay.match(/useEffect\(\(\) => \{\s*if \(!isOpen\) return\s*const focusFrame[\s\S]*?\}, \[activeSection, isOpen\]\)/)
  assert.ok(effect, 'panel focus effect exists')
  assert.match(effect[0], /focusTarget\?\.focus\(\{ preventScroll: true \}\)/)
  assert.match(
    overlay,
    /className="relative flex-1 overflow-hidden"\s*onScroll=\{\(event\) => \{[\s\S]*?event\.currentTarget\.scrollLeft = 0/,
  )
})
