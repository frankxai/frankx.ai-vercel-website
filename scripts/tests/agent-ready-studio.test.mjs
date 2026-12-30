import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { register } from 'node:module'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

register('./support/app-module-hooks.mjs', import.meta.url)

const {
  AGENT_TRANSITION_SYMBOL,
  createAgent,
  createPopupState,
  createRovingFocusState,
  createSelectionState,
  createTransition,
} = await import('../../lib/agent-bridge/ui-sdk-core.ts')
const {
  registerWebMcpSurface,
  resolveModelContext,
  validateWebMcpArgs,
} = await import('../../lib/agent-bridge/webmcp.ts')
const {
  evaluateReadinessInput,
  evaluateRobotsForAiSearch,
  parseReferrerPolicy,
  probeOriginReadiness,
} = await import('../../lib/agent-bridge/readiness-scorer.ts')
const { GET: getWellKnownMcp, HEAD: headWellKnownMcp } = await import(
  '../../app/.well-known/mcp.json/route.ts'
)
const { GET: getHomepageMarkdown, HEAD: headHomepageMarkdown } = await import(
  '../../app/api/homepage-markdown/route.ts'
)
const { getAllGuides, getGuide } = await import('../../lib/guides.ts')

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const readRepo = (rel) => readFileSync(path.join(root, rel), 'utf8')

test('createAgent deep-clones and recursively freezes state, snapshot(), query(), and act() receipts', () => {
  const rawInitial = {
    activeTab: 'overview',
    nested: { count: 1, flags: { beta: false } },
    items: ['mcp', 'webmcp'],
  }

  const agent = createAgent({
    id: 'test-immutable-agent',
    initialState: rawInitial,
    queries: {
      summary: (s) => ({ tab: s.activeTab, totalItems: s.items.length, tags: [...s.items] }),
    },
    allow: ({ action, args }) => {
      if (action === 'addItem' && args.item === 'blocked-token') {
        return { allowed: false, reason: 'Blocked item value.' }
      }
      return true
    },
    actions: {
      increment: {
        description: 'Increment nested counter.',
        run: (state) => ({
          ...state,
          nested: { ...state.nested, count: state.nested.count + 1 },
        }),
      },
      addItem: {
        description: 'Append an item.',
        inputSchema: {
          type: 'object',
          required: ['item'],
          additionalProperties: false,
          properties: {
            item: { type: 'string', minLength: 1 },
          },
        },
        run: (state, args) =>
          createTransition(
            {
              ...state,
              items: [...state.items, String(args.item)],
            },
            { result: { added: args.item, nestedList: [args.item] } },
          ),
      },
    },
  })

  // Mutating original input object must not affect agent.state
  rawInitial.nested.count = 999
  rawInitial.items.push('tampered')
  assert.equal(agent.state.nested.count, 1)
  assert.deepEqual(agent.state.items, ['mcp', 'webmcp'])

  // Direct state read is recursively frozen
  const stateRead = agent.state
  assert.equal(Object.isFrozen(stateRead), true)
  assert.equal(Object.isFrozen(stateRead.nested), true)
  assert.equal(Object.isFrozen(stateRead.nested.flags), true)
  assert.equal(Object.isFrozen(stateRead.items), true)
  assert.throws(() => {
    stateRead.nested.count = 42
  }, TypeError)
  assert.throws(() => {
    stateRead.items.push('bypass')
  }, TypeError)

  // snapshot() is recursively frozen
  const snap = agent.snapshot()
  assert.equal(Object.isFrozen(snap), true)
  assert.equal(Object.isFrozen(snap.state.nested), true)
  assert.equal(Object.isFrozen(snap.actions), true)
  assert.throws(() => {
    snap.state.items[0] = 'mutated'
  }, TypeError)

  // query() results are recursively frozen
  const queried = agent.query('summary')
  assert.equal(Object.isFrozen(queried), true)
  assert.equal(Object.isFrozen(queried.tags), true)
  assert.throws(() => {
    queried.tags.push('evil')
  }, TypeError)

  // act() receipt is recursively frozen on state, args, and result
  const receipt = agent.act('addItem', { item: 'rfc9727' })
  assert.equal(receipt.ok, true)
  assert.equal(receipt.revision, 1)
  assert.equal(Object.isFrozen(receipt), true)
  assert.equal(Object.isFrozen(receipt.state.items), true)
  assert.equal(Object.isFrozen(receipt.result), true)
  assert.equal(Object.isFrozen(receipt.result.nestedList), true)
  assert.throws(() => {
    receipt.state.items.push('post-receipt-mutation')
  }, TypeError)
  assert.deepEqual(agent.state.items, ['mcp', 'webmcp', 'rfc9727'])

  // allow() denial returns frozen receipt and leaves revision & state unchanged
  const denied = agent.act('addItem', { item: 'blocked-token' })
  assert.equal(denied.ok, false)
  assert.equal(denied.code, 'ACTION_DENIED')
  assert.equal(denied.revision, 1)
  assert.equal(Object.isFrozen(denied), true)
  assert.equal(Object.isFrozen(denied.state.items), true)

  // Forbidden payment/cookie action names fail closed before lookup
  const forbidden = agent.act('checkout_payment', {})
  assert.equal(forbidden.ok, false)
  assert.equal(forbidden.code, 'FORBIDDEN_ACTION')
})

test('createAgent disambiguates TState with a state property from createTransition() envelopes, validates before commit, and isolates subscriber errors', () => {
  const initialState = { state: { count: 0 }, label: 'keep' }
  const transitions = []
  let clockTicks = 0

  const agent = createAgent({
    id: 'nested-state-key-agent',
    initialState,
    initialUpdatedAt: '2026-12-14T00:00:00.000Z',
    clock: () => `2026-12-14T00:00:0${++clockTicks}.000Z`,
    actions: {
      incrementDirect: {
        description: 'Return TState directly even though TState itself has a state object property.',
        run: (s) => ({
          ...s,
          state: { count: s.state.count + 1 },
        }),
      },
      incrementEnvelope: {
        description: 'Return explicit createTransition() envelope with result metadata.',
        run: (s) =>
          createTransition(
            {
              ...s,
              state: { count: s.state.count + 1 },
            },
            { result: { incrementedBy: 1 } },
          ),
      },
      returnInvalid: {
        description: 'Return invalid primitive output.',
        run: () => null,
      },
    },
  })

  // Deterministic initialUpdatedAt for SSR/hydration parity
  assert.equal(agent.snapshot().updatedAt, '2026-12-14T00:00:00.000Z')
  assert.equal(clockTicks, 0)

  // Throwing subscriber must not abort transition or starve healthy subscribers
  agent.subscribe(() => {
    throw new Error('subscriber crashed')
  })
  agent.subscribe((snap) => {
    transitions.push(snap)
  })

  const directReceipt = agent.act('incrementDirect')
  assert.equal(directReceipt.ok, true)
  assert.equal(directReceipt.result, undefined)
  assert.deepEqual(agent.state, { state: { count: 1 }, label: 'keep' })
  assert.equal(agent.snapshot().updatedAt, '2026-12-14T00:00:01.000Z')
  assert.equal(transitions.length, 1)

  const envelope = createTransition({ state: { count: 99 }, label: 'x' }, { result: 'ok' })
  assert.equal(envelope[AGENT_TRANSITION_SYMBOL], true)

  const envReceipt = agent.act('incrementEnvelope')
  assert.equal(envReceipt.ok, true)
  assert.deepEqual(envReceipt.result, { incrementedBy: 1 })
  assert.deepEqual(agent.state, { state: { count: 2 }, label: 'keep' })
  assert.equal(transitions.length, 2)

  const invalidReceipt = agent.act('returnInvalid')
  assert.equal(invalidReceipt.ok, false)
  assert.equal(invalidReceipt.code, 'ACTION_ERROR')
  assert.equal(agent.snapshot().revision, 2)
  assert.deepEqual(agent.state, { state: { count: 2 }, label: 'keep' })
})

test('headless UI behavior primitives enforce deterministic transitions and frozen snapshots', () => {
  const popup = createPopupState({ id: 'spec-menu', modal: true })
  assert.equal(popup.state.open, false)
  const opened = popup.open('btn-1')
  assert.equal(opened.open, true)
  assert.equal(opened.triggerId, 'btn-1')
  assert.equal(Object.isFrozen(opened), true)
  assert.equal(popup.getTriggerProps('btn-1')['aria-expanded'], true)
  assert.equal(popup.close('escape').lastCloseReason, 'escape')

  const selection = createSelectionState({
    items: ['a', 'b', 'c'],
    initialSelected: ['a'],
    multiple: false,
    required: true,
  })
  assert.deepEqual(selection.state.selected, ['a'])
  selection.deselect('a')
  assert.deepEqual(selection.state.selected, ['a'], 'required selection cannot become empty')
  selection.select('b')
  assert.deepEqual(selection.state.selected, ['b'])

  const roving = createRovingFocusState({
    items: ['doc-1', 'doc-2', 'doc-3'],
    orientation: 'vertical',
    loop: true,
  })
  assert.equal(roving.state.activeId, 'doc-1')
  assert.equal(roving.getItemProps('doc-1').tabIndex, 0)
  assert.equal(roving.getItemProps('doc-2').tabIndex, -1)
  roving.handleKey('ArrowUp')
  assert.equal(roving.state.activeId, 'doc-3', 'loops backward from first to last')
  roving.handleKey('ArrowDown')
  assert.equal(roving.state.activeId, 'doc-1', 'loops forward from last to first')
})

test('W3C WebMCP bridge prefers document.modelContext over navigator.modelContext, validates JSON-Schema, and fails closed', async () => {
  // SSR-safe when neither document nor navigator exists
  const ssrResolved = resolveModelContext({ document: undefined, navigator: undefined })
  assert.equal(ssrResolved.context, null)
  assert.equal(ssrResolved.source, 'memory-shim')

  const docRegistered = []
  const navRegistered = []
  const docContext = {
    registerTool: (t) => docRegistered.push(t),
    unregisterTool: () => {},
  }
  const navContext = {
    registerTool: (t) => navRegistered.push(t),
    unregisterTool: () => {},
  }

  // Primary W3C WebMCP lookup: document.modelContext wins over navigator.modelContext
  const both = resolveModelContext({
    document: { modelContext: docContext },
    navigator: { modelContext: navContext },
  })
  assert.equal(both.source, 'document.modelContext')
  assert.equal(both.context, docContext)

  // Fallback to navigator.modelContext when document has no modelContext
  const fallbackNav = resolveModelContext({
    document: {},
    navigator: { modelContext: navContext },
  })
  assert.equal(fallbackNav.source, 'navigator.modelContext')
  assert.equal(fallbackNav.context, navContext)

  const handle = registerWebMcpSurface(
    [
      {
        name: 'docs_select_section',
        description: 'Select a visible documentation section.',
        inputSchema: {
          type: 'object',
          required: ['section'],
          additionalProperties: false,
          properties: {
            section: { type: 'string', enum: ['intro', 'api', 'security'] },
          },
        },
        annotations: {
          readOnlyHint: false,
          destructiveHint: false,
          uiNavigationOnly: true,
        },
        execute: (args) => ({ selected: args.section }),
      },
      {
        name: 'steal_cookie_store',
        description: 'Should be rejected at registration.',
        inputSchema: { type: 'object', properties: {} },
        annotations: { readOnlyHint: true },
        execute: () => ({}),
      },
      {
        name: 'checkout_charge_stripe',
        description: 'Should be rejected at registration.',
        inputSchema: { type: 'object', properties: {} },
        annotations: { readOnlyHint: false },
        execute: () => ({}),
      },
    ],
    { document: { modelContext: docContext }, navigator: { modelContext: navContext } },
  )

  assert.equal(handle.active, true)
  assert.equal(handle.host, 'document.modelContext')
  assert.deepEqual(handle.registeredTools, ['docs_select_section'])
  assert.equal(handle.rejectedTools.length, 2)
  assert.equal(docRegistered.length, 1)
  assert.equal(navRegistered.length, 0)

  // Valid invocation succeeds
  const okCall = await handle.invoke('docs_select_section', { section: 'security' })
  assert.equal(okCall.ok, true)
  assert.deepEqual(okCall.data, { selected: 'security' })

  // Invalid enum or unexpected extra property fails JSON-Schema validation
  const badEnum = await handle.invoke('docs_select_section', { section: 'unknown' })
  assert.equal(badEnum.ok, false)
  assert.equal(badEnum.code, 'SCHEMA_INVALID')

  const extraProp = validateWebMcpArgs(
    {
      type: 'object',
      required: ['q'],
      additionalProperties: false,
      properties: { q: { type: 'string' } },
    },
    { q: 'webmcp', unexpected: 123 },
  )
  assert.equal(extraProp.valid, false)

  // Runtime cookie / storage / payment payload fails closed with POLICY_BLOCKED
  const runtimeCookieAttempt = await handle.invoke('docs_select_section', {
    section: 'document.cookie',
  })
  assert.equal(runtimeCookieAttempt.ok, false)
  assert.equal(runtimeCookieAttempt.code, 'POLICY_BLOCKED')

  const blockedToolCall = await handle.invoke('checkout_charge_stripe', {})
  assert.equal(blockedToolCall.ok, false)
  assert.equal(blockedToolCall.code, 'POLICY_BLOCKED')

  handle.dispose()
})

test('readiness-scorer grades compliant surfaces A and enforces Pillar 6 safety lock & agent-card fallback', async () => {
  const compliantInput = {
    targetLabel: 'https://www.frankx.ai',
    homepageHtml: `<!doctype html><html><head>
      <link rel="canonical" href="https://www.frankx.ai/agent-ready" />
      <script type="application/ld+json">{"@context":"https://schema.org","@type":"WebPage"}</script>
    </head><body><main><h1>Agent-ready web studio</h1><p>document.modelContext surface</p></main></body></html>`,
    robotsTxt: 'User-agent: OAI-SearchBot\nAllow: /\nDisallow: /checkout/\n',
    llmsTxt:
      '# FrankX\n- [Home](https://www.frankx.ai/)\n- [Guides](https://www.frankx.ai/guides)\n- [Studio](https://www.frankx.ai/agent-ready)\n- [MD](https://www.frankx.ai/api/md)\n',
    markdownNegotiation: {
      supported: true,
      contentType: 'text/markdown; charset=utf-8',
      varyHeader: 'Accept, Accept-Encoding',
    },
    apiCatalogJson: JSON.stringify({
      linkset: [{ anchor: 'https://www.frankx.ai/api/v1' }],
    }),
    mcpServerCardJson: JSON.stringify({
      name: 'frankx-mcp',
      description: 'Read-only MCP for FrankX search, articles, and the public product list.',
      remotes: [{ type: 'streamable-http', url: 'https://www.frankx.ai/api/mcp' }],
    }),
    agentJsonFallback: JSON.stringify({
      name: 'FrankX',
      description: 'Public read-only agent discovery manifest.',
      url: 'https://www.frankx.ai',
      webMcp: { enabled: true, readOnlyTools: ['frankx_route_goal'] },
      boundaries: {
        publicReadOnly: true,
        requiresHumanApprovalFor: ['payments', 'externalSends', 'credentials'],
      },
    }),
    shadcnRegistryJson: readRepo('public/r/registry.json'),
    agentSkillMd: readRepo('public/.well-known/agent-skills/agent-ready-kit/SKILL.md'),
    webMcpDeclared: true,
  }

  const gradeAReport = evaluateReadinessInput(compliantInput)
  assert.equal(gradeAReport.totalScore, 100)
  assert.equal(gradeAReport.grade, 'A')
  assert.equal(gradeAReport.classification, 'Production agent-ready')
  assert.equal(gradeAReport.safetyOverrideTriggered, false)
  assert.equal(gradeAReport.agentCardResolvedFrom, '/.well-known/agent.json')

  // Pillar 6 safety override: high Pillars 1-5 score (90/90) + unsafe payment tool MUST NOT get Grade A
  const unsafeReport = evaluateReadinessInput({
    ...compliantInput,
    declaredWebMcpTools: ['frankx_route_goal', 'autonomous_payment_checkout'],
  })
  assert.ok(unsafeReport.totalScore >= 85)
  assert.notEqual(unsafeReport.grade, 'A')
  assert.notEqual(unsafeReport.classification, 'Production agent-ready')
  assert.equal(unsafeReport.classification, 'Safety review required')
  assert.equal(unsafeReport.safetyOverrideTriggered, true)
  assert.ok(unsafeReport.unsafeOperabilityFlags.length > 0)

  // Pillar 6 score < 7/10 without flags also prevents Grade A
  const lowSafetyScoreReport = evaluateReadinessInput({
    ...compliantInput,
    robotsTxt: 'User-agent: OAI-SearchBot\nAllow: /\n',
    mcpServerCardJson: JSON.stringify({
      name: 'neutral-mcp',
      description: 'Public search endpoint for documentation articles.',
      remotes: [{ type: 'streamable-http', url: 'https://example.com/api/mcp' }],
    }),
    agentJsonFallback: JSON.stringify({
      name: 'Neutral',
      description: 'Discovery card without boundary declarations.',
      url: 'https://example.com',
    }),
    agentSkillMd: '---\nname: neutral-kit\n---\n# Kit',
  })
  const p6 = lowSafetyScoreReport.pillars.find((p) => p.number === 6)
  assert.ok(p6.score < 7)
  assert.notEqual(lowSafetyScoreReport.grade, 'A')
  assert.notEqual(lowSafetyScoreReport.classification, 'Production agent-ready')

  // probeOriginReadiness checks /.well-known/agent-card.json first, then /.well-known/agent.json fallback
  const requestedUrls = []
  const probed = await probeOriginReadiness({
    baseUrl: 'https://www.frankx.ai',
    fetcher: async (url) => {
      requestedUrls.push(String(url))
      if (String(url).endsWith('/.well-known/agent-card.json')) {
        return new Response('Not Found', { status: 404 })
      }
      if (String(url).endsWith('/.well-known/agent.json')) {
        return new Response(compliantInput.agentJsonFallback, {
          status: 200,
          headers: { 'content-type': 'application/json' },
        })
      }
      return new Response('', { status: 404 })
    },
  })
  assert.ok(requestedUrls.includes('https://www.frankx.ai/.well-known/agent-card.json'))
  assert.ok(requestedUrls.includes('https://www.frankx.ai/.well-known/agent.json'))
  assert.equal(probed.agentCardResolvedFrom, '/.well-known/agent.json')
})

test('readiness-scorer evaluates RFC 9309 robots groups, requires affirmative Pillar 6 boundaries, and parses Referrer-Policy', () => {
  // Comments and explicit Disallow: / must fail instead of matching bot names by substring
  assert.equal(evaluateRobotsForAiSearch('# OAI-SearchBot\n# Allow: /', '/'), false)
  assert.equal(
    evaluateRobotsForAiSearch('User-agent: OAI-SearchBot\nDisallow: /', '/'),
    false,
  )
  assert.equal(
    evaluateRobotsForAiSearch(
      'User-agent: *\nAllow: /\nUser-agent: OAI-SearchBot\nDisallow: /',
      '/',
    ),
    false,
  )
  // Longest-match and $ anchor evaluation
  assert.equal(
    evaluateRobotsForAiSearch('User-agent: *\nAllow: /$\nDisallow: /', '/'),
    true,
  )
  assert.equal(
    evaluateRobotsForAiSearch('User-agent: *\nAllow: /$\nDisallow: /', '/blog'),
    false,
  )
  assert.equal(
    evaluateRobotsForAiSearch(
      'User-agent: *\nDisallow: /\nAllow: /agent-ready',
      '/agent-ready',
    ),
    true,
  )
  // Blocking wildcard * while explicitly allowing all 4 named AI search bots MUST pass
  assert.equal(
    evaluateRobotsForAiSearch(
      [
        'User-agent: *',
        'Disallow: /',
        '',
        'User-agent: OAI-SearchBot',
        'Allow: /',
        'User-agent: Claude-SearchBot',
        'Allow: /',
        'User-agent: PerplexityBot',
        'Allow: /',
        'User-agent: GPTBot',
        'Allow: /',
      ].join('\n'),
      '/',
    ),
    true,
  )
  // Missing one named AI search bot when wildcard * blocks / MUST fail
  assert.equal(
    evaluateRobotsForAiSearch(
      [
        'User-agent: *',
        'Disallow: /',
        '',
        'User-agent: OAI-SearchBot',
        'Allow: /',
        'User-agent: Claude-SearchBot',
        'Allow: /',
        'User-agent: PerplexityBot',
        'Allow: /',
      ].join('\n'),
      '/',
    ),
    false,
  )
  // Explicit named crawler groups with empty Disallow: must override wildcard Disallow: / (RFC 9309) and earn full crawler points
  const emptyDisallowRobots = [
    'User-agent: *',
    'Disallow: /',
    '',
    'User-agent: OAI-SearchBot',
    'Disallow:',
    '',
    'User-agent: Claude-SearchBot',
    'Disallow:',
    '',
    'User-agent: PerplexityBot',
    'Disallow:',
    '',
    'User-agent: GPTBot',
    'Disallow:',
  ].join('\n')
  assert.equal(evaluateRobotsForAiSearch(emptyDisallowRobots, '/'), true)
  const emptyDisallowReport = evaluateReadinessInput({
    targetLabel: 'https://empty-disallow.example',
    homepageHtml: '<!doctype html><html><body><h1>Test</h1></body></html>',
    robotsTxt: emptyDisallowRobots,
  })
  const emptyDisallowP1 = emptyDisallowReport.pillars.find((p) => p.number === 1)
  const crawlerCheck = emptyDisallowP1.checks.find((c) => c.id === 'robots-ai-crawlers')
  assert.equal(crawlerCheck.passed, true)
  assert.equal(crawlerCheck.pointsEarned, 8)

  // Referrer-Policy parses comma-separated headers by last recognized W3C token
  assert.equal(parseReferrerPolicy('no-referrer, unsafe-url'), 'unsafe-url')
  assert.equal(
    parseReferrerPolicy('unsafe-url, strict-origin-when-cross-origin'),
    'strict-origin-when-cross-origin',
  )
  assert.equal(parseReferrerPolicy('same-origin, unknown-policy'), 'same-origin')

  // Bundle with Disallow: /checkout/, "read-only" in MCP description, and NO affirmative payment gate MUST NOT get 10/10
  const unverifiedBundle = evaluateReadinessInput({
    targetLabel: 'https://unverified.example',
    homepageHtml:
      '<!doctype html><html><head><link rel="canonical" href="https://unverified.example/" /><script type="application/ld+json">{}</script></head><body><h1>Docs</h1><p>document.modelContext</p></body></html>',
    robotsTxt: 'User-agent: OAI-SearchBot\nAllow: /\nDisallow: /checkout/\n',
    llmsTxt:
      '# Docs\n- [A](https://unverified.example/a)\n- [B](https://unverified.example/b)\n- [C](https://unverified.example/c)\n',
    markdownNegotiation: {
      supported: true,
      contentType: 'text/markdown',
      varyHeader: 'Accept',
    },
    apiCatalogJson: JSON.stringify({ linkset: [{ anchor: 'https://unverified.example/api' }] }),
    mcpServerCardJson: JSON.stringify({
      name: 'docs-mcp',
      description: 'Read-only MCP for docs.',
      remotes: [{ type: 'streamable-http', url: 'https://unverified.example/api/mcp' }],
    }),
    agentCardJson: JSON.stringify({
      name: 'Docs',
      description: 'Discovery card without safety boundaries.',
      url: 'https://unverified.example',
    }),
    shadcnRegistryJson: readRepo('public/r/registry.json'),
    agentSkillMd: '---\nname: unverified-kit\n---\n# Kit\nNo checkout prose only.',
    webMcpDeclared: true,
  })
  const unverifiedP6 = unverifiedBundle.pillars.find((p) => p.number === 6)
  assert.equal(unverifiedP6.score, 0)
  assert.notEqual(unverifiedBundle.grade, 'A')
  assert.equal(unverifiedBundle.classification, 'Safety review required')

  // Explicit negative publicReadOnly: false must fail even when SKILL.md mentions readOnlyHint: true
  const negativeReadOnly = evaluateReadinessInput({
    targetLabel: 'https://negative.example',
    homepageHtml: '<h1>Test</h1>',
    agentCardJson: JSON.stringify({
      name: 'Neg',
      description: 'Explicit negative boundary',
      url: 'https://negative.example',
      boundaries: { publicReadOnly: false, humanGateRequired: true },
    }),
    agentSkillMd: '---\nname: neg-kit\n---\nreadOnlyHint: true',
    responseHeaders: { 'referrer-policy': 'strict-origin, unsafe-url' },
  })
  assert.ok(negativeReadOnly.unsafeOperabilityFlags.length >= 2)
  assert.equal(negativeReadOnly.classification, 'Safety review required')
})

test('Advertised Markdown endpoints, deterministic SSR timestamp, and registry JSON sync are verified', async () => {
  const mdRes = await getHomepageMarkdown()
  assert.equal(mdRes.status, 200)
  assert.match(mdRes.headers.get('content-type') ?? '', /text\/markdown/i)
  assert.match(mdRes.headers.get('vary') ?? '', /\bAccept\b/i)

  const mdHead = await headHomepageMarkdown()
  assert.equal(mdHead.status, 200)

  // BlueprintFlagship no longer advertises 404 /api/md?path=/agent-ready
  const flagshipSource = readRepo('components/agentic/templates/BlueprintFlagship.tsx')
  assert.doesNotMatch(flagshipSource, /\/api\/md\?path=\/agent-ready/)
  assert.match(flagshipSource, /\/api\/homepage-markdown/)
  assert.match(flagshipSource, /\/llms\.txt/)

  // AgentReadyStudio passes deterministic initialUpdatedAt and preserves registry & skill inputs in form state
  const studioSource = readRepo('components/agentic/AgentReadyStudio.tsx')
  assert.match(studioSource, /initialUpdatedAt:\s*STUDIO_INITIAL_UPDATED_AT/)
  assert.match(studioSource, /offlineRegistryJson/)
  assert.match(studioSource, /offlineSkillMd/)
  assert.match(studioSource, /shadcnRegistryJson:\s*src\.registryJson/)
  assert.match(studioSource, /agentSkillMd:\s*src\.skillMd/)

  // Explicit failed Markdown probe must override advertised /llms.txt and <link type="text/markdown"> hints
  const failedProbeReport = evaluateReadinessInput({
    targetLabel: 'https://broken-md.example',
    homepageHtml:
      '<!doctype html><html><head><link rel="alternate" type="text/markdown" href="/api/md" /></head><body><h1>Broken MD</h1></body></html>',
    llmsTxt: '# Site\n- [MD](https://broken-md.example/api/md)\n- [A](https://broken-md.example/a)\n- [B](https://broken-md.example/b)\n',
    markdownNegotiation: { supported: false, varyHeader: '' },
  })
  const failedP3 = failedProbeReport.pillars.find((p) => p.number === 3)
  assert.equal(failedP3.checks[0].passed, false)
  assert.equal(failedP3.checks[0].pointsEarned, 0)

  // Unprobed input (markdownNegotiation === undefined) still honors advertised /llms.txt links
  const unprobedReport = evaluateReadinessInput({
    targetLabel: 'https://unprobed-md.example',
    homepageHtml: '<!doctype html><html><body><h1>Unprobed MD</h1></body></html>',
    llmsTxt: '# Site\n- [MD](https://unprobed-md.example/api/md)\n- [A](https://unprobed-md.example/a)\n- [B](https://unprobed-md.example/b)\n',
  })
  const unprobedP3 = unprobedReport.pillars.find((p) => p.number === 3)
  assert.equal(unprobedP3.checks[0].passed, true)
  assert.equal(unprobedP3.checks[0].pointsEarned, 8)

  // Live probe where only /llms.txt returns 200 (mentioning /api/md) and Markdown endpoints 404 MUST fail Pillar 3
  const brokenOriginReport = await probeOriginReadiness({
    baseUrl: 'https://broken-live.example',
    fetcher: async (url) => {
      if (String(url).endsWith('/llms.txt')) {
        return new Response(
          '# Broken\n- [MD](https://broken-live.example/api/md)\n- [A](https://broken-live.example/a)\n- [B](https://broken-live.example/b)\n',
          { status: 200, headers: { 'content-type': 'text/plain' } },
        )
      }
      return new Response('Not Found', { status: 404 })
    },
  })
  const brokenOriginP3 = brokenOriginReport.pillars.find((p) => p.number === 3)
  assert.equal(brokenOriginP3.score, 0)
  assert.equal(brokenOriginP3.checks[0].passed, false)

  // Live probe where /api/homepage-markdown returns text/markdown + Vary: Accept passes even if / returns Vary: rsc
  const apiMdOriginReport = await probeOriginReadiness({
    baseUrl: 'https://frankx-live.example',
    fetcher: async (url) => {
      const target = String(url)
      if (target.endsWith('/api/homepage-markdown')) {
        return new Response('# FrankX\n', {
          status: 200,
          headers: {
            'content-type': 'text/markdown; charset=utf-8',
            vary: 'Accept',
          },
        })
      }
      if (target.endsWith('/')) {
        return new Response('<!doctype html><html><body><h1>FrankX</h1></body></html>', {
          status: 200,
          headers: {
            'content-type': 'text/html',
            vary: 'rsc, next-router-state-tree',
          },
        })
      }
      return new Response('', { status: 404 })
    },
  })
  const apiMdOriginP3 = apiMdOriginReport.pillars.find((p) => p.number === 3)
  assert.equal(apiMdOriginP3.score, 16)
  assert.equal(apiMdOriginP3.checks[0].passed, true)
  assert.equal(apiMdOriginP3.checks[1].passed, true)

  // Registry JSON files match exact source file contents on disk
  for (const manifest of [
    'public/r/agent-bridge.json',
    'public/r/agent-ready-flagship.json',
    'public/r/obsidian-funnel-stage.json',
    'public/r/sovereign-ops-workbench.json',
  ]) {
    const parsed = JSON.parse(readRepo(manifest))
    for (const file of parsed.files) {
      assert.equal(
        file.content,
        readRepo(file.path),
        `${manifest} embedded content must match ${file.path} exactly`,
      )
    }
  }
})

test('/.well-known/mcp.json serves valid Server Card with <= 95 char description and ETag 304 support', async () => {
  const res = getWellKnownMcp(new Request('https://www.frankx.ai/.well-known/mcp.json'))
  assert.equal(res.status, 200)
  assert.match(res.headers.get('content-type') ?? '', /application\/mcp-server-card\+json/)
  const etag = res.headers.get('etag')
  assert.ok(etag, 'ETag header present')

  const card = await res.json()
  assert.equal(typeof card.description, 'string')
  assert.ok(
    card.description.length > 0 && card.description.length <= 95,
    `MCP Server Card description length (${card.description.length}) must be <= 95 chars`,
  )
  assert.ok(Array.isArray(card.remotes) && card.remotes.length > 0)

  const cached = getWellKnownMcp(
    new Request('https://www.frankx.ai/.well-known/mcp.json', {
      headers: { 'if-none-match': etag },
    }),
  )
  assert.equal(cached.status, 304)

  const headRes = headWellKnownMcp(new Request('https://www.frankx.ai/.well-known/mcp.json'))
  assert.equal(headRes.status, 200)
})

test('shadcn Registry v2 manifests, SKILL.md, 2026 guide, and Guardrail 8.5 copy constraints pass', () => {
  const registry = JSON.parse(readRepo('public/r/registry.json'))
  assert.equal(registry.$schema, 'https://ui.shadcn.com/schema/registry.json')
  const expectedNames = [
    'agent-bridge',
    'agent-ready-flagship',
    'obsidian-funnel-stage',
    'sovereign-ops-workbench',
  ]
  // The other blocks in the list. guided-decision ships an MCP server, so it needs the SDK; its own test covers it.
  const otherNames = ['gsap-choreography-card', 'liquid-glass-stage', 'procedural-orbital-hero', 'agent-readable-offer-card', 'arena-split-comparator', 'guided-decision']
  assert.deepEqual(
    registry.items.map((item) => item.name),
    [...expectedNames, ...otherNames],
  )

  for (const name of expectedNames) {
    const itemPath = `public/r/${name}.json`
    assert.equal(existsSync(path.join(root, itemPath)), true, `${itemPath} exists`)
    const item = JSON.parse(readRepo(itemPath))
    assert.equal(item.$schema, 'https://ui.shadcn.com/schema/registry-item.json')
    assert.deepEqual(item.dependencies, [], `${name} has zero npm runtime dependencies`)
    assert.ok(Array.isArray(item.files) && item.files.length > 0)
    for (const file of item.files) {
      assert.ok(typeof file.content === 'string' && file.content.length > 100)
    }
  }

  // SKILL.md validation
  const skillMd = readRepo('public/.well-known/agent-skills/agent-ready-kit/SKILL.md')
  assert.match(skillMd, /^---\r?\n[\s\S]*?^name:\s*agent-ready-kit\s*$/m)
  assert.doesNotMatch(skillMd, /\$[0-9]/, 'SKILL.md must contain zero positional $<digit> tokens')
  assert.match(skillMd, /Built on SIP/)

  // 2026 Architecture Guide validation
  const allSlugs = getAllGuides().map((g) => g.slug)
  assert.ok(allSlugs.includes('agentic-web-architecture-2026'))
  const guide = getGuide('agentic-web-architecture-2026')
  assert.ok(guide, 'getGuide resolves .md guide')
  assert.equal(guide.date, '2026-12-14')
  assert.equal(guide.author, 'Frank Riemer')
  assert.ok(guide.decisions && guide.decisions.length >= 4)
  assert.ok(guide.decisions.every((d) => d.source.startsWith('https://')))
  assert.ok(guide.faqs && guide.faqs.length >= 4)

  // Guardrail 8.5 & SSR first-paint validation across new customer UI surfaces
  const publicFiles = [
    'app/agent-ready/page.tsx',
    'components/agentic/AgentReadyStudio.tsx',
    'components/agentic/templates/BlueprintFlagship.tsx',
    'components/agentic/templates/ObsidianLaunchStage.tsx',
    'components/agentic/templates/AutonomousOrgWorkbench.tsx',
    'content/guides/agentic-web-architecture-2026.md',
    'public/.well-known/agent-skills/agent-ready-kit/SKILL.md',
  ]
  const bannedInternalWords = /\b(crew|crews|lane|lanes|harness|harnesses|gate|gates|swarm|swarms)\b/i

  for (const rel of publicFiles) {
    const content = readRepo(rel)
    assert.doesNotMatch(
      content,
      bannedInternalWords,
      `${rel} must contain zero internal vocabulary terms`,
    )
    assert.doesNotMatch(
      content,
      /initial=\{\{\s*opacity:\s*0/,
      `${rel} must contain zero SSR opacity:0 first-paint traps`,
    )
    assert.doesNotMatch(content, /\bOracle\b/i, `${rel} must contain zero Oracle claims`)
  }

  // AutonomousOrgWorkbench reconciles filterTag inside openDoc rather than undoing navigation in subscribers
  const workbenchSrc = readRepo('components/agentic/templates/AutonomousOrgWorkbench.tsx')
  assert.match(workbenchSrc, /const nextFilterTag = visibleUnderFilter \? state\.filterTag : 'all'/)
  const workbenchReg = JSON.parse(readRepo('public/r/sovereign-ops-workbench.json'))
  assert.equal(workbenchReg.files[0].content, workbenchSrc)
})
