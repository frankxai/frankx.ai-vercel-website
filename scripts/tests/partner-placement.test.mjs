import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { resolveDealLink } from '../../lib/affiliates/deal-link.ts'
import { carriesOurId, daysLeft, followIssuedLink, registryHealth } from '../partner-link-health.mjs'

const read = path => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')
const { programs } = JSON.parse(read('data/affiliate/programs.json'))
const deals = JSON.parse(read('data/affiliate/weekly-deals.json')).partners
const program = tool => programs.find(entry => entry.tool === tool)
const daysAfterCheck = (tool, days) => new Date(Date.parse(`${program(tool).checkedOn}T12:00:00Z`) + days * 86_400_000)

const articles = ['content/blog', 'content/guides'].flatMap(dir =>
  readdirSync(new URL(`../../${dir}/`, import.meta.url), { withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith('.mdx'))
    .map(entry => ({ path: `${dir}/${entry.name}`, source: read(`${dir}/${entry.name}`) })))

const carriesReferral = (source, slug) =>
  new RegExp(`\\]\\(/go/${slug}\\)|href=["']/go/${slug}["']|affiliateId=["']${slug}["']`, 'i').test(source)

test('Higgsfield never gets a referral link on a deal surface, even while its check is fresh', () => {
  const partner = deals.find(entry => entry.id === 'higgsfield')
  const link = resolveDealLink(partner, programs, daysAfterCheck('Higgsfield', 1))
  assert.equal(link.isSponsored, false)
  assert.equal(link.targetHref, 'https://higgsfield.ai')
  assert.equal(link.checkDue, false)
  assert.match(link.disclosure, /pays nothing/)
})

test('other deal partners use the hop while fresh and say so when the check is due', () => {
  const partner = deals.find(entry => entry.id === 'elevenlabs')
  const fresh = resolveDealLink(partner, programs, daysAfterCheck('ElevenLabs', 1))
  assert.deepEqual([fresh.isSponsored, fresh.targetHref, fresh.rel], [true, '/go/elevenlabs', 'sponsored'])
  assert.equal(fresh.disclosure, partner.affiliateDisclosure)

  const due = resolveDealLink(partner, programs, daysAfterCheck('ElevenLabs', 60))
  assert.deepEqual([due.isSponsored, due.targetHref, due.checkDue], [false, 'https://elevenlabs.io', true])
  assert.match(due.disclosure, /pays nothing/)
})

test('deal articles carry no referral link for a partner that forbids it', () => {
  const excluded = programs.filter(entry => entry.excludedSurfaces?.includes('deals'))
  assert.ok(excluded.length > 0)
  for (const { path, source } of articles.filter(({ source }) => /^lane:\s*["']?deals/m.test(source))) {
    for (const entry of excluded) {
      assert.equal(carriesReferral(source, entry.tool.toLowerCase()), false, `${path} carries a ${entry.tool} referral`)
    }
  }
})

test('an article with a Wispr referral link names no competing product', () => {
  const { competitorNames } = program('Wispr')
  const carrying = articles.filter(({ source }) => carriesReferral(source, 'wispr'))
  assert.ok(carrying.length > 0)
  for (const { path, source } of carrying) {
    // Link targets may contain the comparison page's URL; only the words a reader sees count.
    const visible = source.replace(/\]\([^)]*\)/g, ']')
    for (const name of competitorNames) {
      assert.doesNotMatch(visible, new RegExp(name, 'i'), `${path} names ${name} beside a Wispr referral link`)
    }
  }
})

test('every live partner declares how its referral id is recognised', () => {
  for (const entry of programs.filter(item => item.useHop && item.ourLink)) {
    // A bare parameter name would also match somebody else's id.
    const named = /=.+/.test(entry.attributionMarker ?? '')
    const fingerprinted = /^[a-z_]+=$/.test(entry.attributionMarker ?? '') && /^[0-9a-f]{64}$/.test(entry.attributionSha256 ?? '')
    assert.ok(named || fingerprinted, `${entry.tool} needs an attributionMarker that identifies us`)
  }
})

test('health report separates earning, due soon and not earning', () => {
  const sample = { ...program('ElevenLabs'), verifiedOn: '2027-01-02', checkedOn: '2027-01-02' }
  const state = date => registryHealth([sample], { now: new Date(date), warnDays: 10 })[0].state
  assert.equal(state('2027-01-03T12:00:00Z'), 'earning')
  assert.equal(state('2027-02-10T12:00:00Z'), 'due-soon')
  assert.equal(state('2027-03-01T12:00:00Z'), 'not-earning')
  assert.equal(daysLeft({ verifiedOn: undefined, checkedOn: '2027-01-02' }), null)
})

test('link check follows redirects and fails when the referral id is lost', async () => {
  const site = (finalUrl, status = 200) => async url => url === 'https://go.example/me'
    ? new Response(null, { status: 302, headers: { location: finalUrl } })
    : new Response('ok', { status })
  const check = (...args) => followIssuedLink('https://go.example/me', 'via=me', { fetcher: site(...args) })
  assert.equal((await check('https://vendor.example/?via=me')).ok, true)
  assert.equal((await check('https://vendor.example/')).ok, false)
  assert.equal((await check('https://vendor.example/?via=me', 404)).ok, false)
  assert.equal((await check('https://vendor.example/?via=me', 503)).ok, true)
  assert.equal((await check('https://vendor.example/', 503)).ok, false)
  assert.equal((await check('https://vendor.example/?via=someone-else')).ok, false)
  assert.equal((await followIssuedLink('https://go.example/me', null, { fetcher: site('https://vendor.example/') })).ok, false)
})

test('link check accepts a referral id that a vendor reads on one hop and then removes', async () => {
  const hops = {
    'https://go.example/me': 'https://vendor.example/?via=me',
    'https://vendor.example/?via=me': 'https://vendor.example/welcome',
  }
  const fetcher = finalStatus => async url => hops[url]
    ? new Response(null, { status: 302, headers: { location: hops[url] } })
    : new Response('ok', { status: finalStatus })
  assert.equal((await followIssuedLink('https://go.example/me', 'via=me', { fetcher: fetcher(200) })).ok, true)
  assert.equal((await followIssuedLink('https://go.example/me', 'via=me', { fetcher: fetcher(404) })).ok, false)
})

test('a readable id matches our whole value only', () => {
  assert.equal(carriesOurId('https://vendor.example/?a=1&via=me', 'via=me'), true)
  assert.equal(carriesOurId('https://vendor.example/?via=me2', 'via=me'), false)
  assert.equal(carriesOurId('https://vendor.example/?not_via=me', 'via=me'), false)
})

test('a fingerprinted id matches our value only', () => {
  const sha256 = createHash('sha256').update('ours').digest('hex')
  assert.equal(carriesOurId('https://vendor.example/?partner=ours', 'partner=', sha256), true)
  assert.equal(carriesOurId('https://vendor.example/?partner=theirs', 'partner=', sha256), false)
  assert.equal(carriesOurId('https://vendor.example/?partner=', 'partner=', sha256), false)
  assert.equal(carriesOurId('https://vendor.example/', 'partner=', sha256), false)
})
