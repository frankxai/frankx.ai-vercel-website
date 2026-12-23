import { Parser } from 'htmlparser2'

import { publicUrl } from './address.ts'
import { shownPath } from './report-text.ts'

export type Field = { kind: string; label: string; name: string; hidden: boolean }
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

const tidy = (text: string) => text.replace(/\s+/g, ' ').trim()

type Attributes = Record<string, string>
type Open = { silent: boolean; hidden: boolean; id?: string; text?: string; labelFor?: string; label?: boolean; link?: string }
type RawField = { kind: string; name: string; named: string; labelledBy: string[]; id: string; wrap: Open | null; hidden: boolean }

const HIDING = new Set(['hidden', 'invisible', 'sr-only', 'visually-hidden', 'screen-reader-text', 'opacity-0'])

function looksHidden(a: Attributes) {
  const classes = (a.class ?? '').toLowerCase().split(/\s+/)
  // "hidden md:block" is only hidden on small screens.
  const shownSomewhere = classes.some(name => /:(?:block|flex|grid|inline|visible|contents|not-sr-only|opacity-\d)/.test(name))
  return 'hidden' in a
    || a['aria-hidden'] === 'true'
    || /display\s*:\s*none|visibility\s*:\s*hidden|opacity\s*:\s*0(?![.\d])|(?:left|top)\s*:\s*-\d{3,}/i.test(a.style ?? '')
    || classes.some(name => /honey-?pot|^hp-field$/.test(name) || (HIDING.has(name) && !shownSomewhere))
}

/** A page can ask to stay out of search in its source or in the X-Robots-Tag header. Rules for other crawlers do not count. */
function staysOut(rules: string) {
  let agent = ''
  return rules.toLowerCase().split(',').some(part => {
    const [, name, rest] = /^\s*([\w-]+)\s*:(.*)$/.exec(part) ?? []
    // "max-image-preview: none" is about pictures, and the page stays listed.
    if (name && /^(?:max-|unavailable_after)/.test(name)) return false
    if (name) agent = name
    return ['', 'googlebot'].includes(agent) && (rest ?? part).split(/\s+/).some(word => word === 'noindex' || word === 'none')
  })
}

export function readPage(html: string, url: URL, robotsTag = '', cut = false): Page {
  const page: Page = { url: url.href, title: '', description: '', canonical: null, noindex: staysOut(robotsTag), cut, text: '', links: [], forms: [] }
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

  const parser = new Parser({
    onopentag(tag, a) {
      const above = open.at(-1)
      const here: Open = {
        silent: Boolean(above?.silent) || SILENT.has(tag),
        hidden: Boolean(above?.hidden) || looksHidden(a),
      }
      if (a.id) Object.assign(here, { id: a.id, text: '' })
      if (tag === 'label') Object.assign(here, { label: true, labelFor: a.for, text: '' })
      if (tag === 'a' && a.href) Object.assign(here, { link: a.href, text: '' })
      open.push(here)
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
          name: a.name ?? '',
          named: tidy(a['aria-label'] ?? a.title ?? ''),
          labelledBy: (a['aria-labelledby'] ?? '').split(/\s+/).filter(Boolean),
          id: a.id ?? '',
          wrap: open.findLast(item => item.label) ?? null,
          hidden: here.hidden,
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
      for (const item of open) if (item.text !== undefined && item.text.length < 300) item.text += text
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

  page.title = tidy(page.title)
  page.text = out.join('').split('\n').map(tidy).filter(Boolean).join('\n')
  // <input form="id"> belongs to that form wherever it stands, also before it.
  for (const { to, field } of joined) formIds.get(to)?.push(field)
  // Labels can come after their field, so they are matched once the page has been read.
  page.forms = forms.filter(fields => fields.length).map(fields => fields.map(field => ({
    kind: field.kind,
    name: field.name,
    hidden: field.hidden,
    label: field.named
      || tidy(field.labelledBy.map(id => ids.get(id) ?? '').join(' '))
      || labels.get(field.id)
      || tidy(field.wrap?.text ?? ''),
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
