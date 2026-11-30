import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const guardPath = fileURLToPath(new URL('../check-contract-guard.mjs', import.meta.url))

const git = (cwd, ...args) =>
  execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })

async function createRepository(files) {
  const cwd = await mkdtemp(path.join(tmpdir(), 'frankx-contract-guard-'))
  for (const [file, source] of Object.entries(files)) {
    const destination = path.join(cwd, file)
    await mkdir(path.dirname(destination), { recursive: true })
    await writeFile(destination, source)
  }

  git(cwd, 'init', '--initial-branch=main')
  git(cwd, 'config', 'user.name', 'Contract Guard Test')
  git(cwd, 'config', 'user.email', 'contract-guard@example.invalid')
  git(cwd, 'add', '.')
  git(cwd, 'commit', '-m', 'baseline')
  git(cwd, 'branch', 'origin/main')
  git(cwd, 'switch', '-c', 'feature')
  return cwd
}

function runGuard(cwd, title = '[contract-change] deliberate update') {
  return spawnSync(process.execPath, [guardPath], {
    cwd,
    encoding: 'utf8',
    env: {
      ...process.env,
      GITHUB_BASE_REF: 'main',
      PR_TITLE: title,
    },
  })
}

test('a title override cannot weaken the homepage contract beside the homepage', async (t) => {
  const cwd = await createRepository({
    'app/page.tsx': 'export default function Page() { return <HomePageElite /> }\n',
    'components/home/HomePageElite.tsx': 'export default function HomePageElite() { return null }\n',
    'scripts/tests/homepage-mind-palace-contract.test.mjs':
      "const entrypoint = 'app/page.tsx'\nconst homepage = 'components/home/HomePageElite.tsx'\n",
  })
  t.after(() => rm(cwd, { recursive: true, force: true }))

  await writeFile(path.join(cwd, 'app/page.tsx'), 'export default function Page() { return <Replacement /> }\n')
  await writeFile(
    path.join(cwd, 'scripts/tests/homepage-mind-palace-contract.test.mjs'),
    "const entrypoint = 'app/page.tsx'\n",
  )
  git(cwd, 'add', '.')
  git(cwd, 'commit', '-m', 'replace homepage and loosen contract')

  const result = runGuard(cwd)
  assert.equal(result.status, 1)
  assert.match(result.stderr, /homepage preservation contract cannot be changed/i)
})

test('homepage work cannot hide unrelated executable changes', async (t) => {
  const cwd = await createRepository({
    'app/page.tsx': 'export default function Page() { return <HomePageElite /> }\n',
    'components/home/HomePageElite.tsx': 'export default function HomePageElite() { return null }\n',
    'app/api/newsletter/route.ts': 'export const POST = () => new Response()\n',
    'scripts/tests/homepage-mind-palace-contract.test.mjs':
      "const entrypoint = 'app/page.tsx'\nconst homepage = 'components/home/HomePageElite.tsx'\n",
  })
  t.after(() => rm(cwd, { recursive: true, force: true }))

  await writeFile(path.join(cwd, 'app/page.tsx'), 'export default function Page() { return <HomePageElite revised /> }\n')
  await writeFile(
    path.join(cwd, 'app/api/newsletter/route.ts'),
    'export const POST = () => new Response(null, { status: 204 })\n',
  )
  git(cwd, 'add', '.')
  git(cwd, 'commit', '-m', 'mix homepage and api work')

  const result = runGuard(cwd)
  assert.equal(result.status, 1)
  assert.match(result.stderr, /bundled with unrelated executable surfaces/i)
  assert.match(result.stderr, /app\/api\/newsletter\/route\.ts/)
})

test('the existing override remains available for unrelated contracts', async (t) => {
  const cwd = await createRepository({
    'components/Example.tsx': 'export const Example = () => null\n',
    'scripts/tests/example-contract.test.mjs': "const surface = 'components/Example.tsx'\n",
  })
  t.after(() => rm(cwd, { recursive: true, force: true }))

  await writeFile(path.join(cwd, 'components/Example.tsx'), 'export const Example = () => <div />\n')
  await writeFile(
    path.join(cwd, 'scripts/tests/example-contract.test.mjs'),
    "const surface = 'components/Example.tsx'\nconst changed = true\n",
  )
  git(cwd, 'add', '.')
  git(cwd, 'commit', '-m', 'deliberate unrelated contract update')

  const result = runGuard(cwd)
  assert.equal(result.status, 0)
  assert.match(result.stderr, /Acknowledged/i)
})

// #590 and #591 deadlocked here: the allowlist named public/images/homepage/,
// a directory with no files in this repo, while homepage imagery actually
// lives under public/images/home/. Every homepage change that ships its own
// artwork tripped the mixed-scope rule, which has no title-tag override.
test('homepage imagery ships with the homepage', async (t) => {
  const cwd = await createRepository({
    'app/page.tsx': 'export default function Page() { return <HomePageElite /> }\n',
    'components/home/HomePageElite.tsx': 'export default function HomePageElite() { return null }\n',
    'public/images/home/proof-rooms/music-lab-workbench-v1.webp': 'webp-placeholder\n',
    'scripts/tests/homepage-mind-palace-contract.test.mjs':
      "const entrypoint = 'app/page.tsx'\nconst homepage = 'components/home/HomePageElite.tsx'\n",
  })
  t.after(() => rm(cwd, { recursive: true, force: true }))

  await writeFile(
    path.join(cwd, 'components/home/HomePageElite.tsx'),
    'export default function HomePageElite() { return <img src="/images/home/proof-rooms/music-lab-workbench-v1.webp" /> }\n',
  )
  await writeFile(
    path.join(cwd, 'public/images/home/proof-rooms/music-lab-workbench-v1.webp'),
    'webp-placeholder-revised\n',
  )
  git(cwd, 'add', '.')
  git(cwd, 'commit', '-m', 'add homepage proof-room artwork')

  const result = runGuard(cwd, 'Homepage: evolve architecture and music proof rooms')
  assert.equal(result.status, 0, result.stderr)
  assert.doesNotMatch(result.stderr, /bundled with unrelated executable surfaces/i)
})

// Negative control for the case above. Same fixture shape, same title, one
// asset path changed — so a green result there cannot come from the guard
// failing to see the asset, or from mixed-scope classification not running.
test('a non-homepage asset is still not a homepage companion', async (t) => {
  const cwd = await createRepository({
    'app/page.tsx': 'export default function Page() { return <HomePageElite /> }\n',
    'components/home/HomePageElite.tsx': 'export default function HomePageElite() { return null }\n',
    'public/images/blog/unrelated-post-hero.webp': 'webp-placeholder\n',
    'scripts/tests/homepage-mind-palace-contract.test.mjs':
      "const entrypoint = 'app/page.tsx'\nconst homepage = 'components/home/HomePageElite.tsx'\n",
  })
  t.after(() => rm(cwd, { recursive: true, force: true }))

  await writeFile(
    path.join(cwd, 'components/home/HomePageElite.tsx'),
    'export default function HomePageElite() { return <img src="/images/blog/unrelated-post-hero.webp" /> }\n',
  )
  await writeFile(
    path.join(cwd, 'public/images/blog/unrelated-post-hero.webp'),
    'webp-placeholder-revised\n',
  )
  git(cwd, 'add', '.')
  git(cwd, 'commit', '-m', 'mix homepage and blog artwork')

  const result = runGuard(cwd, 'Homepage: evolve architecture and music proof rooms')
  assert.equal(result.status, 1)
  assert.match(result.stderr, /bundled with unrelated executable surfaces/i)
  assert.match(result.stderr, /public\/images\/blog\/unrelated-post-hero\.webp/)
})

// #1340: the mobile hero CTA clearance lives in a stylesheet loaded once from
// app/layout.tsx, and the Markdown mirror of the homepage is a lib module
// behind /api/homepage-markdown. Neither can move into components/home/ for
// the linter's convenience, and both must change with the copy they serve.
test('homepage clearance css and markdown mirror ship with the homepage', async (t) => {
  const cwd = await createRepository({
    'app/page.tsx': 'export default function Page() { return <HomePageElite /> }\n',
    'components/home/HomePageElite.tsx': 'export default function HomePageElite() { return null }\n',
    'app/qa-overlay-clearance.css': "a[href='/ai-architecture'] { max-width: 100% }\n",
    'lib/homepage-markdown.ts': 'export const homepageMarkdown = () => "# FrankX"\n',
    'scripts/tests/homepage-mind-palace-contract.test.mjs':
      "const entrypoint = 'app/page.tsx'\nconst homepage = 'components/home/HomePageElite.tsx'\n",
  })
  t.after(() => rm(cwd, { recursive: true, force: true }))

  await writeFile(
    path.join(cwd, 'components/home/HomePageElite.tsx'),
    'export default function HomePageElite() { return <a href="#featured-track" /> }\n',
  )
  await writeFile(
    path.join(cwd, 'app/qa-overlay-clearance.css'),
    "a[href='#featured-track'] { max-width: calc(100% - 4.75rem) }\n",
  )
  await writeFile(
    path.join(cwd, 'lib/homepage-markdown.ts'),
    'export const homepageMarkdown = () => "# FrankX\\n\\nBuild a world you can hear."\n',
  )
  git(cwd, 'add', '.')
  git(cwd, 'commit', '-m', 'move homepage copy and its clearance rule together')

  const result = runGuard(cwd, 'Introduce Frank through his music, books and imagined worlds')
  assert.equal(result.status, 0, result.stderr)
  assert.doesNotMatch(result.stderr, /bundled with unrelated executable surfaces/i)
})

// Negative control: the companion list is a list of homepage files, not a
// general exemption for lib/. A lib module with no homepage name still trips.
test('an unrelated lib module is still not a homepage companion', async (t) => {
  const cwd = await createRepository({
    'app/page.tsx': 'export default function Page() { return <HomePageElite /> }\n',
    'components/home/HomePageElite.tsx': 'export default function HomePageElite() { return null }\n',
    'lib/analytics.ts': 'export const track = () => {}\n',
    'scripts/tests/homepage-mind-palace-contract.test.mjs':
      "const entrypoint = 'app/page.tsx'\nconst homepage = 'components/home/HomePageElite.tsx'\n",
  })
  t.after(() => rm(cwd, { recursive: true, force: true }))

  await writeFile(
    path.join(cwd, 'components/home/HomePageElite.tsx'),
    'export default function HomePageElite() { return <div /> }\n',
  )
  await writeFile(path.join(cwd, 'lib/analytics.ts'), 'export const track = () => undefined\n')
  git(cwd, 'add', '.')
  git(cwd, 'commit', '-m', 'mix homepage and analytics work')

  const result = runGuard(cwd, 'Introduce Frank through his music, books and imagined worlds')
  assert.equal(result.status, 1)
  assert.match(result.stderr, /bundled with unrelated executable surfaces/i)
  assert.match(result.stderr, /lib\/analytics\.ts/)
})
