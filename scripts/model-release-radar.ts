#!/usr/bin/env node
/**
 * Model Release Radar — zero-cost public catalog scanner.
 *
 * Checks public model catalogs (models.dev, OpenRouter public models API,
 * Anthropic release notes markdown, and Hugging Face public org feeds) against
 * data/tracked-models.json. Never uses paid APIs, never auto-merges, never
 * commits code, and never posts to external social channels (X, LinkedIn, or
 * email); opens deduplicated GitHub issues in this repository only.
 *
 * Usage:
 *   node --experimental-strip-types scripts/model-release-radar.ts --dry-run --json
 *   node --experimental-strip-types scripts/model-release-radar.ts --offline --fixture path.json --json
 *   node --experimental-strip-types scripts/model-release-radar.ts --max-issues 3
 */

import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')
const DEFAULT_TRACKED_PATH = join(ROOT, 'data', 'tracked-models.json')
const RADAR_LABEL = 'model-playbook-needed'
const FETCH_TIMEOUT_MS = 15_000
export const MAX_ISSUE_PAGES = 50
const CANONICAL_ID_RE = /^[a-z0-9][a-z0-9-]{0,80}$/

export interface ExistingIssueRef {
  number: number
  title: string
  body: string
  state: string
  pull_request?: unknown
}

export interface TrackedModel {
  canonicalId: string
  name: string
  provider: string
  status: 'published' | 'tracked'
  guideSlug?: string
  aliases?: string[]
}

export interface TrackedModelsConfig {
  schema: string
  updatedAt: string
  watchProviders: string[]
  providerOwnedFamilyPrefixes: Record<string, string[]>
  openrouterPrefixes: string[]
  huggingfaceOrgs: string[]
  ignorePatterns: string[]
  flagshipAllowPatterns: string[]
  tracked: TrackedModel[]
}

export interface RadarCandidate {
  key: string
  canonicalId: string
  displayName: string
  provider: string
  modelIds: string[]
  sources: string[]
  sourceUrls: string[]
  releasedAt: string | null
  contextWindow: number | null
  maxOutputTokens: number | null
  inputPricePer1m: number | null
  outputPricePer1m: number | null
  cachedInputPricePer1m: number | null
  modalities: string[]
  openWeights: boolean | null
}

export interface RadarFixtures {
  modelsDev?: Record<string, { models?: Record<string, Record<string, unknown>> }>
  openRouter?: { data?: Array<Record<string, unknown>> }
  anthropicReleaseNotes?: string
  huggingFace?: Record<string, Array<Record<string, unknown>>>
  existingIssues?: ExistingIssueRef[]
}

export interface RadarFeedStatus {
  feed: string
  ok: boolean
  count: number
  error?: string
}

export interface RadarResult {
  checkedAt: string
  dryRun: boolean
  sinceDays: number
  maxIssues: number
  feeds: RadarFeedStatus[]
  newReleases: RadarCandidate[]
  skippedDuplicateIssues: string[]
  openedIssues: Array<{ number: number; url: string; title: string; key: string }>
}

function stripProviderPrefix(rawId: string): string {
  let id = rawId.trim()
  const slash = id.indexOf('/')
  if (slash !== -1) id = id.slice(slash + 1)
  id = id.replace(/^zai-/i, '')
  return id
}

export function normalizeModelKey(rawId: string): string {
  const bare = stripProviderPrefix(rawId)
    .toLowerCase()
    .replace(/@default$/i, '')
    .replace(/-20\d{6}$/i, '')
    .replace(/[._\s]+/g, '-')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '')
  return bare
}

export function shouldIgnoreModel(rawId: string, config: TrackedModelsConfig): boolean {
  const lower = rawId.trim().toLowerCase()
  const bare = stripProviderPrefix(rawId).toLowerCase()
  const bareClean = bare.replace(/@[^/\s]+$/i, '').replace(/-20\d{6}$/i, '')
  return config.ignorePatterns.some((pattern) => {
    const re = new RegExp(pattern, 'i')
    return re.test(lower) || re.test(bare) || re.test(bareClean)
  })
}

export function isFlagshipCandidate(rawId: string, config: TrackedModelsConfig): boolean {
  const bare = stripProviderPrefix(rawId).toLowerCase().replace(/-20\d{6}$/i, '')
  return config.flagshipAllowPatterns.some((pattern) => new RegExp(pattern, 'i').test(bare))
}

function isOwnedByProvider(rawId: string, provider: string, config: TrackedModelsConfig): boolean {
  const prefixes = config.providerOwnedFamilyPrefixes[provider]
  if (!prefixes || prefixes.length === 0) return true
  const bare = stripProviderPrefix(rawId).toLowerCase()
  return prefixes.some((prefix) => bare.startsWith(prefix.toLowerCase()))
}

function toFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    if (Number.isFinite(parsed) && parsed >= 0) return parsed
  }
  return null
}

function perTokenToPerMillion(value: unknown): number | null {
  const n = toFiniteNumber(value)
  if (n === null) return null
  return Number((n * 1_000_000).toFixed(4))
}

function isWithinSinceDays(dateValue: string | null, nowMs: number, sinceDays: number): boolean {
  if (!dateValue) return false
  const parsed = Date.parse(dateValue)
  if (!Number.isFinite(parsed)) return false
  const ageDays = (nowMs - parsed) / 86_400_000
  return ageDays <= sinceDays && ageDays >= -2
}

export function parseModelsDev(
  catalog: Record<string, { models?: Record<string, Record<string, unknown>> }>,
  config: TrackedModelsConfig,
  nowMs: number,
  sinceDays: number,
): RadarCandidate[] {
  const results: RadarCandidate[] = []
  for (const provider of config.watchProviders) {
    const block = catalog?.[provider]
    if (!block?.models || typeof block.models !== 'object') continue
    for (const [modelId, raw] of Object.entries(block.models)) {
      if (!raw || typeof raw !== 'object') continue
      if (!isOwnedByProvider(modelId, provider, config)) continue
      if (shouldIgnoreModel(modelId, config)) continue
      if (!isFlagshipCandidate(modelId, config)) continue

      const releaseDate = typeof raw.release_date === 'string' ? raw.release_date : null
      if (!isWithinSinceDays(releaseDate, nowMs, sinceDays)) continue

      const limit = (raw.limit && typeof raw.limit === 'object' ? raw.limit : {}) as Record<string, unknown>
      const cost = (raw.cost && typeof raw.cost === 'object' ? raw.cost : {}) as Record<string, unknown>
      const modObj = (raw.modalities && typeof raw.modalities === 'object' ? raw.modalities : {}) as Record<string, unknown>
      const inputMods = Array.isArray(modObj.input)
        ? modObj.input.filter((m): m is string => typeof m === 'string')
        : []

      const key = normalizeModelKey(modelId)
      if (!key || !isValidCanonicalId(key)) continue
      results.push({
        key,
        canonicalId: key,
        displayName: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : modelId,
        provider,
        modelIds: [modelId],
        sources: ['models.dev'],
        sourceUrls: ['https://models.dev/api.json'],
        releasedAt: releaseDate,
        contextWindow: toFiniteNumber(limit.context),
        maxOutputTokens: toFiniteNumber(limit.output),
        inputPricePer1m: toFiniteNumber(cost.input),
        outputPricePer1m: toFiniteNumber(cost.output),
        cachedInputPricePer1m: toFiniteNumber(cost.cache_read),
        modalities: inputMods,
        openWeights: typeof raw.open_weights === 'boolean' ? raw.open_weights : null,
      })
    }
  }
  return results
}

export function parseOpenRouter(
  payload: { data?: Array<Record<string, unknown>> },
  config: TrackedModelsConfig,
  nowMs: number,
  sinceDays: number,
): RadarCandidate[] {
  const results: RadarCandidate[] = []
  const items = Array.isArray(payload?.data) ? payload.data : []
  for (const raw of items) {
    const modelId = typeof raw.id === 'string' ? raw.id : ''
    if (!modelId) continue
    if (!config.openrouterPrefixes.some((prefix) => modelId.startsWith(prefix))) continue
    if (shouldIgnoreModel(modelId, config)) continue
    if (!isFlagshipCandidate(modelId, config)) continue

    const createdSec = toFiniteNumber(raw.created)
    const releasedAt = createdSec !== null ? new Date(createdSec * 1000).toISOString().slice(0, 10) : null
    if (!isWithinSinceDays(releasedAt, nowMs, sinceDays)) continue

    const pricing = (raw.pricing && typeof raw.pricing === 'object' ? raw.pricing : {}) as Record<string, unknown>
    const topProvider = (raw.top_provider && typeof raw.top_provider === 'object' ? raw.top_provider : {}) as Record<string, unknown>
    const arch = (raw.architecture && typeof raw.architecture === 'object' ? raw.architecture : {}) as Record<string, unknown>
    const inputMods = Array.isArray(arch.input_modalities)
      ? arch.input_modalities.filter((m): m is string => typeof m === 'string')
      : []
    const prefix = modelId.split('/')[0] || 'openrouter'
    const provider = prefix === 'x-ai' ? 'xai' : prefix === 'z-ai' ? 'zai' : prefix === 'qwen' ? 'alibaba' : prefix === 'mistralai' ? 'mistral' : prefix
    const key = normalizeModelKey(modelId)
    if (!key || !isValidCanonicalId(key)) continue

    results.push({
      key,
      canonicalId: key,
      displayName: typeof raw.name === 'string' && raw.name.trim()
        ? raw.name.replace(/^[^:]+:\s*/, '').trim()
        : modelId,
      provider,
      modelIds: [modelId],
      sources: ['openrouter'],
      sourceUrls: [`https://openrouter.ai/${modelId}`],
      releasedAt,
      contextWindow: toFiniteNumber(raw.context_length),
      maxOutputTokens: toFiniteNumber(topProvider.max_completion_tokens),
      inputPricePer1m: perTokenToPerMillion(pricing.prompt),
      outputPricePer1m: perTokenToPerMillion(pricing.completion),
      cachedInputPricePer1m: perTokenToPerMillion(pricing.input_cache_read),
      modalities: inputMods,
      openWeights: null,
    })
  }
  return results
}

const MONTHS: Record<string, string> = {
  january: '01',
  february: '02',
  march: '03',
  april: '04',
  may: '05',
  june: '06',
  july: '07',
  august: '08',
  september: '09',
  october: '10',
  november: '11',
  december: '12',
}

function parseHeadingDate(heading: string): string | null {
  const iso = heading.match(/\b(20\d{2}-\d{2}-\d{2})\b/)
  if (iso) return iso[1]
  const named = heading.match(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),\s+(20\d{2})\b/i)
  if (!named) return null
  const mm = MONTHS[named[1].toLowerCase()]
  const dd = named[2].padStart(2, '0')
  return mm ? `${named[3]}-${mm}-${dd}` : null
}

const ANTHROPIC_LAUNCH_PATTERNS: RegExp[] = [
  /(?<!\b(?:previously|earlier|originally|formerly)\s+)\b(?:launched|released|introducing|announcing)\s+(?:the\s+|new\s+|our\s+|model\s+)*(?:(?:\*\*|__)?\[?claude\s+(?:opus|sonnet|fable|haiku)\s+\d[\w.\s-]{0,24}\]?(?:\([^)\r\n]*\))?(?:\*\*|__)?\s*\(\s*)?`?(\bclaude-(?:opus|sonnet|fable|haiku)-\d[\w.-]*\b)`?/gi,
  /^\s*(?:[-*]\s+)?(?:(?:as of today|starting today|today),?\s+)?(?:(?:\*\*|__)?\[?claude\s+(?:opus|sonnet|fable|haiku)\s+\d[\w.\s-]{0,24}\]?(?:\([^)\r\n]*\))?(?:\*\*|__)?\s*\(\s*)?`?(\bclaude-(?:opus|sonnet|fable|haiku)-\d[\w.-]*\b)`?\s*\)?\s+is\s+now\s+(?:generally\s+)?available\b(?![\s,]*(?:in|on|via|through|for)\b)/i,
]

function extractAnthropicLaunchedModelIds(line: string): string[] {
  const ids: string[] = []
  for (const pattern of ANTHROPIC_LAUNCH_PATTERNS) {
    if (pattern.global) {
      pattern.lastIndex = 0
      for (const match of line.matchAll(pattern)) {
        if (match[1]) ids.push(match[1])
      }
    } else {
      const match = line.match(pattern)
      if (match?.[1]) ids.push(match[1])
    }
  }
  return ids
}

export function parseAnthropicReleaseNotes(
  markdown: string,
  config: TrackedModelsConfig,
  nowMs: number = Date.now(),
  sinceDays: number = 30,
): RadarCandidate[] {
  const seen = new Set<string>()
  const results: RadarCandidate[] = []
  let currentDate: string | null = null
  let currentDateLevel = 0

  for (const line of markdown.split(/\r?\n/)) {
    const headingMatch = line.match(/^(#{1,6})\s+(.*)$/)
    if (headingMatch) {
      const level = headingMatch[1].length
      const parsedDate = parseHeadingDate(headingMatch[2])
      if (parsedDate) {
        currentDate = parsedDate
        currentDateLevel = level
      } else if (level <= currentDateLevel) {
        currentDate = null
        currentDateLevel = 0
      }
      continue
    }
    if (!currentDate || !isWithinSinceDays(currentDate, nowMs, sinceDays)) continue

    const matches = extractAnthropicLaunchedModelIds(line)
    for (const modelId of matches) {
      if (shouldIgnoreModel(modelId, config)) continue
      if (!isFlagshipCandidate(modelId, config)) continue
      const key = normalizeModelKey(modelId)
      if (!key || !isValidCanonicalId(key) || seen.has(key)) continue
      seen.add(key)
      const display = modelId
        .replace(/-20\d{6}$/, '')
        .split('-')
        .map((part) => (part === 'claude' || /^[a-z]+$/.test(part) ? part[0].toUpperCase() + part.slice(1) : part))
        .join(' ')
        .replace(/(\d) (\d)/g, '$1.$2')
      results.push({
        key,
        canonicalId: key,
        displayName: display,
        provider: 'anthropic',
        modelIds: [modelId],
        sources: ['anthropic-release-notes'],
        sourceUrls: ['https://platform.claude.com/docs/en/release-notes/overview.md'],
        releasedAt: currentDate,
        contextWindow: null,
        maxOutputTokens: null,
        inputPricePer1m: null,
        outputPricePer1m: null,
        cachedInputPricePer1m: null,
        modalities: [],
        openWeights: false,
      })
    }
  }
  return results
}

export function parseHuggingFaceOrg(
  org: string,
  models: Array<Record<string, unknown>>,
  config: TrackedModelsConfig,
  nowMs: number,
  sinceDays: number,
): RadarCandidate[] {
  const results: RadarCandidate[] = []
  for (const raw of models) {
    const modelId = typeof raw.id === 'string' ? raw.id : ''
    if (!modelId) continue
    if (shouldIgnoreModel(modelId, config)) continue
    if (!isFlagshipCandidate(modelId, config)) continue

    const createdAt = typeof raw.createdAt === 'string' ? raw.createdAt.slice(0, 10) : null
    if (!isWithinSinceDays(createdAt, nowMs, sinceDays)) continue

    const key = normalizeModelKey(modelId)
    if (!key || !isValidCanonicalId(key)) continue
    const provider = org === 'zai-org' ? 'zai' : org === 'Qwen' ? 'alibaba' : org === 'deepseek-ai' ? 'deepseek' : org
    const bare = stripProviderPrefix(modelId)
    const pipeline = typeof raw.pipeline_tag === 'string' ? raw.pipeline_tag : ''
    const modalities = pipeline.includes('image-text') ? ['text', 'image'] : pipeline.includes('text-generation') ? ['text'] : []

    results.push({
      key,
      canonicalId: key,
      displayName: bare,
      provider,
      modelIds: [modelId],
      sources: [`huggingface:${org}`],
      sourceUrls: [`https://huggingface.co/${modelId}`],
      releasedAt: createdAt,
      contextWindow: null,
      maxOutputTokens: null,
      inputPricePer1m: null,
      outputPricePer1m: null,
      cachedInputPricePer1m: null,
      modalities,
      openWeights: true,
    })
  }
  return results
}

export function mergeCandidates(candidates: RadarCandidate[]): RadarCandidate[] {
  const byKey = new Map<string, RadarCandidate>()
  for (const candidate of candidates) {
    const existing = byKey.get(candidate.key)
    if (!existing) {
      byKey.set(candidate.key, {
        ...candidate,
        modelIds: [...new Set(candidate.modelIds)],
        sources: [...new Set(candidate.sources)],
        sourceUrls: [...new Set(candidate.sourceUrls)],
        modalities: [...new Set(candidate.modalities)],
      })
      continue
    }
    existing.modelIds = [...new Set([...existing.modelIds, ...candidate.modelIds])]
    existing.sources = [...new Set([...existing.sources, ...candidate.sources])]
    existing.sourceUrls = [...new Set([...existing.sourceUrls, ...candidate.sourceUrls])]
    existing.modalities = [...new Set([...existing.modalities, ...candidate.modalities])]
    if (!existing.releasedAt && candidate.releasedAt) existing.releasedAt = candidate.releasedAt
    if (existing.contextWindow === null && candidate.contextWindow !== null) existing.contextWindow = candidate.contextWindow
    if (existing.maxOutputTokens === null && candidate.maxOutputTokens !== null) existing.maxOutputTokens = candidate.maxOutputTokens
    if (existing.inputPricePer1m === null && candidate.inputPricePer1m !== null) existing.inputPricePer1m = candidate.inputPricePer1m
    if (existing.outputPricePer1m === null && candidate.outputPricePer1m !== null) existing.outputPricePer1m = candidate.outputPricePer1m
    if (existing.cachedInputPricePer1m === null && candidate.cachedInputPricePer1m !== null) existing.cachedInputPricePer1m = candidate.cachedInputPricePer1m
    if (existing.openWeights === null && candidate.openWeights !== null) existing.openWeights = candidate.openWeights
    if (candidate.sources.includes('models.dev')) existing.displayName = candidate.displayName
  }
  return [...byKey.values()].sort((a, b) => {
    const dateCmp = (b.releasedAt ?? '').localeCompare(a.releasedAt ?? '')
    return dateCmp !== 0 ? dateCmp : a.key.localeCompare(b.key)
  })
}

export function buildTrackedKeySet(config: TrackedModelsConfig): Set<string> {
  const keys = new Set<string>()
  for (const model of config.tracked) {
    keys.add(normalizeModelKey(model.canonicalId))
    for (const alias of model.aliases ?? []) {
      keys.add(normalizeModelKey(alias))
    }
  }
  return keys
}

export function detectNewReleases(
  candidates: RadarCandidate[],
  config: TrackedModelsConfig,
): RadarCandidate[] {
  const trackedKeys = buildTrackedKeySet(config)
  return mergeCandidates(candidates).filter((candidate) => {
    if (trackedKeys.has(candidate.key)) return false
    return !candidate.modelIds.some((id) => trackedKeys.has(normalizeModelKey(id)))
  })
}

export function hasExistingIssue(candidate: RadarCandidate, issues: ExistingIssueRef[]): boolean {
  const marker = `<!-- radar-model-key: ${candidate.key} -->`
  return issues.some((issue) => {
    const body = issue.body ?? ''
    const title = issue.title ?? ''
    if (body.includes(marker)) return true
    if (title.toLowerCase().includes(`(${candidate.canonicalId.toLowerCase()})`)) return true
    return false
  })
}

export function isValidCanonicalId(id: string): boolean {
  return CANONICAL_ID_RE.test(id)
}

export function isValidHttpsUrl(rawUrl: string): boolean {
  if (/[\s\u0000-\u001f\u007f<>[\]()\\`"']/.test(rawUrl)) return false
  try {
    const parsed = new URL(rawUrl)
    return parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export function sanitizeInlineText(value: string, maxLen = 120): string {
  return value
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/<!--|-->/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen)
}

export function escapeMarkdownCell(value: string): string {
  return sanitizeInlineText(value, 200)
    .replace(/\\/g, '\\\\')
    .replace(/\|/g, '\\|')
    .replace(/`/g, '\\`')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\[/g, '\\[')
    .replace(/\]/g, '\\]')
}

function formatPrice(value: number | null): string {
  return value === null ? 'Not listed' : `$${value}`
}

function formatTokens(value: number | null): string {
  return value === null ? 'Not listed' : value.toLocaleString('en-US')
}

export function renderIssueTitle(candidate: RadarCandidate): string {
  const safeName = sanitizeInlineText(candidate.displayName, 80)
  const rawId = isValidCanonicalId(candidate.canonicalId) ? candidate.canonicalId : normalizeModelKey(candidate.canonicalId)
  const safeId = rawId.slice(0, 80).replace(/-+$/, '')
  return `[Model Radar] New flagship playbook needed: ${safeName} (${safeId})`.slice(0, 160)
}

export function renderIssueBody(candidate: RadarCandidate, checkedAt: string): string {
  const safeKey = isValidCanonicalId(candidate.key) ? candidate.key : normalizeModelKey(candidate.key)
  const safeId = isValidCanonicalId(candidate.canonicalId) ? candidate.canonicalId : safeKey
  const sourceUrls = candidate.sourceUrls
    .filter(isValidHttpsUrl)
    .map((url) => new URL(url).toString())
    .filter(isValidHttpsUrl)
  const sourceList = sourceUrls.length > 0
    ? sourceUrls.map((url) => `- <${url}>`).join('\n')
    : '- None verified (inspect upstream feed manually)'
  const modelIds = candidate.modelIds.map((id) => `\`${escapeMarkdownCell(id)}\``).join(', ')
  const modalities = candidate.modalities.length > 0
    ? candidate.modalities.map((m) => escapeMarkdownCell(m)).join(', ')
    : 'Not listed'
  const weights = candidate.openWeights === null ? 'Not listed' : candidate.openWeights ? 'Open weights' : 'Hosted API'
  const feeds = candidate.sources.map((s) => escapeMarkdownCell(s)).join(', ')

  return `<!-- radar-model-key: ${safeKey} -->
Automated detection by \`scripts/model-release-radar.ts\` on ${sanitizeInlineText(checkedAt.slice(0, 10), 10)}. No PR was merged, no paid API was called, and nothing was posted to external social channels (X, LinkedIn, or email).

## Detected model specs

| Field | Value |
| --- | --- |
| Canonical key | \`${safeId}\` |
| Display name | ${escapeMarkdownCell(candidate.displayName)} |
| Provider | \`${escapeMarkdownCell(candidate.provider)}\` |
| Model IDs seen | ${modelIds} |
| Release / feed date | ${escapeMarkdownCell(candidate.releasedAt ?? 'Not specified')} |
| Context window | ${formatTokens(candidate.contextWindow)} |
| Max output tokens | ${formatTokens(candidate.maxOutputTokens)} |
| Input / output / cached (per MTok) | ${formatPrice(candidate.inputPricePer1m)} / ${formatPrice(candidate.outputPricePer1m)} / ${formatPrice(candidate.cachedInputPricePer1m)} |
| Modalities | ${modalities} |
| Weights | ${weights} |
| Feeds | ${feeds} |

## Sources to verify before authoring

${sourceList}

## 4-pack playbook checklist

- [ ] Verify every spec, parameter, rate limit, and failure mode against official primary vendor docs (zero invented benchmarks or unverified token figures).
- [ ] Add canonical MDX guide under \`content/guides/${safeId}-prompting-guide.mdx\` with Article + FAQPage + GuideDecision JSON-LD, TL;DR Config & Traps Table, Harness Matrix (Direct API, Claude Code, OpenCode/OmO/Ruflo, Antigravity, Codex), copyable Starlight Kernel overlay, Founder/AI Architect workflow + GenCreator note, and Circle (\`/inner-circle\`) CTA.
- [ ] Add matching free prompt-sheet drop in \`data/x-drops.ts\` with \`guideUrl\` and \`cheatCardImage\`.
- [ ] Render 1-page dark editorial Cheat Card PNG under \`public/images/guides/model-playbooks/${safeId}-cheat-card.png\` (< 1 MiB, visually inspected).
- [ ] Update \`data/model-registry.json\`, \`data/model-arena.ts\` (3 planned receipt slots), and \`data/tracked-models.json\` (\`status: "published"\`).
- [ ] Draft 3 X posts locally (never auto-post).
- [ ] Run local gates (\`type-check\`, \`lint\`, \`ai-slop:audit:strict\`, \`claims:audit:strict\`, \`intelligence:check\`, \`build\`), obtain cross-harness review via \`pr-gate.mjs\`, and verify live production URLs after merge.
`
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': 'frankx-model-release-radar/1.0' },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`)
  return (await res.json()) as T
}

async function fetchText(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'frankx-model-release-radar/1.0' },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`)
  return await res.text()
}

async function githubRequest<T>(
  method: string,
  path: string,
  token: string,
  body?: unknown,
): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'frankx-model-release-radar/1.0',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  })
  if (!res.ok) {
    const errText = (await res.text()).slice(0, 300)
    throw new Error(`GitHub API ${method} ${path} failed (${res.status}): ${errText}`)
  }
  return (await res.json()) as T
}

async function ensureLabel(repo: string, token: string): Promise<void> {
  const res = await fetch(`https://api.github.com/repos/${repo}/labels`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      'User-Agent': 'frankx-model-release-radar/1.0',
    },
    body: JSON.stringify({
      name: RADAR_LABEL,
      color: '0e8a16',
      description: 'New flagship model detected by Model Release Radar awaiting 4-pack playbook',
    }),
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  })
  if (!res.ok && res.status !== 422) {
    const errText = (await res.text()).slice(0, 200)
    throw new Error(`Failed ensuring label ${RADAR_LABEL} (${res.status}): ${errText}`)
  }
}

export async function listExistingRadarIssues(
  repo: string,
  token: string,
  request: typeof githubRequest = githubRequest,
): Promise<ExistingIssueRef[]> {
  const all: ExistingIssueRef[] = []
  for (let page = 1; page <= MAX_ISSUE_PAGES; page++) {
    const items = await request<ExistingIssueRef[]>(
      'GET',
      `/repos/${repo}/issues?state=all&labels=${encodeURIComponent(RADAR_LABEL)}&per_page=100&page=${page}`,
      token,
    )
    for (const item of items) {
      if (!item.pull_request) all.push(item)
    }
    if (items.length < 100) break
  }
  return all
}

export async function runRadar(opts: {
  config: TrackedModelsConfig
  dryRun?: boolean
  offline?: boolean
  fixtures?: RadarFixtures
  maxIssues?: number
  sinceDays?: number
  nowMs?: number
  githubRepo?: string
  githubToken?: string
}): Promise<RadarResult> {
  const nowMs = opts.nowMs ?? Date.now()
  const checkedAt = new Date(nowMs).toISOString()
  const dryRun = Boolean(opts.dryRun)
  const maxIssues = Math.max(0, Math.min(20, opts.maxIssues ?? 3))
  const sinceDays = Math.max(1, Math.min(365, opts.sinceDays ?? 30))
  const feeds: RadarFeedStatus[] = []
  const candidates: RadarCandidate[] = []

  if (opts.offline) {
    const fx = opts.fixtures ?? {}
    if (fx.modelsDev) {
      const items = parseModelsDev(fx.modelsDev, opts.config, nowMs, sinceDays)
      feeds.push({ feed: 'models.dev', ok: true, count: items.length })
      candidates.push(...items)
    }
    if (fx.openRouter) {
      const items = parseOpenRouter(fx.openRouter, opts.config, nowMs, sinceDays)
      feeds.push({ feed: 'openrouter', ok: true, count: items.length })
      candidates.push(...items)
    }
    if (typeof fx.anthropicReleaseNotes === 'string') {
      const items = parseAnthropicReleaseNotes(fx.anthropicReleaseNotes, opts.config, nowMs, sinceDays)
      feeds.push({ feed: 'anthropic-release-notes', ok: true, count: items.length })
      candidates.push(...items)
    }
    if (fx.huggingFace) {
      for (const [org, models] of Object.entries(fx.huggingFace)) {
        const items = parseHuggingFaceOrg(org, models, opts.config, nowMs, sinceDays)
        feeds.push({ feed: `huggingface:${org}`, ok: true, count: items.length })
        candidates.push(...items)
      }
    }
  } else {
    const tasks: Array<{ feed: string; run: () => Promise<RadarCandidate[]> }> = [
      {
        feed: 'models.dev',
        run: async () => parseModelsDev(await fetchJson('https://models.dev/api.json'), opts.config, nowMs, sinceDays),
      },
      {
        feed: 'openrouter',
        run: async () => parseOpenRouter(await fetchJson('https://openrouter.ai/api/v1/models'), opts.config, nowMs, sinceDays),
      },
      {
        feed: 'anthropic-release-notes',
        run: async () =>
          parseAnthropicReleaseNotes(
            await fetchText('https://platform.claude.com/docs/en/release-notes/overview.md'),
            opts.config,
            nowMs,
            sinceDays,
          ),
      },
      ...opts.config.huggingfaceOrgs.map((org) => ({
        feed: `huggingface:${org}`,
        run: async () =>
          parseHuggingFaceOrg(
            org,
            await fetchJson(`https://huggingface.co/api/models?author=${encodeURIComponent(org)}&sort=createdAt&direction=-1&limit=10`),
            opts.config,
            nowMs,
            sinceDays,
          ),
      })),
    ]

    const settled = await Promise.allSettled(tasks.map((t) => t.run()))
    settled.forEach((outcome, idx) => {
      const feed = tasks[idx].feed
      if (outcome.status === 'fulfilled') {
        feeds.push({ feed, ok: true, count: outcome.value.length })
        candidates.push(...outcome.value)
      } else {
        feeds.push({
          feed,
          ok: false,
          count: 0,
          error: outcome.reason instanceof Error ? outcome.reason.message : String(outcome.reason),
        })
      }
    })
  }

  const healthyCount = feeds.filter((f) => f.ok).length
  if (healthyCount === 0) {
    throw new Error('All Model Release Radar feeds failed; aborting without filing issues.')
  }

  const newReleases = detectNewReleases(candidates, opts.config)
  const skippedDuplicateIssues: string[] = []
  const openedIssues: Array<{ number: number; url: string; title: string; key: string }> = []

  if (!dryRun && newReleases.length > 0 && maxIssues > 0) {
    const repo = opts.githubRepo ?? ''
    const token = opts.githubToken ?? ''
    if (!opts.offline && (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo) || !token)) {
      throw new Error('GITHUB_REPOSITORY and GITHUB_TOKEN are required when not running with --dry-run.')
    }

    let existingIssues: ExistingIssueRef[] = opts.fixtures?.existingIssues ?? []
    if (!opts.offline) {
      await ensureLabel(repo, token)
      existingIssues = await listExistingRadarIssues(repo, token)
    }

    for (const candidate of newReleases) {
      if (openedIssues.length >= maxIssues) break
      if (hasExistingIssue(candidate, existingIssues)) {
        skippedDuplicateIssues.push(candidate.key)
        continue
      }
      const title = renderIssueTitle(candidate)
      const body = renderIssueBody(candidate, checkedAt)
      if (opts.offline) {
        openedIssues.push({ number: openedIssues.length + 1, url: `offline://issue/${candidate.key}`, title, key: candidate.key })
        continue
      }
      const created = await githubRequest<{ number: number; html_url: string }>(
        'POST',
        `/repos/${repo}/issues`,
        token,
        { title, body, labels: [RADAR_LABEL] },
      )
      openedIssues.push({ number: created.number, url: created.html_url, title, key: candidate.key })
    }
  } else if (opts.offline && opts.fixtures?.existingIssues) {
    for (const candidate of newReleases) {
      if (hasExistingIssue(candidate, opts.fixtures.existingIssues)) {
        skippedDuplicateIssues.push(candidate.key)
      }
    }
  }

  return { checkedAt, dryRun, sinceDays, maxIssues, feeds, newReleases, skippedDuplicateIssues, openedIssues }
}

function parseCliArgs(argv: string[]) {
  const args = {
    dryRun: false,
    offline: false,
    json: false,
    fixturePath: null as string | null,
    trackedPath: DEFAULT_TRACKED_PATH,
    maxIssues: 3,
    sinceDays: 30,
  }
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i]
    if (token === '--dry-run') args.dryRun = true
    else if (token === '--offline') args.offline = true
    else if (token === '--json') args.json = true
    else if (token === '--fixture') args.fixturePath = resolve(argv[++i] ?? '')
    else if (token === '--tracked') args.trackedPath = resolve(argv[++i] ?? '')
    else if (token === '--max-issues') args.maxIssues = Number(argv[++i] ?? '3')
    else if (token === '--since-days') args.sinceDays = Number(argv[++i] ?? '30')
  }
  return args
}

async function main() {
  const args = parseCliArgs(process.argv.slice(2))
  const config = JSON.parse(readFileSync(args.trackedPath, 'utf8')) as TrackedModelsConfig
  const fixtures = args.fixturePath
    ? (JSON.parse(readFileSync(args.fixturePath, 'utf8')) as RadarFixtures)
    : undefined

  const result = await runRadar({
    config,
    dryRun: args.dryRun,
    offline: args.offline,
    fixtures,
    maxIssues: Number.isFinite(args.maxIssues) ? args.maxIssues : 3,
    sinceDays: Number.isFinite(args.sinceDays) ? args.sinceDays : 30,
    githubRepo: process.env.GITHUB_REPOSITORY,
    githubToken: process.env.GITHUB_TOKEN,
  })

  if (args.json) {
    console.log(JSON.stringify(result, null, 2))
    return
  }

  console.log(`[model-release-radar] checked ${result.feeds.length} feeds (${result.feeds.filter((f) => f.ok).length} ok)`)
  for (const feed of result.feeds) {
    console.log(`  - ${feed.feed}: ${feed.ok ? `${feed.count} candidate(s)` : `FAILED (${feed.error})`}`)
  }
  console.log(`[model-release-radar] ${result.newReleases.length} untracked flagship candidate(s)`)
  for (const c of result.newReleases) {
    console.log(`  * ${c.displayName} (${c.canonicalId}) [${c.provider}] ${c.releasedAt ?? 'undated'} — ${c.sources.join(', ')}`)
  }
  if (result.skippedDuplicateIssues.length > 0) {
    console.log(`[model-release-radar] skipped duplicates: ${result.skippedDuplicateIssues.join(', ')}`)
  }
  if (result.openedIssues.length > 0) {
    console.log(`[model-release-radar] opened ${result.openedIssues.length} issue(s):`)
    for (const issue of result.openedIssues) console.log(`  #${issue.number} ${issue.title} (${issue.url})`)
  }
}

const isDirectEntry = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))
if (isDirectEntry) {
  main().catch((err) => {
    console.error(`[model-release-radar] ERROR: ${err instanceof Error ? err.message : String(err)}`)
    process.exit(1)
  })
}
