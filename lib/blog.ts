import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import readingTime from 'reading-time'
import { cache } from 'react'
import imageNeeds from '@/data/tools/image-needs.json'
import blogHeroManifest from '@/data/blog-hero-manifest.json'
import { isCanonicalBlogSlug } from './blog-redirects.mjs'

const blogDirectory = path.join(process.cwd(), 'content/blog')
const blogImageFallback = '/images/blog/editorial/headers/best-ai-tools-for-creators-2026-hero.webp'
const pendingBlogHeroPaths = new Set(
  (imageNeeds.needs as Array<{ heroPath: string; status?: string }>)
    .filter((need) => need.status?.startsWith('pending'))
    .map((need) => need.heroPath)
)

// FAQ item for AI-extractable structured content
export interface FAQItem {
  q?: string
  a?: string
  question?: string
  answer?: string
}

export type FAQSource = 'body' | 'frontmatter'

// Multi-part series membership. Articles sharing a series.slug are linked
// together (prev/next nav + "Part N of M") by SeriesNav.
export interface BlogSeries {
  slug: string // stable series id, e.g. "higher-self-protocol"
  title: string // display title, e.g. "The Higher Self Protocol"
  part: number // 1-based position of this article in the series
  total: number // total parts planned (for "Part N of M")
}

export interface BlogStewardship {
  note?: string
  humanLead?: string
  roles?: string[]
  models?: string[]
  skills?: string[]
  verifiedAt?: string
}

export interface BlogPost {
  slug: string
  title: string
  description: string
  date: string
  author: string
  category: string
  tags: string[]
  image?: string
  imageCaption?: string
  coverAlt?: string
  imageAlt?: string
  ogImage?: string
  thumbnailHook?: string // Short 3-6 word high-contrast visual callout badge on HeroImage
  readingTime: string
  keywords?: string[]
  readingGoal?: string
  content?: string
  featured?: boolean
  flagship?: boolean
  flagshipOrder?: number
  canonical?: string // Override canonical URL (point a duplicate at its primary)
  noindex?: boolean // Emit robots noindex, follow and exclude from sitemap + /blog index
  unlisted?: boolean // Hide from default /blog AI-Architect showcase (keeps live URL)
  draft?: boolean // Exclude from public build/sitemap/index
  lane?: 'editorial' | 'buyer-guide' | 'deals' | 'archive'
  researchHubs?: string[]
  estateLinks?: Array<{ site: string; label: string; url: string; reason?: string }>

  // AI-First Content Fields
  tldr?: string // 50-word summary for AI extraction
  faq?: FAQItem[] // Question-answer pairs for FAQPage schema
  faqSource?: FAQSource // Explicit JSON-LD source when a post contains both representations
  schema?: string[] // Schema types to generate (Article, FAQPage, HowTo)
  lastUpdated?: string // Freshness signal for search engines

  // Series membership (optional) — drives SeriesNav prev/next
  series?: BlogSeries

  // Transparent AI studio team, LLM, and skill provenance
  stewardship?: BlogStewardship

  /**
   * AI Architect Recommendation box (rendered after the Reading Goal).
   * The signature format: the routing call, which AI CoE pillar the decision
   * lives in, and which agent personas should run what.
   */
  architectNote?: {
    recommendation: string
    coePillar?: string
    personas?: Array<{ persona: string; pick: string }>
  }
}

export type BlogPostSummary = Omit<BlogPost, 'content'>

// Normalize frontmatter field variants to canonical BlogPost fields
function normalizeFrontmatter(data: Record<string, any>): Record<string, any> {
  const normalized = { ...data }
  if (!normalized.date && normalized.publishedAt) {
    normalized.date = normalized.publishedAt
  }
  if (!normalized.description && normalized.excerpt) {
    normalized.description = normalized.excerpt
  }
  if (!normalized.lastUpdated && normalized.updatedAt) {
    normalized.lastUpdated = normalized.updatedAt
  }
  if (!normalized.keywords && normalized.seo?.keywords) {
    normalized.keywords = normalized.seo.keywords
  }
  if (typeof normalized.architectNote === 'string') {
    normalized.architectNote = {
      recommendation: normalized.architectNote,
    }
  }
  if (typeof normalized.stewardship === 'string') {
    normalized.stewardship = {
      note: normalized.stewardship,
    }
  }
  return normalized
}

// Frontmatter frequently references hero files that were never generated
// (~114 posts as of 2026-07-02). A missing local file must never reach the
// client as a broken <img> — fall back to an existing category hero instead.
//
// Existence comes from data/blog-hero-manifest.json (written by
// scripts/build-route-index.mjs in the prebuild slot), NOT a runtime
// fs.existsSync: a dynamic path under public/ defeats Next's output file
// tracing, which then bundles the whole public/images subtree into every
// serverless function importing this module (api/md exceeded Vercel's
// 250 MB function limit). A static JSON import traces to one small file.
const blogHeroFiles = new Set<string>(blogHeroManifest as string[])

function localImageExists(image: string): boolean {
  // Only /images/blog/** is manifest-tracked; other local paths are trusted
  // (pre-fallback behavior — nothing outside the blog tree was reported broken).
  if (!image.startsWith('/images/blog/')) return true
  return blogHeroFiles.has(image)
}

function resolveBlogImage(image: unknown, slug: string): string | undefined {
  if (typeof image !== 'string' || image.trim() === '') return undefined
  if (!image.startsWith('/')) return image
  if (!pendingBlogHeroPaths.has(image) && localImageExists(image)) return image

  if (/video|short|youtube|image|photo|camera|canva|capcut|descript|heygen|higgsfield|opus|presentation|gamma/.test(slug)) {
    return '/images/blog/generated/ai-image-video-generation-playbook-2026-premium-hero.png'
  }
  if (/claude|chatgpt|gemini|gpt|grok|llm|model|frontier|local/.test(slug)) {
    return '/images/blog/editorial/headers/ai-model-routing-guide-hero.webp'
  }
  if (/agent|workflow|automation|n8n|builder|production/.test(slug)) {
    return '/images/blog/generated/production-agentic-ai-systems-premium-hero.png'
  }
  if (/code|coding|cursor|windsurf/.test(slug)) {
    return '/images/blog/generated/ultimate-guide-ai-coding-agents-2026-premium-hero.png'
  }
  if (/skill|coe|note|knowledge/.test(slug)) {
    return '/images/blog/editorial/headers/skill-libraries-ai-coe-governance-hero.webp'
  }

  return blogImageFallback
}

function buildBlogPost(slug: string, data: Record<string, any>, content: string): BlogPost {
  const normalized = normalizeFrontmatter(data)
  const readTime = readingTime(content)

  return {
    slug,
    content,
    readingTime: readTime.text,
    ...normalized,
    image: resolveBlogImage(normalized.image, slug),
  } as BlogPost
}

// React cache() is request-scoped, so it re-reads and parses the whole local
// corpus for every prerendered article. Production content is immutable for the
// lifetime of a build/runtime module; retain one corpus per worker instead.
// Development deliberately bypasses this cache so MDX edits remain visible.
let productionBlogPosts: BlogPost[] | undefined
let productionBlogPostSummaries: BlogPostSummary[] | undefined
let productionAllCanonicalPosts: BlogPost[] | undefined

function loadAllCanonicalPosts(): BlogPost[] {
  if (process.env.NODE_ENV === 'production' && productionAllCanonicalPosts) {
    return productionAllCanonicalPosts
  }

  const fileNames = fs.readdirSync(blogDirectory)
  const allPostsData = fileNames
    .filter((name) => name.endsWith('.mdx'))
    .filter((name) => isCanonicalBlogSlug(name.replace(/\.mdx$/, '')))
    .map((fileName) => {
      const slug = fileName.replace(/\.mdx$/, '')
      const fullPath = path.join(blogDirectory, fileName)
      const fileContents = fs.readFileSync(fullPath, 'utf8')
      const { data, content } = matter(fileContents)
      return buildBlogPost(slug, data, content)
    })

  const sortedPosts = allPostsData.sort((a, b) => (new Date(a.date) > new Date(b.date) ? -1 : 1))
  if (process.env.NODE_ENV === 'production') {
    productionAllCanonicalPosts = sortedPosts
  }
  return sortedPosts
}

/**
 * Returns every canonical non-draft slug (including unlisted/noindex archive
 * entries) so generateStaticParams preserves 100% of working URLs at HTTP 200.
 */
export function getAllStaticBlogSlugs(): string[] {
  return loadAllCanonicalPosts()
    .filter((post) => post.draft !== true)
    .map((post) => post.slug)
}

/**
 * Returns indexed commercial buyer-guide and partner-deal posts for /deals.
 */
export function getCommercialBlogPosts(): BlogPostSummary[] {
  return loadAllCanonicalPosts()
    .filter(
      (post) =>
        post.draft !== true &&
        post.noindex !== true &&
        (post.lane === 'buyer-guide' || post.lane === 'deals')
    )
    .map(({ content: _content, ...post }) => post)
}

/**
 * Returns public, listed, indexable editorial posts for /blog and related rails.
 * Keeps archived/unlisted/noindexed posts live at /blog/[slug] without diluting
 * the primary AI Architect showcase.
 */
export function getAllBlogPosts(): BlogPost[] {
  if (process.env.NODE_ENV === 'production' && productionBlogPosts) {
    return productionBlogPosts
  }

  const listedPosts = loadAllCanonicalPosts().filter(
    (post) => post.draft !== true && post.noindex !== true && post.unlisted !== true
  )
  if (process.env.NODE_ENV === 'production') {
    productionBlogPosts = listedPosts
  }
  return listedPosts
}

export function getAllBlogPostSummaries(): BlogPostSummary[] {
  if (process.env.NODE_ENV === 'production' && productionBlogPostSummaries) {
    return productionBlogPostSummaries
  }

  const summaries = getAllBlogPosts().map(({ content: _content, ...post }) => post)
  if (process.env.NODE_ENV === 'production') {
    productionBlogPostSummaries = summaries
  }
  return summaries
}

export const getBlogPost = cache((slug: string): BlogPost | null => {
  if (!isCanonicalBlogSlug(slug)) return null

  try {
    const fullPath = path.join(blogDirectory, `${slug}.mdx`)

    const fileContents = fs.readFileSync(fullPath, 'utf8')
    const { data, content } = matter(fileContents)
    return buildBlogPost(slug, data, content)
  } catch {
    return null
  }
})

export function getFeaturedPosts(): BlogPost[] {
  return getAllBlogPosts().filter(post => post.featured).slice(0, 3)
}

/**
 * Curated flagship articles — the editorial best-of, shown first on the blog
 * index with large visuals. Driven by `flagship: true` frontmatter and ordered
 * by `flagshipOrder` (ascending). Distinct from the broad `featured` flag.
 */
export function getFlagshipPosts(): BlogPost[] {
  return getAllBlogPosts()
    .filter((post) => post.flagship)
    .sort((a, b) => (a.flagshipOrder ?? 99) - (b.flagshipOrder ?? 99))
}

export function getPostsByCategory(category: string): BlogPost[] {
  return getAllBlogPosts().filter(post => 
    post.category.toLowerCase() === category.toLowerCase()
  )
}

export function getPostsByTag(tag: string): BlogPost[] {
  return getAllBlogPosts().filter(post =>
    post.tags.some(t => t.toLowerCase() === tag.toLowerCase())
  )
}

/**
 * Return every published post in a series, ordered by part number.
 * Used by SeriesNav to resolve prev/next and the "Part N of M" rail.
 */
export function getSeriesPosts(seriesSlug: string): BlogPost[] {
  return getAllBlogPosts()
    .filter(post => post.series?.slug === seriesSlug)
    .sort((a, b) => (a.series?.part ?? 0) - (b.series?.part ?? 0))
}

/**
 * Extract FAQ pairs from MDX content body.
 * Handles two formats:
 *   1. **Q: Question?** followed by answer text
 *   2. ### Question? followed by answer paragraph(s)
 * Only looks within ## FAQ or ## Frequently Asked Questions sections.
 */
export function normalizeFAQText(value: unknown): string {
  return String(value ?? '')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`+([^`]+)`+/g, '$1')
    .replace(/\\([\\`*_{}\[\]()#+\-.!])/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/~~([^~]+)~~/g, '$1')
    .replace(/(^|\s)[*-]\s+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

export function extractFAQFromContent(content: string): { question: string; answer: string }[] {
  // Find the FAQ section.
  // NOTE: no `m` flag on purpose — with `m`, `$` matches at every end-of-line,
  // so the lazy capture stops at the first newline and the section comes back
  // empty (zero FAQ pairs for every post). Anchor the heading with `(?:^|\n)`
  // instead so `$` here means end-of-string.
  const faqMatch = content.match(/(?:^|\n)## (?:FAQ|Frequently Asked[^\n]*)\n([\s\S]*?)(?=\n## [^#]|\n---\n|$)/)
  if (!faqMatch) return []

  const faqSection = faqMatch[1]
  const faqs: { question: string; answer: string }[] = []

  // Pattern 1: **Q: Question?** \n Answer
  const boldQPattern = /\*\*Q:\s*(.+?)\*\*\s*\n([\s\S]*?)(?=\*\*Q:|### |$)/g
  let match
  while ((match = boldQPattern.exec(faqSection)) !== null) {
    const question = match[1].trim()
    const answer = match[2].trim()
    if (question && answer) {
      faqs.push({ question, answer })
    }
  }

  // Pattern 2: ### Question? \n\n Answer paragraph
  if (faqs.length === 0) {
    const h3Pattern = /### (.+?)\n\n([\s\S]*?)(?=\n### |\n## |$)/g
    while ((match = h3Pattern.exec(faqSection)) !== null) {
      const question = match[1].trim()
      const answer = match[2].trim()
      if (question && answer) {
        faqs.push({ question, answer })
      }
    }
  }

  const seen = new Set<string>()
  return faqs
    .map(({ question, answer }) => ({
      question: normalizeFAQText(question),
      answer: normalizeFAQText(answer),
    }))
    .filter(({ question, answer }) => {
      const key = question.toLocaleLowerCase('en-US')
      if (!question || !answer || seen.has(key)) return false
      seen.add(key)
      return true
    })
}
