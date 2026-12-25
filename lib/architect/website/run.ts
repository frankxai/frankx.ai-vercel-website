import type { ResolvedOffer } from '../offers.ts'
import { pageKey, sameSite } from './address.ts'
import { runChecks, type Check, type SiteFiles } from './checks.ts'
import { FetchProblem, fetchPublic, type Fetched } from './fetch.ts'
import { pagesToRead, readPage, type Page } from './page.ts'
import { writeReport, type Report } from './report.ts'
import { mayRead, OUR_BOT, parseRobots } from './robots.ts'

const MORE_PAGES = 5
const CHILD_SITEMAPS = 3
/** Google reads this much of a robots.txt as well. */
const ROBOTS_BYTES = 500 * 1024
/** The most addresses one sitemap may hold (sitemaps.org). */
const SITEMAP_ADDRESSES = 50_000

export type StopReason = 'not-public' | 'unreachable' | 'refused' | 'not-a-page' | 'slow-down' | 'closed'
export type WebsiteEvent =
  | { type: 'page'; url: string; note: string | null }
  | { type: 'checked'; site: string; checks: Check[] }
  | { type: 'report'; report: Report; offer: ResolvedOffer }
  | { type: 'stopped'; reason: StopReason; status?: number }
  /** The checks stand, and only the model's part is missing. */
  | { type: 'unread' }

const isHtml = ({ type }: Fetched) => !type || /html/i.test(type)
/** A refusal or a server fault says nothing about whether the file exists. */
const unclear = ({ status }: Fetched) => status >= 500 || [401, 403, 429].includes(status)
const opened = ({ status }: Fetched) => status >= 200 && status < 300

function whyNot(error: unknown) {
  if (error instanceof FetchProblem && error.reason === 'left-site') return 'It leads to another site.'
  if (error instanceof FetchProblem && error.reason === 'closed') return 'robots.txt asks crawlers to leave it alone, so it was not opened.'
  return 'It did not answer.'
}

export async function* checkWebsite({ address, task, admitSite, fetcher = fetchPublic, signal, ...forModel }: {
  address: URL
  task: string
  /** Asked when the address leads to another site, so the limit holds for the site that is read. */
  admitSite?: (site: URL) => Promise<'ok' | 'slow-down' | 'closed'>
  fetcher?: typeof fetchPublic
  signal?: AbortSignal
} & Omit<Parameters<typeof writeReport>[0], 'pages' | 'checks' | 'task' | 'abortSignal'>): AsyncGenerator<WebsiteEvent> {
  let front: Fetched
  try {
    front = await fetcher(address, { signal })
  } catch (error) {
    yield { type: 'stopped', reason: error instanceof FetchProblem && error.reason === 'not-public' ? 'not-public' : 'unreachable' }
    return
  }
  if (admitSite && !sameSite(front.url, address)) {
    const admitted = await admitSite(front.url)
    if (admitted !== 'ok') {
      yield { type: 'stopped', reason: admitted }
      return
    }
  }
  if (!opened(front)) {
    yield { type: 'stopped', reason: [401, 403, 429, 503].includes(front.status) ? 'refused' : 'unreachable', status: front.status }
    return
  }
  if (!isHtml(front)) {
    yield { type: 'stopped', reason: 'not-a-page' }
    return
  }

  const home = readPage(front.body, front.url, front.robotsTag, front.cut)
  yield { type: 'page', url: home.url, note: null }
  const pages: Page[] = [home]

  const file = async (url: URL, mayOpen?: (url: URL) => boolean, maxBytes = 3_000_000) => {
    try {
      return await fetcher(url, { signal, stayOn: front.url, mayOpen, maxBytes })
    } catch {
      return null
    }
  }
  const robotsFile = await file(new URL('/robots.txt', front.url), undefined, ROBOTS_BYTES)
  // A 4xx means the site sets no rules. An HTML page at this address is a missing file in disguise.
  const robots = !robotsFile || unclear(robotsFile) ? null
    : parseRobots(opened(robotsFile) && !/<html/i.test(robotsFile.body.slice(0, 500)) ? robotsFile.body : '')

  const mayOpen = (url: URL) => !robots || mayRead(robots, OUR_BOT, url.pathname + url.search)
  // Crawlers stay out while a site cannot say what its rules are (RFC 9309, 2.3.1.4), so only the front page is read.
  const rulesDown = !robotsFile || robotsFile.status >= 500 || robotsFile.status === 429

  const sitemap = rulesDown ? null : await readSitemap(robots?.sitemaps ?? [], front.url, url => file(url, mayOpen))
  const wanted = pagesToRead({
    home, listed: sitemap?.listed, task, isSameSite: url => sameSite(url, front.url), key: pageKey, limit: MORE_PAGES,
  })
  const results = wanted.map(async (url): Promise<Page | string> => {
    if (rulesDown) return 'robots.txt did not answer, so only the front page was read.'
    try {
      const got = await fetcher(url, { signal, stayOn: front.url, mayOpen })
      if (!opened(got)) return `It answered with error ${got.status}.`
      return isHtml(got) ? readPage(got.body, got.url, got.robotsTag, got.cut) : 'It is a file, so it was not read.'
    } catch (error) {
      return whyNot(error)
    }
  })
  for (const [i, result] of results.entries()) {
    const page = await result
    if (typeof page === 'string') {
      yield { type: 'page', url: wanted[i].href, note: page }
    } else if (!pages.some(known => pageKey(new URL(known.url)) === pageKey(new URL(page.url)))) {
      pages.push(page)
      yield { type: 'page', url: page.url, note: null }
    }
  }

  const checks = runChecks(pages, { robots, sitemap })
  yield { type: 'checked', site: front.url.hostname, checks }

  const written = pages.some(page => page.text.length > 200)
    ? await writeReport({ ...forModel, pages, checks, task, abortSignal: signal })
    : null
  yield written ? { type: 'report', ...written } : { type: 'unread' }
}

async function readSitemap(named: string[], site: URL, file: (url: URL) => Promise<Fetched | null>): Promise<SiteFiles['sitemap']> {
  const locations = (xml: string) => [...xml.matchAll(/<loc>\s*(?:<!\[CDATA\[\s*)?([^<\]\s]+)/gi)].slice(0, SITEMAP_ADDRESSES).map(match => match[1].replace(/&amp;/g, '&'))
  const at = (address: string) => {
    try {
      return new URL(address, site)
    } catch {
      return null
    }
  }
  // A dead address in robots.txt says nothing about the next one, or about the usual one.
  const places = [...named, '/sitemap.xml']
  let first: Fetched | null = null
  let tried = 0
  while (tried < Math.min(places.length, CHILD_SITEMAPS) && !(first && opened(first))) {
    const place = at(places[tried++])
    first = place && await file(place)
    if (!first || unclear(first)) return null
  }
  if (!first || !opened(first)) return { listed: [], complete: tried === places.length }
  const last = tried >= named.length
  // Packed files and pages in disguise open without holding a single address.
  if (!/<loc>/i.test(first.body)) return null
  if (!/<sitemapindex/i.test(first.body)) {
    return { listed: locations(first.body), complete: !first.cut && last }
  }
  const children = locations(first.body)
  const read = await Promise.all(children.slice(0, CHILD_SITEMAPS).map(child => {
    const url = at(child)
    return url ? file(url) : null
  }))
  return {
    listed: read.flatMap(child => child && opened(child) ? locations(child.body) : []),
    complete: last && !first.cut && children.length <= CHILD_SITEMAPS && read.every(child => child && opened(child) && !child.cut && /<urlset/i.test(child.body)),
  }
}
