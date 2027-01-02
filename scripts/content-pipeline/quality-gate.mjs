import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'

const SLOP = [
  'delve',
  'dive into',
  "it's worth noting",
  'certainly',
  'absolutely',
  'unleash',
  'unlock the power of',
  'revolutionary',
  'game-changing',
]

const FIRST_PERSON = /\b(I|I'm|I've|I'd|my|me|we|we're|our|ours)\b/

export function loadExistingCorpus(blogDir = path.join(process.cwd(), 'content/blog')) {
  const files = fs.readdirSync(blogDir).filter((name) => name.endsWith('.mdx'))
  return files.map((file) => {
    const raw = fs.readFileSync(path.join(blogDir, file), 'utf8')
    const { data } = matter(raw)
    return {
      slug: file.replace(/\.mdx$/, ''),
      title: String(data.title || ''),
    }
  })
}

function wordCount(text) {
  return text.split(/\s+/).filter(Boolean).length
}

function internalLinks(body) {
  return [...body.matchAll(/\]\((\/blog\/[a-z0-9-]+)\)/g)].map((match) => match[1])
}

export function runQualityGate({ mdx, existing = loadExistingCorpus(), minWords = 800 }) {
  const failures = []
  let parsed
  try {
    parsed = matter(mdx)
  } catch (error) {
    return { pass: false, failures: [`frontmatter: ${error.message}`], wordCount: 0 }
  }

  const { data, content } = parsed
  const required = ['title', 'description', 'date', 'author', 'slug', 'image', 'imageAlt']
  for (const key of required) {
    if (!data[key]) failures.push(`frontmatter missing ${key}`)
  }
  if (data.author && data.author !== 'Frank Riemer') {
    failures.push('author must be Frank Riemer')
  }
  if (data.slug && existing.some((post) => post.slug === data.slug)) {
    failures.push(`duplicate slug ${data.slug}`)
  }
  if (data.title && existing.some((post) => post.title.toLowerCase() === String(data.title).toLowerCase())) {
    failures.push(`duplicate title ${data.title}`)
  }

  const words = wordCount(content)
  if (words < minWords) failures.push(`word count ${words} is below ${minWords}`)

  const sources = Array.isArray(data.sources) ? data.sources : []
  if (sources.length < 2) failures.push('need at least two cited sources')
  for (const source of sources) {
    if (!source?.url || !source?.title) failures.push('each source needs a title and url')
  }

  const links = new Set(internalLinks(content))
  if (links.size < 3) failures.push(`need 3 internal blog links, found ${links.size}`)

  if (!data.imageAlt || String(data.imageAlt).trim().length < 8) {
    failures.push('image alt text is missing or too short')
  }

  if (FIRST_PERSON.test(content)) failures.push('body uses first person')
  const lower = content.toLowerCase()
  for (const phrase of SLOP) {
    if (lower.includes(phrase)) failures.push(`brand voice: ${phrase}`)
  }

  const faq = Array.isArray(data.faq) ? data.faq : []
  if (faq.length < 2) failures.push('frontmatter faq needs at least two questions')

  let schema
  try {
    schema = typeof data.schemaJson === 'string' ? JSON.parse(data.schemaJson) : data.schemaJson
  } catch {
    failures.push('schemaJson is not valid JSON')
  }
  if (!schema || schema.author?.['@id'] !== 'https://www.frankx.ai/#frank-riemer') {
    failures.push('JSON-LD author must reference https://www.frankx.ai/#frank-riemer')
  }
  if (schema && schema['@type'] !== 'Article' && schema['@type'] !== 'BlogPosting') {
    failures.push('JSON-LD @type must be Article or BlogPosting')
  }

  return { pass: failures.length === 0, failures, wordCount: words, slug: data.slug, title: data.title }
}
