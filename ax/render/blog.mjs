/**
 * Content-side AX checks (AR-READ-04/05/11 for posts).
 *
 * The study's per-page evidence: 82% of answers traced back to a page the agent
 * fetched, and that page was a docs page 47% of the time. Posts still answer the
 * long tail, but only if a paragraph can be lifted alone, the numbers are text,
 * and code carries a language tag (61% of agent answers containing code lifted
 * lines verbatim from a fetched page).
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, extname } from 'node:path'

const TEMPLATE_SMELLS = [
  /examines core production patterns/i,
  /in today['’]s fast[- ]paced/i,
  /let['’]s dive in/i,
  /this comprehensive guide/i,
  /whether you['’]re a .* or a /i,
]

export const BLOG_RULES = {
  'blog.frontmatter': 'title, description and a date are required; an agent cannot cite an undated claim',
  'blog.description': 'description must be 50-200 chars so it survives as a standalone answer fragment',
  'blog.answer-first': 'the first paragraph after the frontmatter must be a quotable answer of 90 words or fewer',
  'blog.code-lang': 'every fenced code block needs a language tag',
  'blog.template': 'no shared TL;DR template across posts',
  'blog.numbers': 'a post about price, limits or capability must state at least one number as text',
  'blog.links': 'a post should link one product, docs or pricing page',
}

function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!m) return { data: {}, body: raw, present: false }
  const data = {}
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/)
    if (!kv) continue
    let v = kv[2].trim()
    if (/^['"].*['"]$/.test(v)) v = v.slice(1, -1)
    if (v === 'true') v = true
    else if (v === 'false') v = false
    data[kv[1]] = v
  }
  return { data, body: raw.slice(m[0].length), present: true }
}

function firstParagraph(body) {
  const stripped = body.replace(/^#.*$/gm, '').replace(/^>.*$/gm, '').trim()
  const para = stripped.split(/\n\s*\n/).find((p) => p.trim().length > 0) || ''
  return para.replace(/\s+/g, ' ').trim()
}

export function checkPost(raw, { slug = 'unknown' } = {}) {
  const findings = []
  const add = (rule, msg, level = 'warn') => findings.push({ slug, rule, msg, level })
  const { data, body, present } = parseFrontmatter(raw)

  if (!present) add('blog.frontmatter', 'no frontmatter block', 'error')
  if (present) {
    if (!data.title) add('blog.frontmatter', 'no title', 'error')
    if (!data.description) add('blog.frontmatter', 'no description', 'error')
    if (!data.date && !data.publishedAt && !data.updated) add('blog.frontmatter', 'no date', 'error')
  }

  const desc = data.description || ''
  if (desc && (desc.length < 50 || desc.length > 200)) {
    add('blog.description', `description is ${desc.length} chars, target 50-200`)
  }

  const fp = firstParagraph(body)
  const words = fp.split(/\s+/).filter(Boolean).length
  if (words > 90) add('blog.answer-first', `first paragraph is ${words} words; an agent quotes it whole`)

  for (const fence of body.matchAll(/^```(\S*)\s*$/gm)) {
    if (!fence[1]) add('blog.code-lang', 'a fenced code block has no language tag')
  }

  for (const smell of TEMPLATE_SMELLS) {
    if (smell.test(body)) add('blog.template', `template phrase: ${smell.source}`)
  }

  const head = `${data.title || ''} ${desc} ${body.slice(0, 1200)}`
  const isNumericTopic = /\b(pric|cost|plan|limit|quota|tier|pricing|how much)\b/i.test(head)
  if (isNumericTopic && !/(?:[€$£]\s?\d|\b\d[\d.,]*\s?(?:EUR|USD|GBP|%|per month|\/mo|credits?|words|tokens|seats?)\b)/i.test(body)) {
    add('blog.numbers', 'price/limit topic with no number stated as text')
  }

  if (!/\]\((?:\/|https?:\/\/)/.test(body)) add('blog.links', 'no internal or product link')

  const errors = findings.filter((f) => f.level === 'error').length
  const score = Math.max(0, 100 - errors * 25 - (findings.length - errors) * 8)
  return { slug, findings, score, ok: errors === 0 }
}

export function scanBlog(dir, { limit = Infinity } = {}) {
  if (!existsSync(dir)) return { dir, posts: [], files: 0 }
  const files = []
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      const p = join(d, name)
      const s = statSync(p)
      if (s.isDirectory()) {
        if (/node_modules|\.next|dist|\.git/.test(name)) continue
        walk(p)
      } else if (['.md', '.mdx'].includes(extname(name)) && !/^(README|CLAUDE|CONTENT_SCHEMA|EDITORIAL_STANDARD)/i.test(name)) {
        files.push(p)
      }
    }
  }
  walk(dir)
  const posts = files.slice(0, limit).map((p) => checkPost(readFileSync(p, 'utf8'), { slug: p.slice(dir.length + 1) }))
  return { dir, files: files.length, posts }
}

export function summarize(scan) {
  const n = scan.posts.length
  if (!n) return `${scan.dir}: no posts found`
  const avg = Math.round(scan.posts.reduce((a, p) => a + p.score, 0) / n)
  const byRule = {}
  for (const p of scan.posts) for (const f of p.findings) byRule[f.rule] = (byRule[f.rule] || 0) + 1
  const worst = Object.entries(byRule).sort((a, b) => b[1] - a[1])
  return [
    `${scan.dir}: ${n} posts, average ${avg}/100`,
    ...worst.map(([rule, count]) => `  ${String(count).padStart(4)}  ${rule} — ${BLOG_RULES[rule] || ''}`),
  ].join('\n')
}
