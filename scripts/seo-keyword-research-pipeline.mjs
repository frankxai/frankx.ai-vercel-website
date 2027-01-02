#!/usr/bin/env node
/**
 * seo-keyword-research-pipeline.mjs — Zero-dependency Node 24 SEO & keyword
 * intelligence CLI for frankx.ai blog operations.
 *
 * Uses built-in Node modules only (no gray-matter or npm installs required).
 *
 * Usage:
 *   node scripts/seo-keyword-research-pipeline.mjs --audit-local [--json out.json] [--md out.md]
 *   node scripts/seo-keyword-research-pipeline.mjs --gsc path/to/gsc.csv [--json out.json] [--md out.md]
 *   node scripts/seo-keyword-research-pipeline.mjs --ga4 path/to/ga4.csv [--json out.json] [--md out.md]
 *   node scripts/seo-keyword-research-pipeline.mjs --dataforseo-json path/to/export.json [--json out.json]
 *   node scripts/seo-keyword-research-pipeline.mjs --live-dataforseo "your keyword query" [--location-code 2840] [--language-code en]
 *   node scripts/seo-keyword-research-pipeline.mjs --emit-brief <slug-or-topic> [--md out.md]
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const BLOG_DIR = path.join(ROOT, 'content', 'blog')

const TITLE_MAX = 65
const DESC_MIN = 110
const DESC_MAX = 160
const THIN_PROSE_WORDS = 900

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'your', 'into', 'over',
  'what', 'when', 'where', 'which', 'how', 'why', 'who', 'are', 'was', 'were',
  'will', 'can', 'has', 'have', 'had', 'not', 'but', 'our', 'out', 'all',
  'new', 'you', 'they', 'their', 'about', 'more', 'than', 'using', 'used',
  'build', 'building', 'guide', 'complete', 'practical', 'production', 'best',
  'part', 'step', 'ways', 'vs', 'versus', '2024', '2025', '2026', '2027',
])

const RESEARCH_HUB_INDEX = [
  { slug: 'agentic-evals', keywords: ['eval', 'evals', 'benchmark', 'verification', 'harness', 'grader'] },
  { slug: 'agentic-memory-architectures', keywords: ['memory', 'vault', 'compaction', 'episodic', 'semantic', 'headroom'] },
  { slug: 'multi-agent-orchestration-swarms', keywords: ['swarm', 'subagent', 'fsm', 'orchestration', 'multi-agent', 'supervisor'] },
  { slug: 'mcp-ecosystem-tool-calling', keywords: ['mcp', 'tool', 'json-rpc', 'protocol', 'server'] },
  { slug: 'mcp-enterprise-security-governance', keywords: ['security', 'zero-trust', 'oauth', 'sandbox', 'audit', 'governance'] },
  { slug: 'ai-factories-megawatt-datacenters', keywords: ['cooling', 'liquid', 'datacenter', 'factory', 'rack', 'power', 'hvdc', 'cdu', 'pue'] },
  { slug: 'lpu-domain-specific-inference-chips', keywords: ['lpu', 'groq', 'sram', 'latency', 'inference', 'chip'] },
  { slug: 'wafer-scale-engines-cerebras-cs3', keywords: ['cerebras', 'wafer', 'wse', 'cs-3', 'silicon'] },
  { slug: 'oci-superclusters-cloud-ai-infra', keywords: ['oci', 'cloud', 'hyperscaler', 'aws', 'gcp', 'azure', 'coreweave', 'trainium', 'tpu', 'maia'] },
  { slug: 'ai-inference-optimization-runtimes', keywords: ['vllm', 'sglang', 'runtime', 'kv-cache', 'quantization', 'inference'] },
  { slug: 'quality-adjusted-ai-economics', keywords: ['cost', 'cpvo', 'economics', 'tco', 'routing', 'pricing', 'roi'] },
  { slug: 'agent-skills-frameworks-l0-l5', keywords: ['skill', 'skills', 'workflow', 'acos', 'standard'] },
  { slug: 'context-engineering-long-context', keywords: ['context', 'compression', 'window', 'dilution', 'rot', 'token'] },
]

// Conservative expected CTR curve by average position for gap scoring.
function expectedCtrForPosition(pos) {
  if (pos <= 1.5) return 0.28
  if (pos <= 2.5) return 0.15
  if (pos <= 3.5) return 0.10
  if (pos <= 5.5) return 0.065
  if (pos <= 7.5) return 0.042
  if (pos <= 10.5) return 0.028
  if (pos <= 15.5) return 0.015
  return 0.008
}

function parseArgs(argv) {
  const args = {}
  for (let i = 0; i < argv.length; i++) {
    const tok = argv[i]
    if (!tok.startsWith('--')) continue
    const key = tok.slice(2)
    const next = argv[i + 1]
    if (!next || next.startsWith('--')) {
      args[key] = true
    } else {
      args[key] = next
      i++
    }
  }
  return args
}

function unquoteYaml(raw) {
  const s = raw.trim()
  if (s.length >= 2 && s.startsWith('"') && s.endsWith('"')) {
    return s
      .slice(1, -1)
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, '\r')
      .replace(/\\t/g, '\t')
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\')
  }
  if (s.length >= 2 && s.startsWith("'") && s.endsWith("'")) {
    return s.slice(1, -1).replace(/''/g, "'")
  }
  return s
}

function parseInlineArray(raw) {
  const inner = raw.trim().slice(1, -1).trim()
  if (!inner) return []
  const items = []
  let cur = ''
  let quote = null
  let escaped = false
  for (const ch of inner) {
    if (escaped) {
      cur += ch
      escaped = false
      continue
    }
    if (ch === '\\' && quote === '"') {
      cur += ch
      escaped = true
      continue
    }
    if ((ch === '"' || ch === "'") && !quote) {
      quote = ch
      cur += ch
      continue
    }
    if (ch === quote) {
      quote = null
      cur += ch
      continue
    }
    if (ch === ',' && !quote) {
      const val = unquoteYaml(cur)
      if (val !== '') items.push(val)
      cur = ''
      continue
    }
    cur += ch
  }
  const last = unquoteYaml(cur)
  if (last !== '') items.push(last)
  return items
}

export function parseFrontmatter(rawText) {
  const normalized = rawText.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  if (!normalized.startsWith('---\n')) {
    return { data: {}, content: normalized, hasFrontmatter: false }
  }
  const endIdx = normalized.indexOf('\n---\n', 4)
  if (endIdx === -1) {
    const endEof = normalized.endsWith('\n---') ? normalized.length - 4 : -1
    if (endEof === -1) {
      return { data: {}, content: normalized, hasFrontmatter: false }
    }
    return {
      data: parseYamlBlock(normalized.slice(4, endEof)),
      content: '',
      hasFrontmatter: true,
    }
  }
  const fmRaw = normalized.slice(4, endIdx)
  const content = normalized.slice(endIdx + 5)
  return {
    data: parseYamlBlock(fmRaw),
    content,
    hasFrontmatter: true,
  }
}

function parseYamlBlock(block) {
  const data = {}
  const lines = block.split('\n')
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim() || line.trim().startsWith('#') || /^\s/.test(line)) {
      i++
      continue
    }
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/)
    if (!match) {
      i++
      continue
    }
    const key = match[1]
    const rawVal = match[2].trim()

    if (rawVal === '>' || rawVal === '>-' || rawVal === '>+' || rawVal === '|' || rawVal === '|-' || rawVal === '|+') {
      const isFolded = rawVal.startsWith('>')
      const collected = []
      i++
      while (i < lines.length && (/^\s+/.test(lines[i]) || lines[i].trim() === '')) {
        collected.push(lines[i].trim())
        i++
      }
      while (collected.length && collected[collected.length - 1] === '') collected.pop()
      data[key] = isFolded
        ? collected.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()
        : collected.join('\n').trim()
      continue
    }

    if (rawVal === '') {
      const blockLines = []
      i++
      while (i < lines.length && (/^\s+/.test(lines[i]) || lines[i].trim() === '')) {
        blockLines.push(lines[i])
        i++
      }
      const nonEmpty = blockLines.filter((l) => l.trim() !== '')
      if (nonEmpty.length === 0) {
        data[key] = ''
      } else if (nonEmpty.every((l) => l.trim().startsWith('- '))) {
        data[key] = nonEmpty.map((l) => unquoteYaml(l.trim().slice(2)))
      } else {
        const nested = {}
        for (const nl of nonEmpty) {
          const nm = nl.trim().match(/^([A-Za-z0-9_-]+):\s*(.*)$/)
          if (nm) nested[nm[1]] = unquoteYaml(nm[2])
        }
        data[key] = Object.keys(nested).length ? nested : nonEmpty.map((l) => l.trim()).join(' ')
      }
      continue
    }

    if (rawVal === 'true') data[key] = true
    else if (rawVal === 'false') data[key] = false
    else if (rawVal === 'null' || rawVal === '~') data[key] = null
    else if (/^-?\d+(\.\d+)?$/.test(rawVal)) data[key] = Number(rawVal)
    else if (rawVal.startsWith('[') && rawVal.endsWith(']')) data[key] = parseInlineArray(rawVal)
    else data[key] = unquoteYaml(rawVal)
    i++
  }
  return data
}

function countProseWords(body) {
  const cleaned = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[#>*_~|[\]{}()=+`\\]+/g, ' ')
  return cleaned.split(/\s+/).filter((tok) => /[A-Za-z0-9]/.test(tok)).length
}

function extractH2Headings(body) {
  const noCode = body.replace(/```[\s\S]*?```/g, '')
  const headings = []
  for (const match of noCode.matchAll(/^##\s+(.+)$/gm)) {
    headings.push(match[1].replace(/[*_`[\]]/g, '').trim())
  }
  return headings
}

function tokenizeNormalized(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^-+|-+$/g, ''))
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w))
}

const BOILERPLATE_BIGRAMS = new Set([
  'frequently asked', 'asked questions', 'related articles', 'next steps',
  'should actually', 'key takeaways', 'final thoughts', 'quick start',
  'getting started', 'common mistakes', 'evidence boundary', 'failure modes',
  'mitigation checklist',
])

function extractBigrams(text) {
  const tokens = tokenizeNormalized(text)
  const out = new Set()
  for (let i = 0; i < tokens.length - 1; i++) {
    const bg = `${tokens[i]} ${tokens[i + 1]}`
    if (!BOILERPLATE_BIGRAMS.has(bg)) out.add(bg)
  }
  return out
}

function loadInventory() {
  if (!fs.existsSync(BLOG_DIR)) {
    throw new Error(`Blog directory not found: ${BLOG_DIR}`)
  }
  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith('.mdx')).sort()
  const posts = []
  let skippedDraft = 0
  let skippedNoindex = 0

  for (const file of files) {
    const slug = file.replace(/\.mdx$/, '')
    const raw = fs.readFileSync(path.join(BLOG_DIR, file), 'utf8')
    const { data, content } = parseFrontmatter(raw)
    if (data.draft === true) {
      skippedDraft++
      continue
    }
    if (data.noindex === true) {
      skippedNoindex++
      continue
    }
    const title = String(data.title || '').trim()
    const description = String(data.description || '').trim()
    const lane = String(data.lane || 'editorial')
    const tags = Array.isArray(data.tags) ? data.tags.map(String) : []
    const proseWords = countProseWords(content)
    const h2s = extractH2Headings(content)
    posts.push({
      slug,
      file,
      title,
      titleLen: title.length,
      description,
      descLen: description.length,
      lane,
      category: String(data.category || ''),
      tags,
      featured: data.featured === true,
      flagship: data.flagship === true,
      thumbnailHook: String(data.thumbnailHook || '').trim(),
      ogImage: String(data.ogImage || '').trim(),
      image: String(data.image || '').trim(),
      lastUpdated: String(data.lastUpdated || data.date || ''),
      proseWords,
      h2s,
    })
  }
  return { totalFiles: files.length, skippedDraft, skippedNoindex, posts }
}

function runLocalAudit() {
  const { totalFiles, skippedDraft, skippedNoindex, posts } = loadInventory()
  const titleOver65 = []
  const descOutOfRange = []
  const missingHook = []
  const missingOgImage = []
  const thinEditorial = []
  const bigramToSlugs = new Map()

  for (const post of posts) {
    if (post.titleLen > TITLE_MAX) {
      titleOver65.push({ slug: post.slug, len: post.titleLen, title: post.title })
    }
    if (post.descLen < DESC_MIN || post.descLen > DESC_MAX) {
      descOutOfRange.push({ slug: post.slug, len: post.descLen, description: post.description })
    }
    if (!post.thumbnailHook) {
      missingHook.push({ slug: post.slug, lane: post.lane, category: post.category })
    }
    if (!post.ogImage) {
      missingOgImage.push({ slug: post.slug, lane: post.lane })
    }
    if (post.lane === 'editorial' && post.proseWords < THIN_PROSE_WORDS) {
      thinEditorial.push({ slug: post.slug, words: post.proseWords, flagship: post.flagship, title: post.title })
    }

    const combinedBigrams = new Set()
    for (const bg of extractBigrams(post.title)) combinedBigrams.add(bg)
    for (const tag of post.tags) {
      for (const bg of extractBigrams(tag.replace(/-/g, ' '))) combinedBigrams.add(bg)
    }
    for (const h2 of post.h2s) {
      for (const bg of extractBigrams(h2)) combinedBigrams.add(bg)
    }
    for (const bg of combinedBigrams) {
      if (!bigramToSlugs.has(bg)) bigramToSlugs.set(bg, new Set())
      bigramToSlugs.get(bg).add(post.slug)
    }
  }

  const cannibalizationClusters = [...bigramToSlugs.entries()]
    .filter(([, slugSet]) => slugSet.size >= 2)
    .map(([bigram, slugSet]) => ({ bigram, count: slugSet.size, slugs: [...slugSet].sort() }))
    .sort((a, b) => b.count - a.count || a.bigram.localeCompare(b.bigram))

  thinEditorial.sort((a, b) => Number(b.flagship) - Number(a.flagship) || a.words - b.words)

  return {
    mode: 'audit-local',
    generatedAt: new Date().toISOString().slice(0, 10),
    summary: {
      totalFiles,
      indexedCount: posts.length,
      skippedDraft,
      skippedNoindex,
      titleCompliantLe65: posts.length - titleOver65.length,
      titleOver65: titleOver65.length,
      descCompliant110To160: posts.length - descOutOfRange.length,
      descOutOfRange: descOutOfRange.length,
      missingThumbnailHook: missingHook.length,
      missingOgImage: missingOgImage.length,
      thinEditorialUnder900: thinEditorial.length,
      cannibalizationClusterCount: cannibalizationClusters.length,
    },
    titleOver65,
    descOutOfRange,
    thinEditorial,
    missingThumbnailHookCount: missingHook.length,
    missingOgImageCount: missingOgImage.length,
    cannibalizationClustersTop30: cannibalizationClusters.slice(0, 30),
  }
}

function parseCsv(rawText) {
  const cleaned = rawText.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  const rows = []
  let row = []
  let cell = ''
  let inQuotes = false

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i]
    const next = cleaned[i + 1]
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"'
        i++
      } else if (ch === '"') {
        inQuotes = false
      } else {
        cell += ch
      }
      continue
    }
    if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(cell.trim())
      cell = ''
    } else if (ch === '\n') {
      row.push(cell.trim())
      if (row.some((v) => v !== '')) rows.push(row)
      row = []
      cell = ''
    } else {
      cell += ch
    }
  }
  row.push(cell.trim())
  if (row.some((v) => v !== '')) rows.push(row)
  return rows
}

function toNumber(raw) {
  const s = String(raw || '').replace(/[%,$\s,]/g, '').trim()
  const n = Number(s)
  return Number.isFinite(n) ? n : 0
}

function parsePercent(raw) {
  const s = String(raw || '').trim()
  if (!s) return 0
  if (s.endsWith('%')) return toNumber(s.slice(0, -1)) / 100
  const n = toNumber(s)
  return n > 1 ? n / 100 : n
}

function runGscImport(csvPath) {
  if (!fs.existsSync(csvPath)) {
    throw new Error(`GSC CSV file not found: ${csvPath}`)
  }
  const rows = parseCsv(fs.readFileSync(csvPath, 'utf8'))
  if (rows.length < 2) {
    throw new Error('GSC CSV requires a header row and at least one data row.')
  }
  const headers = rows[0].map((h) => h.toLowerCase())
  const keyIdx = headers.findIndex((h) => h.includes('quer') || h.includes('page'))
  const clicksIdx = headers.findIndex((h) => h.includes('click'))
  const impIdx = headers.findIndex((h) => h.includes('impression'))
  const ctrIdx = headers.findIndex((h) => h.includes('ctr'))
  const posIdx = headers.findIndex((h) => h.includes('position'))
  if (keyIdx === -1 || impIdx === -1 || posIdx === -1) {
    throw new Error(`GSC CSV headers missing required columns. Found: ${rows[0].join(', ')}`)
  }

  const opportunities = []
  let totalRows = 0
  for (const r of rows.slice(1)) {
    const key = r[keyIdx] || ''
    if (!key) continue
    totalRows++
    const clicks = clicksIdx >= 0 ? toNumber(r[clicksIdx]) : 0
    const impressions = toNumber(r[impIdx])
    const actualCtr = ctrIdx >= 0 ? parsePercent(r[ctrIdx]) : (impressions > 0 ? clicks / impressions : 0)
    const position = toNumber(r[posIdx])
    const expectedCtr = expectedCtrForPosition(position)
    const ctrGap = Math.max(0, expectedCtr - actualCtr)
    const inTargetBand = position >= 4 && position <= 15
    const missedClicks = Math.round(impressions * ctrGap)
    const opportunityScore = inTargetBand ? missedClicks : Math.round(missedClicks * 0.35)

    opportunities.push({
      key,
      clicks,
      impressions,
      actualCtrPct: Number((actualCtr * 100).toFixed(2)),
      expectedCtrPct: Number((expectedCtr * 100).toFixed(2)),
      ctrGapPct: Number((ctrGap * 100).toFixed(2)),
      position: Number(position.toFixed(2)),
      inTargetBand4To15: inTargetBand,
      estMissedClicks: missedClicks,
      opportunityScore,
    })
  }

  opportunities.sort((a, b) => b.opportunityScore - a.opportunityScore || b.impressions - a.impressions)
  return {
    mode: 'gsc',
    sourceFile: path.basename(csvPath),
    totalRows,
    band4To15Count: opportunities.filter((o) => o.inTargetBand4To15).length,
    topOpportunities: opportunities.slice(0, 30),
  }
}

function normalizeBlogSlug(pagePath) {
  const clean = String(pagePath || '').split('?')[0].split('#')[0].replace(/\/+$/, '')
  const match = clean.match(/(?:^|\/)blog\/([a-z0-9-]+)$/i)
  return match ? match[1].toLowerCase() : null
}

function runGa4Import(csvPath) {
  if (!fs.existsSync(csvPath)) {
    throw new Error(`GA4 CSV file not found: ${csvPath}`)
  }
  const rawLines = fs
    .readFileSync(csvPath, 'utf8')
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((line) => !line.trim().startsWith('#'))
    .join('\n')

  const rows = parseCsv(rawLines)
  if (rows.length < 2) {
    throw new Error('GA4 CSV requires a header row and at least one data row.')
  }
  const headers = rows[0].map((h) => h.toLowerCase())
  const pathIdx = headers.findIndex((h) => h.includes('page path') || h === 'path' || h.includes('page'))
  const viewsIdx = headers.findIndex((h) => h.includes('views'))
  const usersIdx = headers.findIndex((h) => h.includes('active users') || h.includes('users'))
  const engIdx = headers.findIndex((h) => h.includes('engagement time'))
  if (pathIdx === -1 || viewsIdx === -1) {
    throw new Error(`GA4 CSV headers missing required columns. Found: ${rows[0].join(', ')}`)
  }

  const { posts } = loadInventory()
  const bySlug = new Map(posts.map((p) => [p.slug, p]))
  const joined = []
  let unmatchedBlogPaths = 0

  for (const r of rows.slice(1)) {
    const pagePath = r[pathIdx] || ''
    const slug = normalizeBlogSlug(pagePath)
    if (!slug) continue
    const views = toNumber(r[viewsIdx])
    const activeUsers = usersIdx >= 0 ? toNumber(r[usersIdx]) : 0
    const avgEngagementSec = engIdx >= 0 ? toNumber(r[engIdx]) : 0
    const post = bySlug.get(slug)
    if (!post) unmatchedBlogPaths++
    joined.push({
      pagePath,
      slug,
      matchedLocal: Boolean(post),
      views,
      activeUsers,
      avgEngagementSec,
      titleLen: post ? post.titleLen : null,
      descLen: post ? post.descLen : null,
      proseWords: post ? post.proseWords : null,
      lane: post ? post.lane : null,
      flagship: post ? post.flagship : false,
    })
  }

  joined.sort((a, b) => b.views - a.views)
  return {
    mode: 'ga4',
    sourceFile: path.basename(csvPath),
    joinedBlogRows: joined.length,
    unmatchedBlogPaths,
    rows: joined.slice(0, 50),
  }
}

function validateDataForSeoEnvelope(payload, label) {
  if (!payload || typeof payload !== 'object') {
    throw new Error(`${label} returned a non-object response`)
  }
  if (payload.status_code !== 20000) {
    throw new Error(`${label} error ${payload.status_code ?? 'missing'}: ${payload.status_message || 'request failed'}`)
  }
  if (!Array.isArray(payload.tasks) || payload.tasks.length === 0) {
    throw new Error(`${label} returned no tasks in response`)
  }
  for (let i = 0; i < payload.tasks.length; i++) {
    const task = payload.tasks[i]
    if (!task || typeof task !== 'object') {
      throw new Error(`${label} task[${i}] is malformed`)
    }
    if (task.status_code !== 20000) {
      throw new Error(`${label} task[${i}] error ${task.status_code ?? 'missing'}: ${task.status_message || 'task failed'}`)
    }
    if (!Array.isArray(task.result)) {
      throw new Error(`${label} task[${i}] (${task.id || 'unknown'}) returned no result array`)
    }
  }
}

function runDataForSeoJson(jsonPath) {
  if (!fs.existsSync(jsonPath)) {
    throw new Error(`DataForSEO JSON file not found: ${jsonPath}`)
  }
  const payload = JSON.parse(fs.readFileSync(jsonPath, 'utf8'))
  const keywords = []
  const serpItems = []

  const pushKeyword = (item) => {
    const kw = item.keyword || item.key || ''
    if (!kw) return
    keywords.push({
      keyword: String(kw),
      searchVolume: toNumber(item.search_volume ?? item.searchVolume ?? item.keyword_info?.search_volume),
      cpc: toNumber(item.cpc ?? item.keyword_info?.cpc),
      competition: item.competition ?? item.keyword_info?.competition ?? null,
      keywordDifficulty: toNumber(item.keyword_difficulty ?? item.keywordDifficulty ?? item.keyword_properties?.keyword_difficulty),
    })
  }

  if (Array.isArray(payload)) {
    for (const item of payload) pushKeyword(item)
  } else if (Array.isArray(payload?.keywords)) {
    for (const item of payload.keywords) pushKeyword(item)
  } else if (payload && typeof payload === 'object' && ('tasks' in payload || 'status_code' in payload)) {
    validateDataForSeoEnvelope(payload, 'DataForSEO JSON')
    for (const task of payload.tasks) {
      const results = task.result
      for (const res of results) {
        if (res.keyword && res.search_volume !== undefined) pushKeyword(res)
        const items = Array.isArray(res.items) ? res.items : []
        for (const item of items) {
          if (item.keyword_data) {
            pushKeyword({ keyword: item.keyword_data.keyword, ...item.keyword_data.keyword_info, ...item.keyword_data.keyword_properties })
          } else if (item.type === 'organic') {
            serpItems.push({
              rank: item.rank_group ?? item.rank_absolute ?? null,
              domain: item.domain || '',
              title: item.title || '',
              url: item.url || '',
            })
          } else if (item.keyword) {
            pushKeyword(item)
          }
        }
      }
    }
  }

  keywords.sort((a, b) => b.searchVolume - a.searchVolume)
  return {
    mode: 'dataforseo-json',
    sourceFile: path.basename(jsonPath),
    keywordCount: keywords.length,
    serpItemCount: serpItems.length,
    topKeywords: keywords.slice(0, 30),
    topSerpItems: serpItems.slice(0, 20),
  }
}

async function runLiveDataForSeo(query, args) {
  const login = process.env.DATAFORSEO_LOGIN
  const password = process.env.DATAFORSEO_PASSWORD
  if (!login || !password) {
    console.error('DataForSEO live lookup failed closed: missing required environment variables.')
    console.error('Set both DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD in your environment before running --live-dataforseo.')
    console.error('Example (PowerShell):')
    console.error('  $env:DATAFORSEO_LOGIN = "your-login"')
    console.error('  $env:DATAFORSEO_PASSWORD = "your-password"')
    console.error('  node scripts/seo-keyword-research-pipeline.mjs --live-dataforseo "mcp server architecture"')
    console.error('No credentials were read from disk, stored, or logged.')
    process.exit(1)
  }

  const locationCode = args['location-code'] ? Number(args['location-code']) : 2840
  const languageCode = args['language-code'] ? String(args['language-code']) : 'en'
  const authHeader = `Basic ${Buffer.from(`${login}:${password}`).toString('base64')}`

  const response = await fetch('https://api.dataforseo.com/v3/serp/google/organic/live/advanced', {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify([
      {
        keyword: query,
        location_code: locationCode,
        language_code: languageCode,
        depth: 20,
      },
    ]),
  })

  if (!response.ok) {
    throw new Error(`DataForSEO API returned HTTP ${response.status}`)
  }
  const data = await response.json()
  validateDataForSeoEnvelope(data, 'DataForSEO API')
  const task = data.tasks[0]
  const items = task.result[0]?.items || []
  const organic = items
    .filter((i) => i.type === 'organic')
    .slice(0, 15)
    .map((i) => ({
      rank: i.rank_group ?? i.rank_absolute ?? null,
      domain: i.domain || '',
      title: i.title || '',
      url: i.url || '',
    }))
  const peopleAlsoAsk = items
    .filter((i) => i.type === 'people_also_ask')
    .flatMap((i) => (Array.isArray(i.items) ? i.items.map((q) => q.title).filter(Boolean) : []))

  return {
    mode: 'live-dataforseo',
    query,
    locationCode,
    languageCode,
    costUsd: task?.cost ?? null,
    organicCount: organic.length,
    organic,
    peopleAlsoAsk: peopleAlsoAsk.slice(0, 12),
  }
}

function suggestResearchHubs(topic) {
  const lower = String(topic || '').toLowerCase()
  const scored = RESEARCH_HUB_INDEX.map((hub) => {
    const score = hub.keywords.reduce((acc, kw) => acc + (lower.includes(kw) ? 1 : 0), 0)
    return { slug: hub.slug, score }
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
  return (scored.length ? scored : RESEARCH_HUB_INDEX.slice(0, 3)).slice(0, 4).map((x) => `/research/${x.slug}`)
}

function emitBrief(target) {
  const filePath = path.join(BLOG_DIR, `${target}.mdx`)
  let existing = null
  if (fs.existsSync(filePath)) {
    const raw = fs.readFileSync(filePath, 'utf8')
    const { data, content } = parseFrontmatter(raw)
    existing = {
      slug: target,
      title: String(data.title || ''),
      description: String(data.description || ''),
      proseWords: countProseWords(content),
      lane: String(data.lane || 'editorial'),
    }
  }
  const topicText = existing ? `${existing.slug} ${existing.title}` : target
  const hubs = suggestResearchHubs(topicText)

  const lines = [
    `# Editorial brief: ${existing ? existing.title : target}`,
    '',
    `- Target slug or topic: \`${target}\``,
    existing ? `- Existing prose words: ${existing.proseWords} (title ${existing.title.length} chars, description ${existing.description.length} chars)` : '- Status: new topic brief',
    `- Lane: \`${existing ? existing.lane : 'editorial'}\``,
    '- Date target: 2027-01-02',
    '',
    '## Google 2027 information-gain requirements',
    '',
    '- State a falsifiable technical thesis in the opening two paragraphs.',
    '- Include one original architecture table, decision matrix, or failure-mode checklist.',
    '- Add an explicit evidence boundary separating verified specs from illustrative ratios.',
    '- Name primary operator observations and trade-offs that generic summaries omit.',
    '- Provide extractable answer blocks beneath H2 question headings for AI Overview citations.',
    '',
    '## Metadata targets',
    '',
    '- Title length: 42 to 65 characters, keyword first, sentence case.',
    '- Description length: 118 to 156 characters, concrete takeaway plus scope.',
    '- Thumbnail hook: 4 to 7 words, sentence case, zero contrast formulas.',
    '- Body rules: no duplicate H1, no duplicate body TL;DR when frontmatter `tldr` exists, LF line endings only.',
    '',
    '## Suggested research-hub and flagship links',
    '',
    ...hubs.map((h) => `- [${h}](${h})`),
    '- [Cost per verified outcome routing](/blog/cost-per-verified-outcome-multi-model-routing-2027)',
    '- [Maker != Checker verification](/blog/maker-checker-cross-vendor-agent-verification-2027)',
    '- [Eval-driven agent harnesses](/blog/eval-driven-agent-harnesses-2027)',
    '- [Context engineering memory budgets](/blog/context-engineering-memory-budgets-2027)',
    '',
    '## Pre-publish verification checklist',
    '',
    '- Zero contrast formulas or banned AI-slop terms.',
    '- Zero fabricated live benchmarks, unverified 2027 prices, or customer logos.',
    '- Zero four-word consecutive uppercase runs.',
    '- Hero asset registered in `data/blog-hero-manifest.json` and provenance sidecar generated via `scripts/blog-visual-pipeline.mjs`.',
    '- Passes `node scripts/seo-keyword-research-pipeline.mjs --audit-local` and `node scripts/audit-blog-hygiene.mjs`.',
    '',
  ]
  return { mode: 'emit-brief', target, hubs, markdown: lines.join('\n') }
}

function formatAuditMarkdown(report) {
  const s = report.summary
  const lines = [
    '# Local SEO & content audit',
    '',
    `Generated: ${report.generatedAt}`,
    '',
    '| Metric | Count |',
    '| --- | ---: |',
    `| Total MDX files | ${s.totalFiles} |`,
    `| Indexed posts | ${s.indexedCount} |`,
    `| Drafts skipped | ${s.skippedDraft} |`,
    `| Noindex skipped | ${s.skippedNoindex} |`,
    `| Title <= 65 chars | ${s.titleCompliantLe65} |`,
    `| Title > 65 chars | ${s.titleOver65} |`,
    `| Description 110-160 chars | ${s.descCompliant110To160} |`,
    `| Description outside 110-160 chars | ${s.descOutOfRange} |`,
    `| Missing thumbnailHook | ${s.missingThumbnailHook} |`,
    `| Missing ogImage | ${s.missingOgImage} |`,
    `| Thin editorial (<900 prose words) | ${s.thinEditorialUnder900} |`,
    `| Cannibalization clusters (>=2 posts) | ${s.cannibalizationClusterCount} |`,
    '',
    '## Top cannibalization clusters',
    '',
    '| Shared bigram | Post count | Sample slugs |',
    '| --- | ---: | --- |',
    ...report.cannibalizationClustersTop30.slice(0, 15).map((c) => `| ${c.bigram} | ${c.count} | ${c.slugs.slice(0, 4).join(', ')} |`),
    '',
  ]
  return lines.join('\n')
}

function writeIfRequested(targetPath, content) {
  if (!targetPath) return
  const resolved = path.resolve(ROOT, targetPath)
  fs.mkdirSync(path.dirname(resolved), { recursive: true })
  fs.writeFileSync(resolved, content.replace(/\r\n/g, '\n'), 'utf8')
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  let result = null

  if (args['live-dataforseo']) {
    if (typeof args['live-dataforseo'] !== 'string') {
      console.error('Provide a search query string after --live-dataforseo.')
      process.exit(1)
    }
    result = await runLiveDataForSeo(args['live-dataforseo'], args)
  } else if (args.gsc) {
    result = runGscImport(path.resolve(ROOT, String(args.gsc)))
  } else if (args.ga4) {
    result = runGa4Import(path.resolve(ROOT, String(args.ga4)))
  } else if (args['dataforseo-json']) {
    result = runDataForSeoJson(path.resolve(ROOT, String(args['dataforseo-json'])))
  } else if (args['emit-brief']) {
    result = emitBrief(String(args['emit-brief']))
  } else {
    result = runLocalAudit()
  }

  if (args.json) {
    writeIfRequested(String(args.json), JSON.stringify(result, null, 2) + '\n')
  }
  if (args.md) {
    const mdText = result.mode === 'emit-brief'
      ? result.markdown
      : result.mode === 'audit-local'
        ? formatAuditMarkdown(result)
        : '```json\n' + JSON.stringify(result, null, 2) + '\n```\n'
    writeIfRequested(String(args.md), mdText)
  }

  if (result.mode === 'emit-brief') {
    console.log(result.markdown)
    return
  }

  if (result.mode === 'audit-local') {
    console.log('=== SEO KEYWORD & CONTENT AUDIT (LOCAL) ===')
    console.log(JSON.stringify(result.summary, null, 2))
    if (result.thinEditorial.length) {
      console.log('\nThin editorial posts (<900 prose words, first 15):')
      for (const item of result.thinEditorial.slice(0, 15)) {
        console.log(`  ${item.flagship ? '[FLAGSHIP] ' : ''}${item.slug}: ${item.words} words`)
      }
    }
    if (result.cannibalizationClustersTop30.length) {
      console.log('\nTop keyword cannibalization clusters (shared bigrams):')
      for (const c of result.cannibalizationClustersTop30.slice(0, 10)) {
        console.log(`  "${c.bigram}" (${c.count} posts): ${c.slugs.slice(0, 4).join(', ')}`)
      }
    }
    return
  }

  console.log(JSON.stringify(result, null, 2))
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))
if (isCli) {
  main().catch((err) => {
    console.error(`ERROR: ${err.message}`)
    process.exit(1)
  })
}
