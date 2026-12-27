import { pageKey } from './address.ts'
import type { Page } from './page.ts'
import { shownPath } from './report-text.ts'
import { mayRead, SEARCH_BOTS, type Robots } from './robots.ts'

export type Check = { id: string; state: 'fine' | 'fix' | 'unknown'; title: string; detail: string }

/** `null` means the file could not be read, which is different from a site that has none. */
export type SiteFiles = { robots: Robots | null; sitemap: { listed: string[]; complete: boolean } | null }

const LITTLE_TEXT = 400
/** Below this only a shell is left. A short page above it can be complete, so it is not called empty. */
const SHELL_TEXT = 40

const TYPED = new Set(['text', 'email', 'tel', 'url', 'number', 'search', 'textarea'])

const path = (url: string) => {
  const { pathname, search } = new URL(url)
  return pathname + search
}
const list = (items: string[]) => items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`
/** Only what a page shows can be judged on a page read in part, never what it lacks. */
const tooLarge = (pages: Page[]) => `${list(pages.map(page => shownPath(page.url)))} ${pages.length === 1 ? 'is' : 'are'} too large to read in full, so ${pages.length === 1 ? 'it was' : 'they were'} not judged here.`
const key = (url: string) => pageKey(new URL(url))

function bots(pages: Page[], { robots }: SiteFiles): Check {
  const title = 'Search assistants may read the pages'
  if (!robots) return { id: 'bots', state: 'unknown', title, detail: 'Your robots.txt did not open, so the rules for crawlers are not known.' }
  const blocked = SEARCH_BOTS.map(bot => ({ bot, on: pages.filter(page => !mayRead(robots, bot, path(page.url))) })).filter(item => item.on.length)
  if (!blocked.length) {
    return { id: 'bots', state: 'fine', title, detail: `robots.txt lets ${list([...SEARCH_BOTS])} read every page checked here. A firewall can still block them, and that does not show from outside.` }
  }
  return {
    id: 'bots',
    state: 'fix',
    title: 'robots.txt blocks search assistants',
    detail: blocked.map(({ bot, on }) => `${bot} may not read ${on.length === pages.length ? 'any page checked here' : list(on.map(page => shownPath(page.url)))}.`).join(' '),
  }
}

function source(pages: Page[]): Check {
  const short = pages.filter(page => page.text.length < LITTLE_TEXT)
  const thin = short.filter(page => !page.cut)
  if (!thin.length && short.length) return { id: 'source', state: 'unknown', title: 'The text is in the page source', detail: tooLarge(short) }
  if (!thin.length) return { id: 'source', state: 'fine', title: 'The text is in the page source', detail: 'Every page checked here has its text before any script runs, so a simple reader can see it.' }
  const shells = thin.filter(page => page.text.length < SHELL_TEXT)
  if (!shells.length) {
    return {
      id: 'source',
      state: 'unknown',
      title: 'Some pages have little text in the source',
      detail: `${list(thin.map(page => shownPath(page.url)))} ${thin.length === 1 ? 'has' : 'have'} only a few lines. If you see more in your browser, a script adds it, and assistants that do not run scripts miss that part.`,
    }
  }
  return {
    id: 'source',
    state: 'fix',
    title: 'Some pages are nearly empty without scripts',
    detail: `${list(shells.map(page => shownPath(page.url)))} ${shells.length === 1 ? 'has' : 'have'} almost no text in the source. Many assistants do not run scripts and would see an empty page.`,
  }
}

function addresses(pages: Page[], { sitemap }: SiteFiles): Check {
  const problems: string[] = []
  const hidden = pages.filter(page => page.noindex)
  if (hidden.length) problems.push(`${list(hidden.map(page => shownPath(page.url)))} ${hidden.length === 1 ? 'asks' : 'ask'} search engines not to list ${hidden.length === 1 ? 'it' : 'them'}.`)
  const elsewhere = pages.filter(page => {
    if (!page.canonical) return false
    try {
      return key(new URL(page.canonical, page.url).href) !== key(page.url)
    } catch {
      return true
    }
  })
  if (elsewhere.length) problems.push(`${list(elsewhere.map(page => shownPath(page.url)))} ${elsewhere.length === 1 ? 'names' : 'name'} a different page as the original.`)
  const unnamed = pages.filter(page => !page.canonical && !page.cut)
  if (unnamed.length) problems.push(`${list(unnamed.map(page => shownPath(page.url)))} ${unnamed.length === 1 ? 'does' : 'do'} not name a main address (rel="canonical").`)
  if (sitemap?.complete) {
    const listed = new Set(sitemap.listed.flatMap(url => {
      try {
        return [key(url)]
      } catch {
        return []
      }
    }))
    const missing = pages.filter(page => !listed.has(key(page.url)))
    if (!listed.size) problems.push('There is no sitemap at the usual address or in robots.txt.')
    else if (missing.length) problems.push(`The sitemap leaves out ${list(missing.map(page => shownPath(page.url)))}.`)
  }
  if (problems.length) return { id: 'addresses', state: 'fix', title: 'Page addresses need tidying', detail: problems.join(' ') }
  const unsure = pages.filter(page => !page.canonical && page.cut)
  if (unsure.length) return { id: 'addresses', state: 'unknown', title: 'Each page has one main address', detail: tooLarge(unsure) }
  if (!sitemap?.complete) return { id: 'addresses', state: 'unknown', title: 'Each page has one main address', detail: 'The pages name their own address. The sitemap could not be read in full, so it was not compared.' }
  return { id: 'addresses', state: 'fine', title: 'Each page has one main address', detail: 'Every page checked here names its own address and is in the sitemap.' }
}

function forms(pages: Page[]): Check {
  // A form with nothing visible sits in a closed dialog, so its hidden fields say nothing.
  const large = pages.filter(page => page.cut)
  const all = pages.filter(page => !page.cut).flatMap(page => page.forms.map(fields => ({ page, fields })))
    .filter(({ fields }) => fields.some(field => !field.hidden))
  if (!all.length && large.length) return { id: 'forms', state: 'unknown', title: 'Forms could not be checked in full', detail: tooLarge(large) }
  if (!all.length) {
    return { id: 'forms', state: 'unknown', title: 'No form to fill in was found', detail: 'None of these pages shows a form with fields in its source. It may load with a script, sit on another site, or not exist.' }
  }
  const problems: string[] = []
  const seen = new Set<string>()
  for (const { page, fields } of all) {
    const nameless = fields.filter(field => !field.hidden && !field.label)
    // The same newsletter form in every footer is one problem. A form that differs in labels or visibility is its own.
    const id = JSON.stringify(fields.map(({ kind, name, label, hidden, ariaHidden }) => [kind, name, label, hidden, ariaHidden]))
    if (seen.has(id)) continue
    seen.add(id)
    if (nameless.length) problems.push(`A form on ${shownPath(page.url)} has ${nameless.length === 1 ? 'a field' : `${nameless.length} fields`} without a label${nameless.some(field => field.name) ? ` (${list(nameless.map(field => field.name).filter(Boolean).slice(0, 4))})` : ''}.`)
    if (fields.some(field => !field.hidden && field.ariaHidden)) {
      problems.push(`A form on ${shownPath(page.url)} has a field hidden from screen readers by aria-hidden. Check this setting on the field and its parent elements.`)
    }
    for (const trap of fields.filter(field => field.hidden && TYPED.has(field.kind) && (field.label || field.name))) {
      problems.push(`A form on ${shownPath(page.url)} has a field hidden from people or from screen readers, named “${(trap.label || trap.name).slice(0, 60)}”. If it is a spam trap, an assistant that fills it in may lose the enquiry.`)
    }
  }
  if (problems.length) return { id: 'forms', state: 'fix', title: 'A form can trip an assistant', detail: problems.slice(0, 4).join(' ') }
  if (large.length) return { id: 'forms', state: 'unknown', title: 'Forms could not be checked in full', detail: tooLarge(large) }
  return { id: 'forms', state: 'fine', title: 'Form fields have labels', detail: 'Every visible field in the page source has a label. Nothing was submitted, so whether an enquiry arrives is not tested.' }
}

export const runChecks = (pages: Page[], files: SiteFiles): Check[] =>
  [bots(pages, files), source(pages), addresses(pages, files), forms(pages)]
