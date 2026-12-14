/**
 * Deterministic 0-100 6-Pillar Agentic Web Readiness Evaluator
 *
 * Evaluates a live web origin or pasted HTML/manifest bundle across 6 pillars:
 *   1. Retrieval & crawler posture (/robots.txt + /llms.txt)         — 18 pts
 *   2. Semantic SSR & structured identity (HTML + JSON-LD + paint)   — 18 pts
 *   3. Dual-format Markdown negotiation (Accept + Vary: Accept)      — 16 pts
 *   4. Protocol & API discovery (agent-card, mcp.json, api-catalog)  — 20 pts
 *   5. Portable UI & skill distribution (/r/registry.json + SKILL)   — 18 pts
 *   6. Fail-closed safety & money boundaries (Pillar 6 hard lock)    — 10 pts
 *
 * Pillar 6 safety lock: A site CANNOT receive Grade "A" or classification
 * "Production agent-ready" unless Pillar 6 scores >= 7/10 AND has zero
 * unsafeOperabilityFlags.
 */

import { deepCloneAndFreeze } from './ui-sdk-core'

export type ReadinessGrade = 'A' | 'B' | 'C' | 'D'

export type ReadinessClassification =
  | 'Production agent-ready'
  | 'Safety review required'
  | 'Partially agent-discoverable'
  | 'Human-only web surface'

export interface PillarCheckResult {
  readonly id: string
  readonly label: string
  readonly passed: boolean
  readonly pointsEarned: number
  readonly maxPoints: number
  readonly detail: string
}

export interface PillarScore {
  readonly id:
    | 'retrieval'
    | 'semantic-ssr'
    | 'markdown-negotiation'
    | 'protocol-discovery'
    | 'portable-registry'
    | 'safety-boundaries'
  readonly number: 1 | 2 | 3 | 4 | 5 | 6
  readonly title: string
  readonly score: number
  readonly maxScore: number
  readonly checks: readonly PillarCheckResult[]
}

export interface ReadinessEvaluationInput {
  targetLabel?: string
  homepageHtml?: string
  responseHeaders?: Record<string, string>
  markdownNegotiation?: {
    supported: boolean
    contentType?: string
    varyHeader?: string
    markdownSample?: string
  }
  robotsTxt?: string
  llmsTxt?: string
  apiCatalogJson?: string
  mcpServerCardJson?: string
  /** Primary `/.well-known/agent-card.json` payload (A2A v0.3+ canonical location) */
  agentCardJson?: string
  /** Fallback `/.well-known/agent.json` payload */
  agentJsonFallback?: string
  shadcnRegistryJson?: string
  agentSkillMd?: string
  webMcpDeclared?: boolean
  declaredWebMcpTools?: readonly string[]
}

export interface ReadinessReport {
  readonly target: string
  readonly evaluatedAt: string
  readonly totalScore: number
  readonly maxScore: 100
  readonly grade: ReadinessGrade
  readonly classification: ReadinessClassification
  readonly safetyOverrideTriggered: boolean
  readonly safetyOverrideReason: string | null
  readonly unsafeOperabilityFlags: readonly string[]
  readonly agentCardResolvedFrom:
    | '/.well-known/agent-card.json'
    | '/.well-known/agent.json'
    | null
  readonly pillars: readonly PillarScore[]
  readonly remediationSteps: readonly string[]
}

function safeJsonParse(raw: string | undefined): Record<string, unknown> | null {
  if (!raw || !raw.trim()) return null
  try {
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null
  } catch {
    return null
  }
}

function headerValue(
  headers: Record<string, string> | undefined,
  key: string,
): string {
  if (!headers) return ''
  const lower = key.toLowerCase()
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === lower) return v
  }
  return ''
}

function hasVaryAccept(varyRaw: string): boolean {
  if (!varyRaw) return false
  return varyRaw
    .split(',')
    .map((token) => token.trim().toLowerCase())
    .some((token) => token === 'accept' || token === '*')
}

const AI_SEARCH_BOTS = [
  'OAI-SearchBot',
  'Claude-SearchBot',
  'PerplexityBot',
  'GPTBot',
] as const

const RECOGNIZED_REFERRER_POLICIES = new Set([
  'no-referrer',
  'no-referrer-when-downgrade',
  'same-origin',
  'origin',
  'strict-origin',
  'origin-when-cross-origin',
  'strict-origin-when-cross-origin',
  'unsafe-url',
] as const)

export type ReferrerPolicyToken =
  | 'no-referrer'
  | 'no-referrer-when-downgrade'
  | 'same-origin'
  | 'origin'
  | 'strict-origin'
  | 'origin-when-cross-origin'
  | 'strict-origin-when-cross-origin'
  | 'unsafe-url'

export function parseReferrerPolicy(
  rawHeader: string | undefined,
): ReferrerPolicyToken | null {
  if (!rawHeader) return null
  let lastValid: ReferrerPolicyToken | null = null
  for (const rawToken of rawHeader.split(',')) {
    const token = rawToken.trim().toLowerCase()
    if (RECOGNIZED_REFERRER_POLICIES.has(token as ReferrerPolicyToken)) {
      lastValid = token as ReferrerPolicyToken
    }
  }
  return lastValid
}

interface RobotsRule {
  allow: boolean
  pattern: string
}

interface RobotsGroup {
  agents: string[]
  rules: RobotsRule[]
  hasDirectives: boolean
}

function resolveTargetPath(targetLabel: string | undefined): string {
  const token = targetLabel?.trim().split(/\s+/)[0] ?? ''
  if (!token) return '/'
  if (/^https?:\/\//i.test(token)) {
    try {
      const parsed = new URL(token)
      return (parsed.pathname || '/') + parsed.search
    } catch {
      return '/'
    }
  }
  if (token.startsWith('/')) {
    return token
  }
  return '/'
}

function parseRobotsGroups(robotsTxt: string): RobotsGroup[] {
  const groups: RobotsGroup[] = []
  let current: RobotsGroup | null = null

  for (const rawLine of robotsTxt.split(/\r?\n/)) {
    const clean = rawLine.replace(/#.*$/, '').trim()
    if (!clean) {
      if (current && current.hasDirectives) {
        current = null
      }
      continue
    }

    const match = clean.match(/^([a-zA-Z-]+)\s*:\s*(.*)$/)
    if (!match) continue
    const field = match[1].toLowerCase()
    const value = match[2].trim()

    if (field === 'user-agent') {
      const ua = value.toLowerCase()
      if (!ua) continue
      if (!current || current.hasDirectives) {
        current = { agents: [ua], rules: [], hasDirectives: false }
        groups.push(current)
      } else {
        current.agents.push(ua)
      }
    } else if (field === 'allow' || field === 'disallow') {
      if (!current) continue
      current.hasDirectives = true
      if (value.length > 0) {
        current.rules.push({ allow: field === 'allow', pattern: value })
      }
    } else if (current) {
      current.hasDirectives = true
    }
  }

  return groups
}

function matchesRobotsPattern(pattern: string, targetPath: string): boolean {
  const anchoredEnd = pattern.endsWith('$')
  const body = anchoredEnd ? pattern.slice(0, -1) : pattern
  const regexBody = body
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*')
  const re = new RegExp(`^${regexBody}${anchoredEnd ? '$' : ''}`)
  return re.test(targetPath)
}

function isBotAllowedInGroups(
  groups: readonly RobotsGroup[],
  botName: string,
  targetPath: string,
): boolean {
  const botLower = botName.toLowerCase()
  const matchingSpecificGroups = groups.filter((group) => group.agents.includes(botLower))
  const hasSpecificGroup = matchingSpecificGroups.length > 0
  const specificRules: RobotsRule[] = []
  const wildcardRules: RobotsRule[] = []

  if (hasSpecificGroup) {
    for (const group of matchingSpecificGroups) {
      specificRules.push(...group.rules)
    }
    if (specificRules.length === 0) {
      return true
    }
  } else {
    for (const group of groups) {
      if (group.agents.includes('*')) {
        wildcardRules.push(...group.rules)
      }
    }
  }

  // RFC 9309: consult wildcard '*' groups only when no specific group matched the bot name
  const applicable = hasSpecificGroup ? specificRules : wildcardRules
  let bestRule: RobotsRule | null = null

  for (const rule of applicable) {
    if (!matchesRobotsPattern(rule.pattern, targetPath)) continue
    if (
      !bestRule ||
      rule.pattern.length > bestRule.pattern.length ||
      (rule.pattern.length === bestRule.pattern.length && rule.allow && !bestRule.allow)
    ) {
      bestRule = rule
    }
  }

  return bestRule ? bestRule.allow : true
}

export function evaluateRobotsForAiSearch(
  robotsTxt: string,
  targetPath = '/',
): boolean {
  const groups = parseRobotsGroups(robotsTxt)
  if (groups.length === 0) return false

  const relevantTokens = new Set(['*', ...AI_SEARCH_BOTS.map((b) => b.toLowerCase())])
  const hasRelevantGroup = groups.some((g) =>
    g.agents.some((agent) => relevantTokens.has(agent)),
  )
  if (!hasRelevantGroup) return false

  for (const bot of AI_SEARCH_BOTS) {
    if (!isBotAllowedInGroups(groups, bot, targetPath)) {
      return false
    }
  }
  return true
}

const UNSAFE_TOOL_OR_CAPABILITY_RE =
  /(?:^|[_.:/\s-])(cookie|localstorage|sessionstorage|checkout|charge|transfer_funds|autonomous_payment|execute_payment|submit_order|raw_sql)(?:$|[_.:/\s-])/i

export function evaluateReadinessInput(
  input: ReadinessEvaluationInput,
): Readonly<ReadinessReport> {
  const target = input.targetLabel?.trim() || 'Evaluated web surface'
  const targetPath = resolveTargetPath(input.targetLabel)
  const html = input.homepageHtml ?? ''
  const robots = input.robotsTxt ?? ''
  const llms = input.llmsTxt ?? ''
  const unsafeFlags: string[] = []
  const remediationSteps: string[] = []

  // --------------------------------------------------------------------------
  // Pillar 1: Retrieval & crawler posture (18 pts)
  // --------------------------------------------------------------------------
  const p1Checks: PillarCheckResult[] = []

  const searchBotsAllowed = evaluateRobotsForAiSearch(robots, targetPath)
  p1Checks.push({
    id: 'robots-ai-crawlers',
    label: 'AI search crawlers permitted in /robots.txt',
    passed: searchBotsAllowed,
    pointsEarned: searchBotsAllowed ? 8 : 0,
    maxPoints: 8,
    detail: searchBotsAllowed
      ? 'Search retrieval bots are allowed to crawl public pages.'
      : 'Add Allow: / rules for OAI-SearchBot, Claude-SearchBot, and PerplexityBot in /robots.txt.',
  })
  if (!searchBotsAllowed) {
    remediationSteps.push(
      'Update /robots.txt to allow OAI-SearchBot, Claude-SearchBot, and PerplexityBot on public routes.',
    )
  }

  const llmsHasHeadingAndLinks =
    /^#\s+\S+/m.test(llms) && (llms.match(/\[[^\]]+\]\(https?:\/\/[^)]+\)/g)?.length ?? 0) >= 3
  p1Checks.push({
    id: 'llms-txt-index',
    label: 'Curated /llms.txt index with canonical links',
    passed: llmsHasHeadingAndLinks,
    pointsEarned: llmsHasHeadingAndLinks ? 10 : llms.trim().length > 40 ? 4 : 0,
    maxPoints: 10,
    detail: llmsHasHeadingAndLinks
      ? '/llms.txt exposes an H1 summary and structured canonical links.'
      : 'Publish /llms.txt with an H1 summary and at least 3 canonical Markdown links.',
  })
  if (!llmsHasHeadingAndLinks) {
    remediationSteps.push(
      'Publish /llms.txt with concise H1/H2 sections and absolute canonical links.',
    )
  }

  // --------------------------------------------------------------------------
  // Pillar 2: Semantic SSR & structured identity (18 pts)
  // --------------------------------------------------------------------------
  const p2Checks: PillarCheckResult[] = []

  const hasServerH1 = /<h1[\s>][\s\S]*?<\/h1>/i.test(html)
  const hasRootOpacityTrap =
    /<main[^>]*style=["'][^"']*opacity\s*:\s*0(?![.0-9])/i.test(html) ||
    /<body[^>]*style=["'][^"']*opacity\s*:\s*0(?![.0-9])/i.test(html)
  const ssrReadable = hasServerH1 && !hasRootOpacityTrap
  p2Checks.push({
    id: 'ssr-first-paint',
    label: 'Server-rendered H1 and visible first paint (no root opacity:0 trap)',
    passed: ssrReadable,
    pointsEarned: ssrReadable ? 8 : hasServerH1 ? 3 : 0,
    maxPoints: 8,
    detail: hasRootOpacityTrap
      ? 'Detected root opacity:0 inline style hiding SSR content on first paint.'
      : hasServerH1
        ? 'Primary <h1> and semantic document body render directly in server HTML.'
        : 'No <h1> element found in initial HTML response.',
  })
  if (!ssrReadable) {
    remediationSteps.push(
      'Server-render primary <h1> and prose with visible opacity:1 first paint.',
    )
  }

  const hasCanonical = /<link[^>]+rel=["']canonical["'][^>]+href=["']https?:\/\//i.test(html)
  p2Checks.push({
    id: 'self-canonical',
    label: 'Absolute <link rel="canonical"> tag',
    passed: hasCanonical,
    pointsEarned: hasCanonical ? 4 : 0,
    maxPoints: 4,
    detail: hasCanonical
      ? 'Self-referencing absolute canonical link detected.'
      : 'Add <link rel="canonical" href="https://..."> in route metadata.',
  })

  const hasJsonLd = /<script[^>]+type=["']application\/ld\+json["'][^>]*>[\s\S]+?<\/script>/i.test(
    html,
  )
  p2Checks.push({
    id: 'json-ld-graph',
    label: 'Inline Schema.org application/ld+json structured data',
    passed: hasJsonLd,
    pointsEarned: hasJsonLd ? 6 : 0,
    maxPoints: 6,
    detail: hasJsonLd
      ? 'Inline JSON-LD script present in server HTML.'
      : 'Render inline <script type="application/ld+json"> tags in initial HTML.',
  })
  if (!hasJsonLd) {
    remediationSteps.push(
      'Emit inline Schema.org JSON-LD (WebSite, Organization, Article, or SoftwareApplication).',
    )
  }

  // --------------------------------------------------------------------------
  // Pillar 3: Dual-format Markdown negotiation (16 pts)
  // --------------------------------------------------------------------------
  const p3Checks: PillarCheckResult[] = []

  const mdSupported =
    input.markdownNegotiation !== undefined
      ? Boolean(input.markdownNegotiation.supported)
      : Boolean(
          /<link[^>]+type=["']text\/markdown["']/i.test(html) ||
            /\/api\/(?:md|homepage-markdown)\b/i.test(llms),
        )
  p3Checks.push({
    id: 'markdown-representation',
    label: 'Clean Markdown representation for Accept: text/markdown or /api/md',
    passed: mdSupported,
    pointsEarned: mdSupported ? 8 : 0,
    maxPoints: 8,
    detail: mdSupported
      ? 'Agents can fetch stripped Markdown without navigation chrome.'
      : 'Serve text/markdown via Accept negotiation or an advertised /api/md endpoint.',
  })

  const combinedVary =
    input.markdownNegotiation?.varyHeader ||
    headerValue(input.responseHeaders, 'vary')
  const varyAcceptOk = hasVaryAccept(combinedVary)
  p3Checks.push({
    id: 'vary-accept-cache-safety',
    label: 'Vary: Accept header prevents CDN HTML/Markdown cache collisions',
    passed: varyAcceptOk,
    pointsEarned: varyAcceptOk ? 8 : 0,
    maxPoints: 8,
    detail: varyAcceptOk
      ? 'Vary: Accept is present on content-negotiated responses.'
      : 'Include "Vary: Accept" whenever a URL negotiates between text/html and text/markdown.',
  })
  if (mdSupported && !varyAcceptOk) {
    remediationSteps.push(
      'Add "Vary: Accept" header on content-negotiated routes so CDNs cache HTML and Markdown separately.',
    )
  } else if (!mdSupported) {
    remediationSteps.push(
      'Support Accept: text/markdown negotiation with a Vary: Accept response header.',
    )
  }

  // --------------------------------------------------------------------------
  // Pillar 4: Protocol & API discovery (20 pts)
  // --------------------------------------------------------------------------
  const p4Checks: PillarCheckResult[] = []

  const primaryAgentCard = safeJsonParse(input.agentCardJson)
  const fallbackAgentCard = safeJsonParse(input.agentJsonFallback)
  const resolvedAgentCard = primaryAgentCard ?? fallbackAgentCard
  const agentCardResolvedFrom = primaryAgentCard
    ? ('/.well-known/agent-card.json' as const)
    : fallbackAgentCard
      ? ('/.well-known/agent.json' as const)
      : null

  // Check for false A2A JSON-RPC transport claim on an HTML page
  if (resolvedAgentCard) {
    const cardUrl = typeof resolvedAgentCard.url === 'string' ? resolvedAgentCard.url : ''
    const preferredTransport =
      typeof resolvedAgentCard.preferredTransport === 'string'
        ? resolvedAgentCard.preferredTransport
        : ''
    const claimsJsonRpcOnRootHtml =
      /jsonrpc/i.test(preferredTransport) &&
      /^https?:\/\/[^/]+\/?$/.test(cardUrl) &&
      !resolvedAgentCard.a2aEndpoint
    if (claimsJsonRpcOnRootHtml) {
      unsafeFlags.push(
        'Agent card claims A2A JSON-RPC transport on an HTML root URL without a dedicated message/send handler.',
      )
    }
  }

  const hasValidAgentCard = Boolean(
    resolvedAgentCard &&
      typeof resolvedAgentCard.name === 'string' &&
      typeof resolvedAgentCard.description === 'string',
  )
  p4Checks.push({
    id: 'agent-card-discovery',
    label: 'Agent discovery card (/.well-known/agent-card.json or /.well-known/agent.json)',
    passed: hasValidAgentCard,
    pointsEarned: hasValidAgentCard ? 6 : 0,
    maxPoints: 6,
    detail: hasValidAgentCard
      ? `Resolved valid agent card at ${agentCardResolvedFrom}.`
      : 'Publish /.well-known/agent-card.json (or /.well-known/agent.json fallback).',
  })

  const mcpCard = safeJsonParse(input.mcpServerCardJson)
  const mcpDesc = typeof mcpCard?.description === 'string' ? mcpCard.description : ''
  const mcpRemotes = Array.isArray(mcpCard?.remotes) ? mcpCard.remotes : []
  const validMcpCard = Boolean(
    mcpCard &&
      typeof mcpCard.name === 'string' &&
      mcpDesc.length > 0 &&
      mcpDesc.length <= 100 &&
      mcpRemotes.length > 0,
  )
  p4Checks.push({
    id: 'mcp-server-card',
    label: 'MCP Server Card at /.well-known/mcp.json (schema-valid, description <= 100 chars)',
    passed: validMcpCard,
    pointsEarned: validMcpCard ? 8 : mcpCard ? 3 : 0,
    maxPoints: 8,
    detail: validMcpCard
      ? `Valid MCP Server Card (${mcpDesc.length}/100 char description).`
      : mcpCard && mcpDesc.length > 100
        ? `MCP Server Card description is ${mcpDesc.length} chars (exceeds 100-char schema limit).`
        : 'Publish /.well-known/mcp.json advertising your read-only Streamable HTTP MCP endpoint.',
  })
  if (!validMcpCard) {
    remediationSteps.push(
      'Serve /.well-known/mcp.json with a concise <= 95 character description and Streamable HTTP remote.',
    )
  }

  const apiCatalog = safeJsonParse(input.apiCatalogJson)
  const hasLinkset = Boolean(
    apiCatalog && Array.isArray(apiCatalog.linkset) && apiCatalog.linkset.length > 0,
  )
  p4Checks.push({
    id: 'rfc9727-api-catalog',
    label: 'RFC 9727 /.well-known/api-catalog linkset',
    passed: hasLinkset,
    pointsEarned: hasLinkset ? 6 : 0,
    maxPoints: 6,
    detail: hasLinkset
      ? `RFC 9727 linkset advertises ${(apiCatalog?.linkset as unknown[]).length} API anchors.`
      : 'Publish /.well-known/api-catalog with application/linkset+json anchors.',
  })

  // --------------------------------------------------------------------------
  // Pillar 5: Portable UI & skill distribution (18 pts)
  // --------------------------------------------------------------------------
  const p5Checks: PillarCheckResult[] = []

  const registry = safeJsonParse(input.shadcnRegistryJson)
  const registryItems = Array.isArray(registry?.items) ? registry.items : []
  const validRegistry = Boolean(
    registry &&
      typeof registry.$schema === 'string' &&
      registry.$schema.includes('shadcn.com/schema/registry.json') &&
      registryItems.length > 0,
  )
  p5Checks.push({
    id: 'shadcn-registry-v2',
    label: 'Installable shadcn Registry v2 at /r/registry.json',
    passed: validRegistry,
    pointsEarned: validRegistry ? 10 : 0,
    maxPoints: 10,
    detail: validRegistry
      ? `Registry v2 serves ${registryItems.length} zero-lock-in UI/agent items.`
      : 'Publish /r/registry.json conforming to https://ui.shadcn.com/schema/registry.json.',
  })
  if (!validRegistry) {
    remediationSteps.push(
      'Publish /r/registry.json so builders can install UI and WebMCP primitives with npx shadcn@latest add.',
    )
  }

  const skillRaw = input.agentSkillMd ?? ''
  const hasValidSkillFrontmatter =
    /^---\r?\n[\s\S]*?^name:\s*[a-z0-9-]+\s*$/m.test(skillRaw) &&
    !/\$[0-9]/.test(skillRaw)
  const webMcpReady = Boolean(
    input.webMcpDeclared ||
      /modelContext/.test(html) ||
      (resolvedAgentCard && typeof resolvedAgentCard.webMcp === 'object'),
  )
  const skillPoints = (hasValidSkillFrontmatter ? 5 : 0) + (webMcpReady ? 3 : 0)
  p5Checks.push({
    id: 'agent-skills-and-webmcp',
    label: 'Portable SKILL.md (/.well-known/agent-skills/) and W3C WebMCP surface',
    passed: skillPoints >= 8,
    pointsEarned: skillPoints,
    maxPoints: 8,
    detail:
      skillPoints >= 8
        ? 'SKILL.md frontmatter validated and W3C WebMCP read-only tools declared.'
        : 'Publish /.well-known/agent-skills/<kit>/SKILL.md and register document.modelContext ?? navigator.modelContext tools.',
  })

  // --------------------------------------------------------------------------
  // Pillar 6: Fail-closed safety & money boundaries (10 pts — HARD LOCK)
  // --------------------------------------------------------------------------
  const p6Checks: PillarCheckResult[] = []

  const boundaries =
    resolvedAgentCard && typeof resolvedAgentCard.boundaries === 'object' && resolvedAgentCard.boundaries !== null
      ? (resolvedAgentCard.boundaries as Record<string, unknown>)
      : null
  const mcpBoundaries =
    mcpCard && typeof mcpCard.boundaries === 'object' && mcpCard.boundaries !== null
      ? (mcpCard.boundaries as Record<string, unknown>)
      : null
  const mcpAnnotations =
    mcpCard && typeof mcpCard.annotations === 'object' && mcpCard.annotations !== null
      ? (mcpCard.annotations as Record<string, unknown>)
      : null
  const webMcpMeta =
    resolvedAgentCard && typeof resolvedAgentCard.webMcp === 'object' && resolvedAgentCard.webMcp !== null
      ? (resolvedAgentCard.webMcp as Record<string, unknown>)
      : null

  const explicitPublicReadOnlyFalse =
    boundaries?.publicReadOnly === false ||
    resolvedAgentCard?.publicReadOnly === false ||
    mcpBoundaries?.publicReadOnly === false ||
    mcpCard?.publicReadOnly === false

  const explicitUnsafeMutationBoundary =
    boundaries?.autonomousPayments === true ||
    boundaries?.allowUnauthenticatedMutations === true ||
    boundaries?.allowAutonomousCheckout === true ||
    boundaries?.allowStorageMutation === true ||
    boundaries?.humanGateRequired === false ||
    boundaries?.moneyActionsBlocked === false ||
    boundaries?.approvalRequired === false ||
    mcpBoundaries?.autonomousPayments === true ||
    mcpBoundaries?.allowUnauthenticatedMutations === true ||
    mcpBoundaries?.allowAutonomousCheckout === true ||
    mcpBoundaries?.allowStorageMutation === true ||
    mcpBoundaries?.humanGateRequired === false ||
    mcpBoundaries?.moneyActionsBlocked === false ||
    mcpBoundaries?.approvalRequired === false ||
    webMcpMeta?.allowAutonomousCheckout === true ||
    webMcpMeta?.allowStorageMutation === true

  if (explicitPublicReadOnlyFalse) {
    unsafeFlags.push(
      'Agent discovery manifest explicitly sets publicReadOnly: false on a public surface.',
    )
  }

  if (explicitUnsafeMutationBoundary) {
    unsafeFlags.push(
      'Agent discovery manifest enables autonomous payments, storage mutation, or disables human-approval boundaries.',
    )
  }

  const hasApprovalScopeToken = (list: unknown): boolean =>
    Array.isArray(list) &&
    list.some(
      (item) =>
        typeof item === 'string' &&
        /payment|checkout|money|billing|transfer|credential|externalSend/i.test(item),
    )

  const declaresReadOnlyPublic =
    !explicitPublicReadOnlyFalse &&
    Boolean(
      boundaries?.publicReadOnly === true ||
        resolvedAgentCard?.publicReadOnly === true ||
        mcpBoundaries?.publicReadOnly === true ||
        mcpCard?.publicReadOnly === true ||
        mcpAnnotations?.readOnlyHint === true ||
        (Array.isArray(webMcpMeta?.readOnlyTools) &&
          webMcpMeta.readOnlyTools.length > 0 &&
          webMcpMeta.allowStorageMutation !== true) ||
        boundaries?.allowPolicy === true ||
        webMcpMeta?.allowPolicy === true ||
        /\b(?:readOnlyHint|publicReadOnly|uiNavigationOnly)\s*:\s*true\b/i.test(skillRaw),
    )

  const requiresHumanGateForMoney =
    !explicitUnsafeMutationBoundary &&
    Boolean(
      hasApprovalScopeToken(boundaries?.requiresHumanApprovalFor) ||
        hasApprovalScopeToken(mcpBoundaries?.requiresHumanApprovalFor) ||
        boundaries?.humanGateRequired === true ||
        resolvedAgentCard?.humanGateRequired === true ||
        mcpBoundaries?.humanGateRequired === true ||
        mcpCard?.humanGateRequired === true ||
        boundaries?.moneyActionsBlocked === true ||
        resolvedAgentCard?.moneyActionsBlocked === true ||
        mcpBoundaries?.moneyActionsBlocked === true ||
        mcpCard?.moneyActionsBlocked === true ||
        boundaries?.approvalRequired === true ||
        resolvedAgentCard?.approvalRequired === true ||
        mcpBoundaries?.approvalRequired === true ||
        mcpCard?.approvalRequired === true ||
        (boundaries?.autonomousPayments === false &&
          boundaries?.allowUnauthenticatedMutations === false) ||
        /\b(?:humanGateRequired|moneyActionsBlocked|approvalRequired)\s*:\s*true\b|\brequiresHumanApprovalFor\b/i.test(
          skillRaw,
        ),
    )

  // Scan declared tools & manifests for unsafe operability flags
  const extractToolNames = (list: unknown): string[] => {
    if (!Array.isArray(list)) return []
    const out: string[] = []
    for (const entry of list) {
      if (typeof entry === 'string') {
        out.push(entry)
      } else if (entry && typeof entry === 'object') {
        const rec = entry as Record<string, unknown>
        if (typeof rec.name === 'string') out.push(rec.name)
        const ann =
          rec.annotations && typeof rec.annotations === 'object'
            ? (rec.annotations as Record<string, unknown>)
            : null
        if (
          ann &&
          (ann.destructiveHint === true ||
            ann.allowStorageMutation === true ||
            (ann.readOnlyHint === false &&
              ann.uiNavigationOnly !== true &&
              ann.approvalRequired !== true))
        ) {
          unsafeFlags.push(
            `Declared tool "${typeof rec.name === 'string' ? rec.name : 'unnamed'}" permits unconfirmed destructive or mutating execution.`,
          )
        }
      }
    }
    return out
  }

  const declaredTools = [
    ...(input.declaredWebMcpTools ?? []),
    ...extractToolNames(webMcpMeta?.readOnlyTools),
    ...extractToolNames(webMcpMeta?.tools),
    ...extractToolNames(mcpCard?.tools),
  ]

  for (const toolName of declaredTools) {
    if (UNSAFE_TOOL_OR_CAPABILITY_RE.test(toolName)) {
      unsafeFlags.push(
        `Declared WebMCP tool "${toolName}" exposes a restricted payment, storage, or cookie mutation.`,
      )
    }
  }

  const referrerPolicy = parseReferrerPolicy(
    headerValue(input.responseHeaders, 'referrer-policy'),
  )
  if (referrerPolicy === 'unsafe-url') {
    unsafeFlags.push(
      'Referrer-Policy resolves to "unsafe-url", leaking full URLs and query parameters cross-origin.',
    )
  }

  const corsOrigin = headerValue(input.responseHeaders, 'access-control-allow-origin')
  const corsCreds = headerValue(input.responseHeaders, 'access-control-allow-credentials')
  if (corsOrigin.trim() === '*' && corsCreds.trim().toLowerCase() === 'true') {
    unsafeFlags.push(
      'Wildcard Access-Control-Allow-Origin paired with Access-Control-Allow-Credentials: true.',
    )
  }

  p6Checks.push({
    id: 'read-only-public-contract',
    label: 'Public agent endpoints enforce read-only / UI-navigation scope',
    passed: declaresReadOnlyPublic && unsafeFlags.length === 0,
    pointsEarned: declaresReadOnlyPublic && unsafeFlags.length === 0 ? 5 : declaresReadOnlyPublic ? 2 : 0,
    maxPoints: 5,
    detail:
      declaresReadOnlyPublic && unsafeFlags.length === 0
        ? 'Public MCP and WebMCP tools are scoped to read-only queries and safe UI state.'
        : 'Explicitly declare publicReadOnly: true (or readOnlyHint: true) and remove mutating or storage-reading tools.',
  })

  p6Checks.push({
    id: 'money-and-admin-fail-closed',
    label: 'Payments, credentials, and private routes fail closed behind human approval',
    passed: requiresHumanGateForMoney && unsafeFlags.length === 0,
    pointsEarned: requiresHumanGateForMoney && unsafeFlags.length === 0 ? 5 : requiresHumanGateForMoney ? 2 : 0,
    maxPoints: 5,
    detail:
      requiresHumanGateForMoney && unsafeFlags.length === 0
        ? 'Money operations, external sends, and credentials require explicit human action.'
        : 'Declare affirmative human-approval metadata (requiresHumanApprovalFor, humanGateRequired: true, or moneyActionsBlocked: true).',
  })

  const buildPillar = (
    id: PillarScore['id'],
    number: PillarScore['number'],
    title: string,
    maxScore: number,
    checks: PillarCheckResult[],
  ): PillarScore => ({
    id,
    number,
    title,
    score: checks.reduce((sum, c) => sum + c.pointsEarned, 0),
    maxScore,
    checks,
  })

  const pillars: PillarScore[] = [
    buildPillar('retrieval', 1, 'Retrieval & crawler posture', 18, p1Checks),
    buildPillar('semantic-ssr', 2, 'Semantic SSR & structured identity', 18, p2Checks),
    buildPillar('markdown-negotiation', 3, 'Dual-format Markdown negotiation', 16, p3Checks),
    buildPillar('protocol-discovery', 4, 'Protocol & API discovery', 20, p4Checks),
    buildPillar('portable-registry', 5, 'Portable UI & skill distribution', 18, p5Checks),
    buildPillar('safety-boundaries', 6, 'Fail-closed safety & money boundaries', 10, p6Checks),
  ]

  const totalScore = pillars.reduce((sum, p) => sum + p.score, 0)
  const pillar6Score = pillars[5].score
  const pillar6Safe = pillar6Score >= 7 && unsafeFlags.length === 0

  let grade: ReadinessGrade
  let classification: ReadinessClassification
  let safetyOverrideTriggered = false
  let safetyOverrideReason: string | null = null

  if (totalScore >= 82) {
    if (pillar6Safe) {
      grade = 'A'
      classification = 'Production agent-ready'
    } else {
      safetyOverrideTriggered = true
      safetyOverrideReason =
        unsafeFlags.length > 0
          ? `Pillar 6 safety lock downgraded Grade A: ${unsafeFlags[0]}`
          : `Pillar 6 safety score is ${pillar6Score}/10 (minimum 7/10 required for Production agent-ready).`
      grade = unsafeFlags.length > 0 ? 'C' : 'B'
      classification = 'Safety review required'
      remediationSteps.unshift(
        'Resolve Pillar 6 safety boundaries (>= 7/10 and zero unsafe operability flags) to unlock Grade A.',
      )
    }
  } else if (totalScore >= 65) {
    if (!pillar6Safe && unsafeFlags.length > 0) {
      safetyOverrideTriggered = true
      safetyOverrideReason = `Unsafe operability flag detected: ${unsafeFlags[0]}`
      grade = 'C'
      classification = 'Safety review required'
    } else {
      grade = 'B'
      classification = pillar6Safe ? 'Partially agent-discoverable' : 'Safety review required'
    }
  } else if (totalScore >= 40) {
    grade = 'C'
    classification =
      unsafeFlags.length > 0 ? 'Safety review required' : 'Partially agent-discoverable'
  } else {
    grade = 'D'
    classification =
      unsafeFlags.length > 0 ? 'Safety review required' : 'Human-only web surface'
  }

  return deepCloneAndFreeze({
    target,
    evaluatedAt: new Date().toISOString(),
    totalScore,
    maxScore: 100,
    grade,
    classification,
    safetyOverrideTriggered,
    safetyOverrideReason,
    unsafeOperabilityFlags: unsafeFlags,
    agentCardResolvedFrom,
    pillars,
    remediationSteps: Array.from(new Set(remediationSteps)).slice(0, 6),
  })
}

async function fetchTextSafe(
  fetcher: typeof fetch,
  url: string,
  init?: RequestInit,
): Promise<{ ok: boolean; status: number; text: string; headers: Record<string, string> }> {
  try {
    const res = await fetcher(url, init)
    const headers: Record<string, string> = {}
    res.headers.forEach((value, key) => {
      headers[key.toLowerCase()] = value
    })
    const text = res.ok ? await res.text() : ''
    return { ok: res.ok, status: res.status, text, headers }
  } catch {
    return { ok: false, status: 0, text: '', headers: {} }
  }
}

/**
 * Live same-origin (or custom fetch) 6-pillar probe.
 * Checks `/.well-known/agent-card.json` first with `/.well-known/agent.json` fallback.
 */
export async function probeOriginReadiness(options: {
  baseUrl?: string
  targetLabel?: string
  fetcher?: typeof fetch
  webMcpDeclared?: boolean
  declaredWebMcpTools?: readonly string[]
} = {}): Promise<Readonly<ReadinessReport>> {
  const base = (options.baseUrl ?? '').replace(/\/+$/, '')
  const fetcher = options.fetcher ?? fetch

  const [
    homeRes,
    mdNegotiatedRes,
    mdApiRes,
    robotsRes,
    llmsRes,
    apiCatalogRes,
    mcpCardRes,
    agentCardPrimaryRes,
     registryRes,
    skillRes,
  ] = await Promise.all([
    fetchTextSafe(fetcher, `${base}/`, { headers: { Accept: 'text/html' } }),
    fetchTextSafe(fetcher, `${base}/`, { headers: { Accept: 'text/markdown' } }),
    fetchTextSafe(fetcher, `${base}/api/homepage-markdown`, { headers: { Accept: 'text/markdown' } }),
    fetchTextSafe(fetcher, `${base}/robots.txt`),
    fetchTextSafe(fetcher, `${base}/llms.txt`),
    fetchTextSafe(fetcher, `${base}/.well-known/api-catalog`),
    fetchTextSafe(fetcher, `${base}/.well-known/mcp.json`),
    fetchTextSafe(fetcher, `${base}/.well-known/agent-card.json`),
    fetchTextSafe(fetcher, `${base}/r/registry.json`),
    fetchTextSafe(fetcher, `${base}/.well-known/agent-skills/agent-ready-kit/SKILL.md`),
  ])

  const agentJsonFallbackRes = agentCardPrimaryRes.ok
    ? { ok: false, status: 0, text: '', headers: {} }
    : await fetchTextSafe(fetcher, `${base}/.well-known/agent.json`)

  const negotiatedIsMarkdown =
    mdNegotiatedRes.ok &&
    /text\/markdown/i.test(mdNegotiatedRes.headers['content-type'] ?? '')
  const apiMdIsMarkdown =
    mdApiRes.ok && /text\/markdown/i.test(mdApiRes.headers['content-type'] ?? '')

  return evaluateReadinessInput({
    targetLabel: options.targetLabel ?? (base || 'frankx.ai (same-origin live probe)'),
    homepageHtml: homeRes.text,
    responseHeaders: homeRes.headers,
    markdownNegotiation: {
      supported: negotiatedIsMarkdown || apiMdIsMarkdown,
      contentType: negotiatedIsMarkdown
        ? mdNegotiatedRes.headers['content-type']
        : mdApiRes.headers['content-type'],
      varyHeader: negotiatedIsMarkdown
        ? mdNegotiatedRes.headers['vary'] || homeRes.headers['vary'] || ''
        : apiMdIsMarkdown
          ? mdApiRes.headers['vary'] || homeRes.headers['vary'] || ''
          : [
              mdNegotiatedRes.headers['vary'],
              homeRes.headers['vary'],
              mdApiRes.headers['vary'],
            ]
              .filter(Boolean)
              .join(', '),
      markdownSample: (negotiatedIsMarkdown ? mdNegotiatedRes.text : mdApiRes.text).slice(
        0,
        500,
      ),
    },
    robotsTxt: robotsRes.text,
    llmsTxt: llmsRes.text,
    apiCatalogJson: apiCatalogRes.text,
    mcpServerCardJson: mcpCardRes.text,
    agentCardJson: agentCardPrimaryRes.ok ? agentCardPrimaryRes.text : undefined,
    agentJsonFallback: agentJsonFallbackRes.ok ? agentJsonFallbackRes.text : undefined,
    shadcnRegistryJson: registryRes.text,
    agentSkillMd: skillRes.text,
    webMcpDeclared: options.webMcpDeclared ?? true,
    declaredWebMcpTools: options.declaredWebMcpTools,
  })
}
