// Property tests. Each block states an invariant the code relies on, then checks it against
// generated input instead of a hand-picked example. Where a past fix motivated the invariant,
// the commit is named beside it.
//
//   node --experimental-strip-types --test scripts/tests/invariants.property.test.mjs
//   PROPERTY_SEED=<n> PROPERTY_RUNS=1 ...   replays one failing case
import { register } from 'node:module'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { resolve, dirname } from 'node:path'
import test from 'node:test'
import assert from 'node:assert/strict'

import { forAll, HOSTILE, PATH_SEGMENT } from '../test-utils/property.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
register(pathToFileURL(resolve(ROOT, 'scripts/test-utils/alias-loader.mjs')).href, import.meta.url, { data: { root: ROOT } })
register('./support/next-specifier-hooks.mjs', import.meta.url)
const load = (path) => import(pathToFileURL(resolve(ROOT, path)).href)

process.env.EMAIL_TOKEN_SECRET = 'test-only-secret'
process.env.NEXTAUTH_SECRET = 'test-only-secret'

const { buildPaidDownloadUrl, verifyPaidDownload, PAID_DOWNLOAD_TTL_MS } = await load('lib/paid-download.ts')
const { createLocalLimiter } = await load('lib/local-ratelimit.ts')
const { parseAccept, wantsMarkdownNotFound, displayedPath, agentNotFoundMarkdown, routeOwnsMarkdown } =
  await load('lib/agent-not-found.ts')
const sitemap = await load('lib/sitemap-exclusions.mjs')
const { proxy, config: proxyConfig } = await load('proxy.ts')
const { NextRequest } = await import('next/server.js')

const segment = (r) => r.string(PATH_SEGMENT, 1, 12)
const hostile = (r) => r.string(HOSTILE, 0, 24)

// ─── Paid downloads: the signature is the entitlement ──────────────────────────────────────────

const linkParts = (url) => {
  const q = new URL(url).searchParams
  return { product: q.get('product'), file: q.get('file'), exp: Number(q.get('exp')), sig: q.get('sig') }
}

test('paid link: a built link verifies until its expiry and never after', async () => {
  await forAll(
    (r) => ({ product: segment(r), file: segment(r), issuedAt: r.int(0, 2 ** 41), offset: r.int(-5, PAID_DOWNLOAD_TTL_MS + 5) }),
    ({ product, file, issuedAt, offset }) => {
      const link = linkParts(buildPaidDownloadUrl(product, file, issuedAt, 'https://www.frankx.ai'))
      assert.deepEqual([link.product, link.file], [product, file], 'the URL must carry the signed fields unchanged')
      const verdict = verifyPaidDownload(link.product, link.file, link.exp, link.sig, issuedAt + offset)
      assert.equal(verdict, offset > PAID_DOWNLOAD_TTL_MS ? 'expired' : 'ok')
    },
  )
})

test('paid link: a signature never verifies for any other product, file, or expiry', async () => {
  await forAll(
    (r) => ({
      product: r.bool(0.3) ? hostile(r) || 'p' : segment(r),
      file: r.bool(0.3) ? hostile(r) || 'f' : segment(r),
      otherProduct: r.bool(0.5) ? hostile(r) : segment(r),
      otherFile: r.bool(0.5) ? hostile(r) : segment(r),
      issuedAt: r.int(0, 2 ** 41),
      shift: r.int(-3, 3),
    }),
    ({ product, file, otherProduct, otherFile, issuedAt, shift }) => {
      let link
      try {
        link = linkParts(buildPaidDownloadUrl(product, file, issuedAt, 'https://www.frankx.ai'))
      } catch {
        return // a product or file the signer refuses can never produce a link at all
      }
      const same = otherProduct === product && otherFile === file && shift === 0
      const verdict = verifyPaidDownload(otherProduct, otherFile, link.exp + shift, link.sig, issuedAt)
      if (!same) assert.equal(verdict, 'invalid')
    },
  )
})

test('paid link: fields that contain the signing delimiter cannot be re-split into another pair', async () => {
  // Counterexample that held before this change: ("a", "b:c") and ("a:b", "c") signed the same bytes.
  await forAll(
    (r) => ({ a: segment(r), b: segment(r), c: segment(r), issuedAt: r.int(0, 2 ** 41) }),
    ({ a, b, c, issuedAt }) => {
      const exp = issuedAt + PAID_DOWNLOAD_TTL_MS
      for (const [product, file] of [[a, `${b}:${c}`], [`${a}:${b}`, c]]) {
        assert.throws(() => buildPaidDownloadUrl(product, file, issuedAt, 'https://www.frankx.ai'))
        assert.equal(verifyPaidDownload(product, file, exp, 'a'.repeat(64), issuedAt), 'invalid')
      }
    },
  )
})

test('paid link: verification rejects, never throws, on arbitrary query input', async () => {
  await forAll(
    (r) => ({ product: hostile(r), file: hostile(r), exp: r.pick([NaN, Infinity, -1, 0, 1.5, 2 ** 60, r.int(0, 2 ** 41)]), sig: hostile(r) }),
    ({ product, file, exp, sig }) => {
      assert.equal(verifyPaidDownload(product, file, exp, sig, 0), 'invalid')
    },
  )
})

// ─── Fallback rate limiter ─────────────────────────────────────────────────────────────────────

test('local limiter: no key is ever allowed more than `max` hits inside one window', async () => {
  await forAll(
    (r) => ({
      max: r.int(1, 6),
      windowMs: r.int(1, 2000),
      steps: r.array((x) => ({ key: x.pick(['a', 'b', 'c', '']), advance: x.bool(0.6) ? 0 : x.int(0, 900) }), 1, 120),
    }),
    ({ max, windowMs, steps }) => {
      let now = 0
      const allow = createLocalLimiter(max, windowMs, () => now)
      const allowed = new Map()
      for (const { key, advance } of steps) {
        now += advance
        const live = (allowed.get(key) ?? []).filter((stamp) => now - stamp < windowMs)
        const verdict = allow(key)
        assert.equal(verdict, live.length < max, 'the limiter must agree with a plain sliding-window model')
        if (verdict) live.push(now)
        allowed.set(key, live)
        assert.ok(live.length <= max)
      }
    },
    { runs: 300 },
  )
})

// ─── Markdown negotiation and the agent 404 ────────────────────────────────────────────────────

test('accept parsing: total on any header; q stays in [0, 1]', async () => {
  await forAll(hostile, (header) => {
    for (const item of parseAccept(header)) {
      assert.ok(item.type.length > 0)
      assert.ok(item.q >= 0 && item.q <= 1)
    }
    assert.equal(typeof wantsMarkdownNotFound(header), 'boolean')
  })
})

test('accept parsing: markdown is never chosen unless text/markdown is listed with q > 0', async () => {
  const types = ['text/html', 'text/*', '*/*', 'application/json', 'text/markdown', 'TEXT/MARKDOWN', 'text/markdownx']
  await forAll(
    (r) => r.array((x) => ({ type: x.pick(types), q: x.pick([null, 0, 0.1, 0.5, 0.9, 1, 'x']) }), 0, 6),
    (items) => {
      const header = items.map(({ type, q }) => (q === null ? type : `${type};q=${q}`)).join(', ')
      const lists = items.some(({ type, q }) => type.toLowerCase() === 'text/markdown' && q !== 0 && q !== 'x')
      if (!lists) assert.equal(wantsMarkdownNotFound(header), false, header)
    },
  )
})

test('agent 404: the echoed path cannot break out of its code span or exceed its bound', async () => {
  await forAll(
    (r) => r.string(HOSTILE, 0, 400),
    (pathname) => {
      const shown = displayedPath(pathname)
      assert.ok(shown.startsWith('/'))
      assert.ok(shown.length <= 201)
      assert.doesNotMatch(shown, /[\u0000-\u001f\u007f`?#]/)
      // One and only one line mentions the path, so input cannot add links or headings to the document.
      const lines = agentNotFoundMarkdown(pathname).split('\n')
      assert.equal(lines.length, 11)
      assert.equal(lines[2], `No page exists at \`${shown}\`.`)
    },
  )
})

// ─── Sitemap exclusions (fix history: 2 fixes in lib/sitemap-exclusions.mjs) ──────────────────

const allPrefixes = [
  ...sitemap.PRIVATE_PREFIXES,
  ...sitemap.ROBOTS_BLOCKED_PREFIXES,
  ...sitemap.NOINDEX_PREFIXES,
  ...sitemap.CANONICAL_ELSEWHERE_PREFIXES,
]

test('sitemap: everything beneath a blocked prefix is excluded; a sibling that only shares letters is not', async () => {
  const none = new Set()
  await forAll(
    (r) => ({ prefix: r.pick(allPrefixes), tail: r.array(segment, 0, 3), glue: r.string('abcxyz019', 1, 6) }),
    ({ prefix, tail, glue }) => {
      const beneath = [prefix, ...tail].join('/')
      assert.equal(sitemap.isExcludedFromSitemap(beneath, none), true, beneath)
      const sibling = `${prefix}${glue}`
      const expected =
        sitemap.EXCLUDED_PATHS.has(sibling) || allPrefixes.some((p) => sibling === p || sibling.startsWith(`${p}/`))
      assert.equal(sitemap.isExcludedFromSitemap(sibling, none), expected, sibling)
    },
  )
})

test('sitemap: only literal, unconditional redirect sources remove a page', async () => {
  await forAll(
    (r) => r.array((x) => ({
      source: x.pick(['/', '']) + x.string(PATH_SEGMENT + '/:(*)?', 0, 16),
      conditional: x.bool(0.2),
    }), 0, 8),
    (rules) => {
      const redirects = rules.map(({ source, conditional }) => (conditional ? { source, has: [{}] } : { source }))
      const literal = new Set(sitemap.literalRedirectSources(redirects))
      for (const source of literal) {
        assert.match(source, /^\/[A-Za-z0-9._~-]+(?:\/[A-Za-z0-9._~-]+)*$/)
        assert.ok(rules.some((rule) => rule.source === source && !rule.conditional))
      }
    },
  )
})

// ─── Session gate in proxy.ts (fix history: 3 fixes) ───────────────────────────────────────────

const GATED = ['/dashboard', '/admin', '/api/dashboard', '/api/leads', '/api/admin', '/partnerships/proposal', '/partnerships/van-ede']
const SELF_GATED = ['/api/admin/upload', '/api/admin/verify']
const PUBLIC_DRAFT = '/partnerships/proposal/uva-rec-impact'
const under = (path, prefix) => path === prefix || path.startsWith(`${prefix}/`)

const visit = (pathname, headers = {}) => proxy(new NextRequest(`https://www.frankx.ai${pathname}`, { headers }))
const sentToSignIn = (response) => (response.headers.get('location') ?? '').startsWith('https://www.frankx.ai/auth/signin')

test('session gate: every path beneath a gated prefix sends an anonymous visitor to sign-in', async () => {
  await forAll(
    (r) => ({ prefix: r.pick(GATED), tail: r.array(segment, 0, 3) }),
    async ({ prefix, tail }) => {
      const pathname = [prefix, ...tail].join('/')
      // `/x/md` is the markdown alias of `/x`; it rewrites to the public /api/md handler and is covered below.
      if (pathname.endsWith('/md') || pathname === PUBLIC_DRAFT || SELF_GATED.some((p) => under(pathname, p))) return
      const response = await visit(pathname)
      assert.ok(sentToSignIn(response), `${pathname} answered ${response.status} without a sign-in redirect`)
    },
    { runs: 300 },
  )
})

test('session gate: a path that only shares a prefix string is never gated', async () => {
  await forAll(
    (r) => ({ prefix: r.pick(GATED), glue: r.string('abcxyz-_', 1, 6), tail: r.array(segment, 0, 2) }),
    async ({ prefix, glue, tail }) => {
      const pathname = [`${prefix}${glue}`, ...tail].join('/')
      if (GATED.some((p) => under(pathname, p))) return
      assert.equal(sentToSignIn(await visit(pathname)), false, pathname)
    },
    { runs: 300 },
  )
})

test('session gate: no request header and no markdown alias turns a gated page into page content', async () => {
  // The markdown rewrites run before the session check. That is safe only while they terminate
  // in /api/md, which renders public blog posts and nothing else.
  await forAll(
    (r) => ({ prefix: r.pick(GATED), tail: r.array(segment, 0, 2), alias: r.bool(), accept: r.pick(['text/markdown', 'text/markdown, text/html;q=0.5', '*/*']) }),
    async ({ prefix, tail, alias, accept }) => {
      const base = [prefix, ...tail].join('/')
      if (base === PUBLIC_DRAFT || SELF_GATED.some((p) => under(base, p))) return
      const response = await visit(alias ? `${base}/md` : base, { accept })
      const rewrite = response.headers.get('x-middleware-rewrite')
      if (rewrite) assert.equal(new URL(rewrite).pathname, '/api/md')
      else assert.ok(sentToSignIn(response), `${base} passed through`)
    },
    { runs: 300 },
  )
})

test('session gate: the matcher runs the proxy on every gated path', async () => {
  // Next compiles each matcher source with path-to-regexp; a gated path the matcher skips is never checked at all.
  const { pathToRegexp } = (await import('next/dist/compiled/path-to-regexp/index.js')).default
  const matchers = proxyConfig.matcher.map((source) => pathToRegexp(source))
  await forAll(
    (r) => ({ prefix: r.pick(GATED), tail: r.array(segment, 0, 3) }),
    ({ prefix, tail }) => {
      const pathname = [prefix, ...tail].join('/')
      assert.ok(matchers.some((matcher) => matcher.test(pathname)), `${pathname} is gated but no matcher covers it`)
    },
  )
})

test('markdown ownership: only /docs and /agents.md opt out of the unknown-URL rewrite', async () => {
  await forAll(
    (r) => `/${r.array(segment, 0, 3).join('/')}`,
    (pathname) => {
      assert.equal(routeOwnsMarkdown(pathname), under(pathname, '/docs') || pathname === '/agents.md')
    },
  )
})
