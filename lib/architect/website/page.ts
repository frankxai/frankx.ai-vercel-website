import { Parser } from 'htmlparser2'

import { publicUrl } from './address.ts'
import { shownPath } from './report-text.ts'

export type Field = { kind: string; label: string; name: string; hidden: boolean; ariaHidden: boolean }
export type Page = {
  url: string
  title: string
  description: string
  canonical: string | null
  noindex: boolean
  /** Too large to read in full, so what is missing here may stand further down. */
  cut: boolean
  /** What is in the page source, before any script runs. */
  text: string
  links: { url: string; text: string }[]
  forms: Field[][]
}

const SILENT = new Set(['script', 'style', 'template', 'noscript', 'svg', 'iframe', 'object'])
const INLINE = new Set(['a', 'abbr', 'b', 'bdi', 'cite', 'code', 'em', 'font', 'i', 'mark', 's', 'small', 'span', 'strong', 'sub', 'sup', 'time', 'u', 'wbr'])
const NOT_A_FIELD = new Set(['hidden', 'submit', 'button', 'reset', 'image'])

/** Browsers stop nesting here too. Without a limit, a page of nested tags keeps the server busy for seconds. */
const MAX_DEPTH = 512
const LABEL_CHARS = 300

const tidy = (text: string) => text.replace(/\s+/g, ' ').trim()

type Attributes = Record<string, string>
type Open = { silent: boolean; hidden: boolean; ariaHidden: boolean; control: boolean; id?: string; text?: string; labelFor?: string; label?: boolean; link?: string }
type RawField = { kind: string; name: string; named: string; labelledBy: string[]; id: string; wrap: Open | null; hidden: boolean; ariaHidden: boolean }

const HIDING = new Set(['hidden', 'invisible', 'sr-only', 'visually-hidden', 'screen-reader-text', 'opacity-0'])

function looksHidden(a: Attributes) {
  const classes = (a.class ?? '').toLowerCase().split(/\s+/)
  // "hidden md:block" is only hidden on small screens.
  const shownSomewhere = classes.some(name => /:(?:block|flex|grid|inline|visible|contents|not-sr-only|opacity-\d)/.test(name))
  return 'hidden' in a
    || /display\s*:\s*none|visibility\s*:\s*hidden|opacity\s*:\s*0(?![.\d])|(?:left|top)\s*:\s*-\d{3,}/i.test(a.style ?? '')
    || classes.some(name => /honey-?pot|^hp-field$/.test(name) || (HIDING.has(name) && !shownSomewhere))
}

/** A page can ask to stay out of search in its source or in the X-Robots-Tag header. Rules for other crawlers do not count. */
function staysOut(rules: string) {
  let agent = ''
  return rules.toLowerCase().split(',').some(part => {
    const [, name, rest] = /^\s*([\w-]+)\s*:(.*)$/.exec(part) ?? []
    const limit = /^\s*(?:max-|unavailable_after)/
    if (name && !limit.test(name)) agent = name
    const rule = name && !limit.test(name) ? rest : part
    // "max-image-preview: none" is about pictures, and the page stays listed.
    return ['', 'googlebot'].includes(agent) && !limit.test(rule) && rule.split(/\s+/).some(word => word === 'noindex' || word === 'none')
  })
}

export function readPage(html: string, url: URL, robotsTag: string | string[] = '', cut = false): Page {
  const noindex = Array.isArray(robotsTag) ? robotsTag.some(staysOut) : staysOut(robotsTag)
  const page: Page = { url: url.href, title: '', description: '', canonical: null, noindex, cut, text: '', links: [], forms: [] }
  const open: Open[] = []
  const labels = new Map<string, string>()
  const ids = new Map<string, string>()
  const forms: RawField[][] = []
  const formIds = new Map<string, RawField[]>()
  const joined: { to: string; field: RawField }[] = []
  const out: string[] = []
  let form: RawField[] | null = null
  let inTitle = false
  let base: URL | null = null

  // htmlparser2 ignores a nested <form> but lets its closing tag pop the
  // surrounding form. Ignore that token before it can also close the template.
  class PageParser extends Parser {
    override onclosetag(start: number, endIndex: number) {
      if (form && open.at(-1)?.silent && html.slice(start, endIndex).toLowerCase() === 'form') {
        this.startIndex = endIndex + 1
        return
      }
      super.onclosetag(start, endIndex)
    }
  }

  const parser = new PageParser({
    onopentag(tag, a) {
      const above = open.at(-1)
      const here: Open = {
        silent: Boolean(above?.silent) || SILENT.has(tag),
        hidden: Boolean(above?.hidden) || looksHidden(a),
        ariaHidden: Boolean(above?.ariaHidden) || a['aria-hidden']?.toLowerCase() === 'true',
        control: Boolean(above?.control) || tag === 'select' || tag === 'textarea',
      }
      if (a.id) Object.assign(here, { id: a.id, text: '' })
      if (tag === 'label') Object.assign(here, { label: true, labelFor: a.for, text: '' })
      if (tag === 'a' && a.href) Object.assign(here, { link: a.href, text: '' })
      open.push(here)
      if (open.length > MAX_DEPTH) {
        page.cut = true
        parser.pause()
        return
      }
      if (here.silent) return
      if (!INLINE.has(tag)) out.push('\n')

      if (tag === 'title' && !page.title) inTitle = true
      else if (tag === 'base' && a.href) base ??= publicUrl(a.href, url)
      else if (tag === 'meta') {
        const name = (a.name ?? '').toLowerCase()
        if (name === 'description') page.description = tidy(a.content ?? '')
        if ((name === 'robots' || name === 'googlebot') && staysOut(a.content ?? '')) page.noindex = true
      } else if (tag === 'link' && /(^|\s)canonical(\s|$)/i.test(a.rel ?? '')) page.canonical ??= a.href ? publicUrl(a.href, base ?? url)?.href ?? a.href : null
      else if (tag === 'img' && a.alt) out.push(` ${a.alt} `)
      else if (tag === 'form') {
        forms.push(form = [])
        if (a.id && !formIds.has(a.id)) formIds.set(a.id, form)
      }
      else if (tag === 'input' || tag === 'select' || tag === 'textarea') {
        const kind = tag === 'input' ? (a.type ?? 'text').toLowerCase() : tag
        if (NOT_A_FIELD.has(kind)) return
        const field: RawField = {
          kind,
          name: (a.name ?? '').slice(0, 100),
          named: tidy(a['aria-label'] ?? a.title ?? '').slice(0, LABEL_CHARS),
          labelledBy: (a['aria-labelledby'] ?? '').split(/\s+/).filter(Boolean).slice(0, 10),
          id: a.id ?? '',
          wrap: open.findLast(item => item.label) ?? null,
          hidden: here.hidden,
          ariaHidden: here.ariaHidden,
        }
        if (a.form) joined.push({ to: a.form, field })
        else form?.push(field)
      }
    },
    ontext(text) {
      if (open.at(-1)?.silent) return
      if (inTitle) {
        page.title += text
        return
      }
      out.push(text)
      // The options of a list and the words in a text box are content, so they never name a field.
      if (open.at(-1)?.control) return
      const start = text.slice(0, LABEL_CHARS)
      for (const item of open) if (item.text !== undefined && item.text.length < LABEL_CHARS) item.text += start
    },
    onclosetag(tag) {
      const here = open.pop()
      if (!here) return
      if (tag === 'title') inTitle = false
      if (tag === 'form') form = null
      if (here.silent) return
      if (!INLINE.has(tag)) out.push('\n')
      const text = tidy(here.text ?? '')
      if (here.id) ids.set(here.id, text)
      if (here.labelFor) labels.set(here.labelFor, text)
      if (here.link) {
        const to = publicUrl(here.link, base ?? url)
        if (to) page.links.push({ url: to.href, text })
      }
    },
  })
  parser.end(html)

  // Both go to the model, so a page cannot run up its cost with them.
  page.title = tidy(page.title).slice(0, 300)
  page.description = page.description.slice(0, 1000)
  page.text = out.join('').split('\n').map(tidy).filter(Boolean).join('\n')
  // <input form="id"> belongs to that form wherever it stands, also before it.
  for (const { to, field } of joined) formIds.get(to)?.push(field)
  // A label that points to another field names only that one.
  const around = (wrap: Open | null) => wrap?.labelFor === undefined ? tidy(wrap?.text ?? '') : ''
  // Labels can come after their field, so they are matched once the page has been read.
  page.forms = forms.filter(fields => fields.length).map(fields => fields.map(field => ({
    kind: field.kind,
    name: field.name,
    hidden: field.hidden,
    ariaHidden: field.ariaHidden,
    label: field.named
      || tidy(field.labelledBy.map(id => ids.get(id) ?? '').join(' '))
      || labels.get(field.id)
      || around(field.wrap),
  })))
  return page
}

/** One page of each kind comes first, in this order, so five price pages cannot crowd out the contact form. */
const KINDS = [
  /\b(?:contact|connect|kontakt|book(?:ing)?|appointment|termin|enquir\w*|inquir\w*|quote|anfrage|hire|work-with|get-started)\b/i,
  /\b(?:pric(?:e|es|ing)|preise?|tarife?|costs?|fees|plans)\b/i,
  /\b(?:services?|offers?|leistung(?:en)?|angebote?|products?|produkte?|solutions?|shop|menu|speisekarte|coaching|repairs?)\b/i,
  /\b(?:about|über|ueber|team|faq|cases?|references|referenzen|reviews?|testimonials)\b/i,
]
const NOT_WORTH_READING = /\.(pdf|jpe?g|png|gif|svg|webp|zip|mp[34]|docx?|xlsx?|xml)$|login|sign-?in|\bcart\b|warenkorb|privacy|datenschutz|\bterms\b|\bagb\b|imprint|impressum|cookie/i
const ARTICLE = /\/(?:blog|news|articles?|journal|magazine?|guides?|posts?|press|aktuelles)\/./i

/** The pages a buyer would open for this task. A sitemap adds pages that the front page does not link to. */
export function pagesToRead({ home, listed = [], task = '', isSameSite, key, limit }: {
  home: Page
  listed?: string[]
  task?: string
  isSameSite: (url: URL) => boolean
  key: (url: URL) => string
  limit: number
}): URL[] {
  const taskWords = task.toLowerCase().match(/[\p{L}\d]{4,}/gu) ?? []
  const found = new Map<string, { url: URL; kind: number; score: number }>()
  const own = key(new URL(home.url))
  const links = [...home.links.map(link => ({ ...link, linked: true })), ...listed.map(url => ({ url, text: '', linked: false }))]
  for (const link of links) {
    const url = publicUrl(link.url)
    if (!url) continue
    const id = key(url)
    const path = shownPath(url.href)
    if (!isSameSite(url) || id === own || url.search || NOT_WORTH_READING.test(path) || ARTICLE.test(path)) continue
    const words = `${path} ${link.text.slice(0, 60)}`.toLowerCase()
    const kind = KINDS.findIndex(pattern => pattern.test(words))
    const matches = taskWords.filter(word => words.includes(word)).length
    if (kind < 0 && !matches) continue
    const score = 4 + matches * 3 + (link.linked ? 1 : 0) - path.split('/').filter(Boolean).length
    if (score > (found.get(id)?.score ?? 0)) found.set(id, { url, kind, score })
  }
  const best = [...found.values()].sort((a, b) => b.score - a.score)
  const first = KINDS.flatMap((_, kind) => best.find(item => item.kind === kind) ?? [])
  return [...new Set([...first, ...best])].slice(0, limit).map(item => item.url)
}
