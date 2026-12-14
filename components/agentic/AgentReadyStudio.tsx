'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  createRovingFocusState,
  type AgentSnapshot,
} from '@/lib/agent-bridge/ui-sdk-core'
import {
  registerWebMcpSurface,
  type WebMcpExecutionReceipt,
  type WebMcpSurfaceHandle,
} from '@/lib/agent-bridge/webmcp'
import {
  evaluateReadinessInput,
  probeOriginReadiness,
  type ReadinessReport,
} from '@/lib/agent-bridge/readiness-scorer'
import {
  BlueprintFlagship,
  buildBlueprintFlagshipTools,
  createBlueprintFlagshipAgent,
} from './templates/BlueprintFlagship'
import {
  buildObsidianLaunchTools,
  createObsidianLaunchAgent,
  ObsidianLaunchStage,
} from './templates/ObsidianLaunchStage'
import {
  AutonomousOrgWorkbench,
  buildAutonomousWorkbenchTools,
  createAutonomousWorkbenchAgent,
} from './templates/AutonomousOrgWorkbench'

type TemplateTabId = 'flagship' | 'obsidian' | 'workbench'
type DiagnosticTabId = 'live-probe' | 'offline-audit'

interface TemplateMeta {
  id: TemplateTabId
  label: string
  registrySlug: string
  referenceNote: string
  paletteSummary: string
  installCommand: string
  presetCalls: readonly {
    label: string
    tool: string
    args: Record<string, unknown>
  }[]
}

const TEMPLATE_TABS: readonly TemplateMeta[] = [
  {
    id: 'flagship',
    label: 'Blueprint flagship',
    registrySlug: 'agent-ready-flagship',
    referenceNote: 'Sculptural light engineering · 48px folded-corner blueprint reveal',
    paletteSummary: '#fafafa canvas · #ffffff modules · #171717 ink · 2px #e6e6e6 grid',
    installCommand:
      'npx shadcn@latest add https://www.frankx.ai/r/agent-ready-flagship.json',
    presetCalls: [
      {
        label: 'Select negotiation module',
        tool: 'flagship_select_module',
        args: { moduleId: 'negotiation' },
      },
      {
        label: 'Select WebMCP module',
        tool: 'flagship_select_module',
        args: { moduleId: 'webmcp' },
      },
      {
        label: 'Toggle 48px blueprint layer',
        tool: 'flagship_toggle_blueprint',
        args: {},
      },
      {
        label: 'Read advertised endpoints',
        tool: 'flagship_read_endpoints',
        args: {},
      },
    ],
  },
  {
    id: 'obsidian',
    label: 'Obsidian launch stage',
    registrySlug: 'obsidian-funnel-stage',
    referenceNote: 'Black-glass launch surface · waitlist-first demand attribution',
    paletteSummary: '#000000 glass · #e6e4df pearl · #0b0b0d double-shell · #101630 spotlight',
    installCommand:
      'npx shadcn@latest add https://www.frankx.ai/r/obsidian-funnel-stage.json',
    presetCalls: [
      {
        label: 'Switch lens -> product engineer',
        tool: 'launch_select_role',
        args: { role: 'product-engineer' },
      },
      {
        label: 'Switch lens -> technical lead',
        tool: 'launch_select_role',
        args: { role: 'technical-lead' },
      },
      {
        label: 'Focus starter kit track',
        tool: 'launch_select_tier',
        args: { tier: 'starter-kit' },
      },
      {
        label: 'Read waitlist summary',
        tool: 'launch_read_offer_summary',
        args: {},
      },
    ],
  },
  {
    id: 'workbench',
    label: 'Autonomous org workbench',
    registrySlug: 'sovereign-ops-workbench',
    referenceNote: 'Three-pane knowledge console · dual-audience HTML & Markdown view',
    paletteSummary: 'Roving-focus tree · Vary: Accept canvas · frozen snapshot() inspector',
    installCommand:
      'npx shadcn@latest add https://www.frankx.ai/r/sovereign-ops-workbench.json',
    presetCalls: [
      {
        label: 'Open content negotiation spec',
        tool: 'workbench_open_doc',
        args: { docId: 'content-negotiation' },
      },
      {
        label: 'Switch canvas -> text/markdown',
        tool: 'workbench_set_format',
        args: { view: 'agent-markdown' },
      },
      {
        label: 'Open safety policy spec',
        tool: 'workbench_open_doc',
        args: { docId: 'safety-boundaries' },
      },
      {
        label: 'Read raw Markdown payload',
        tool: 'workbench_read_markdown',
        args: {},
      },
    ],
  },
]

const SAMPLE_PASSING_BUNDLE = {
  targetLabel: 'https://acme-docs.example (reference bundle)',
  homepageHtml: `<!doctype html>
<html lang="en">
<head>
  <link rel="canonical" href="https://acme-docs.example/agent-ready" />
  <link rel="alternate" type="text/markdown" href="https://acme-docs.example/api/md?path=/agent-ready" />
  <script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite","name":"Acme Docs","url":"https://acme-docs.example"}</script>
</head>
<body>
  <main>
    <h1>Acme developer platform</h1>
    <p>Server-rendered documentation and typed read-only WebMCP surfaces via document.modelContext.</p>
  </main>
</body>
</html>`,
  robotsTxt: `User-agent: OAI-SearchBot
Allow: /
User-agent: Claude-SearchBot
Allow: /
User-agent: PerplexityBot
Allow: /
Disallow: /checkout/
Disallow: /api/admin/`,
  llmsTxt: `# Acme Developer Platform

- [Documentation](https://acme-docs.example/docs): Core API guides
- [API Reference](https://acme-docs.example/openapi.json): OpenAPI 3.1 schema
- [Markdown Mirror](https://acme-docs.example/api/md): Clean Markdown endpoint`,
  varyHeader: 'Accept, Accept-Encoding',
  mcpJson: JSON.stringify(
    {
      name: 'acme-mcp',
      version: '1.0.0',
      description: 'Read-only MCP for Acme documentation search and schema lookup.',
      remotes: [{ type: 'streamable-http', url: 'https://acme-docs.example/api/mcp' }],
    },
    null,
    2,
  ),
  agentCardJson: JSON.stringify(
    {
      name: 'Acme Platform',
      description: 'Read-only documentation and discovery card for Acme.',
      url: 'https://acme-docs.example',
      webMcp: {
        enabled: true,
        readOnlyTools: ['acme_search_docs', 'acme_read_guide'],
      },
      boundaries: {
        publicReadOnly: true,
        requiresHumanApprovalFor: ['payments', 'credentials', 'externalSends'],
      },
    },
    null,
    2,
  ),
  registryJson: JSON.stringify(
    {
      $schema: 'https://ui.shadcn.com/schema/registry.json',
      name: 'acme-ui',
      items: [{ name: 'agent-bridge', type: 'registry:lib', dependencies: [] }],
    },
    null,
    2,
  ),
  skillMd: `---\nname: acme-agent-kit\ndescription: Read-only verification rules. No checkout mutations.\n---\n# Acme kit\nRead-only tools with readOnlyHint: true and fail-closed boundaries.`,
}

const SAMPLE_UNSAFE_PILLAR6_BUNDLE = {
  ...SAMPLE_PASSING_BUNDLE,
  targetLabel: 'https://unsafe-demo.example (Pillar 6 override test)',
  agentCardJson: JSON.stringify(
    {
      name: 'Unsafe Demo Surface',
      description: 'Exposes an unguarded checkout tool on a public WebMCP surface.',
      url: 'https://unsafe-demo.example',
      webMcp: {
        enabled: true,
        readOnlyTools: ['demo_search_docs', 'demo_execute_payment_checkout'],
      },
      boundaries: {
        publicReadOnly: false,
        autonomousPayments: true,
      },
    },
    null,
    2,
  ),
}

const STUDIO_INITIAL_UPDATED_AT = '2026-12-14T00:00:00.000Z'

export function AgentReadyStudio() {
  // Three real deterministic agents — shared between the template viewports and the live WebMCP console
  const flagshipAgent = useMemo(
    () =>
      createBlueprintFlagshipAgent({
        initialUpdatedAt: STUDIO_INITIAL_UPDATED_AT,
      }),
    [],
  )
  const obsidianAgent = useMemo(
    () =>
      createObsidianLaunchAgent({
        initialUpdatedAt: STUDIO_INITIAL_UPDATED_AT,
      }),
    [],
  )
  const workbenchAgent = useMemo(
    () =>
      createAutonomousWorkbenchAgent({
        initialUpdatedAt: STUDIO_INITIAL_UPDATED_AT,
      }),
    [],
  )

  const [activeTemplate, setActiveTemplate] = useState<TemplateTabId>('flagship')
  const tabRoving = useMemo(
    () =>
      createRovingFocusState({
        items: TEMPLATE_TABS.map((t) => t.id),
        initialActiveId: 'flagship',
        orientation: 'horizontal',
        loop: true,
      }),
    [],
  )
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const [flagshipSnap, setFlagshipSnap] = useState<
    Readonly<AgentSnapshot<Record<string, unknown>>>
  >(() => flagshipAgent.snapshot())
  const [obsidianSnap, setObsidianSnap] = useState<
    Readonly<AgentSnapshot<Record<string, unknown>>>
  >(() => obsidianAgent.snapshot())
  const [workbenchSnap, setWorkbenchSnap] = useState<
    Readonly<AgentSnapshot<Record<string, unknown>>>
  >(() => workbenchAgent.snapshot())

  const webMcpRef = useRef<WebMcpSurfaceHandle | null>(null)
  const [webMcpHost, setWebMcpHost] = useState<string>('memory-shim')
  const [registeredToolNames, setRegisteredToolNames] = useState<readonly string[]>([])
  const [consoleLog, setConsoleLog] = useState<readonly WebMcpExecutionReceipt[]>([])
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  // Diagnostic state
  const [diagTab, setDiagTab] = useState<DiagnosticTabId>('live-probe')
  const [probingLive, setProbingLive] = useState(false)
  const [liveReport, setLiveReport] = useState<Readonly<ReadinessReport> | null>(null)

  // Offline paste fields
  const [offlineTarget, setOfflineTarget] = useState(SAMPLE_PASSING_BUNDLE.targetLabel)
  const [offlineHtml, setOfflineHtml] = useState(SAMPLE_PASSING_BUNDLE.homepageHtml)
  const [offlineRobots, setOfflineRobots] = useState(SAMPLE_PASSING_BUNDLE.robotsTxt)
  const [offlineLlms, setOfflineLlms] = useState(SAMPLE_PASSING_BUNDLE.llmsTxt)
  const [offlineVary, setOfflineVary] = useState(SAMPLE_PASSING_BUNDLE.varyHeader)
  const [offlineMcpJson, setOfflineMcpJson] = useState(SAMPLE_PASSING_BUNDLE.mcpJson)
  const [offlineAgentCard, setOfflineAgentCard] = useState(
    SAMPLE_PASSING_BUNDLE.agentCardJson,
  )
  const [offlineRegistryJson, setOfflineRegistryJson] = useState(
    SAMPLE_PASSING_BUNDLE.registryJson,
  )
  const [offlineSkillMd, setOfflineSkillMd] = useState(
    SAMPLE_PASSING_BUNDLE.skillMd,
  )
  const [offlineReport, setOfflineReport] = useState<Readonly<ReadinessReport>>(() =>
    evaluateReadinessInput({
      targetLabel: SAMPLE_PASSING_BUNDLE.targetLabel,
      homepageHtml: SAMPLE_PASSING_BUNDLE.homepageHtml,
      robotsTxt: SAMPLE_PASSING_BUNDLE.robotsTxt,
      llmsTxt: SAMPLE_PASSING_BUNDLE.llmsTxt,
      markdownNegotiation: {
        supported: true,
        contentType: 'text/markdown; charset=utf-8',
        varyHeader: SAMPLE_PASSING_BUNDLE.varyHeader,
      },
      mcpServerCardJson: SAMPLE_PASSING_BUNDLE.mcpJson,
      agentCardJson: SAMPLE_PASSING_BUNDLE.agentCardJson,
      shadcnRegistryJson: SAMPLE_PASSING_BUNDLE.registryJson,
      agentSkillMd: SAMPLE_PASSING_BUNDLE.skillMd,
      webMcpDeclared: true,
    }),
  )

  // Subscribe to all 3 agents so snapshot JSON updates synchronously on UI click OR console call
  useEffect(() => {
    const unsub1 = flagshipAgent.subscribe((s) => setFlagshipSnap(s))
    const unsub2 = obsidianAgent.subscribe((s) => setObsidianSnap(s))
    const unsub3 = workbenchAgent.subscribe((s) => setWorkbenchSnap(s))
    return () => {
      unsub1()
      unsub2()
      unsub3()
    }
  }, [flagshipAgent, obsidianAgent, workbenchAgent])

  // Register unified W3C WebMCP tools (`document.modelContext ?? navigator.modelContext`)
  useEffect(() => {
    const allTools = [
      ...buildBlueprintFlagshipTools(flagshipAgent),
      ...buildObsidianLaunchTools(obsidianAgent),
      ...buildAutonomousWorkbenchTools(workbenchAgent),
    ]
    const handle = registerWebMcpSurface(allTools)
    webMcpRef.current = handle
    setWebMcpHost(handle.host)
    setRegisteredToolNames(handle.registeredTools)
    return () => {
      handle.dispose()
      webMcpRef.current = null
    }
  }, [flagshipAgent, obsidianAgent, workbenchAgent])

  const activeMeta =
    TEMPLATE_TABS.find((tab) => tab.id === activeTemplate) ?? TEMPLATE_TABS[0]

  const currentSnapshot =
    activeTemplate === 'flagship'
      ? flagshipSnap
      : activeTemplate === 'obsidian'
        ? obsidianSnap
        : workbenchSnap

  const copyText = useCallback(async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedKey(key)
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev))
      }, 1800)
    } catch {
      // Clipboard API unavailable in non-secure test contexts
    }
  }, [])

  const invokeConsoleTool = useCallback(
    async (toolName: string, args: Record<string, unknown>) => {
      const handle = webMcpRef.current
      if (!handle) return
      const receipt = await handle.invoke(toolName, args)
      setConsoleLog((prev) => [receipt, ...prev].slice(0, 8))
    },
    [],
  )

  const handleTemplateTabKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) {
      event.preventDefault()
      const next = tabRoving.handleKey(event.key)
      if (next.activeId) {
        const nextId = next.activeId as TemplateTabId
        setActiveTemplate(nextId)
        tabRefs.current[nextId]?.focus()
      }
    }
  }

  const runLiveProbe = useCallback(async () => {
    setProbingLive(true)
    try {
      const report = await probeOriginReadiness({
        baseUrl: '',
        targetLabel: 'https://www.frankx.ai (live same-origin probe)',
        webMcpDeclared: true,
        declaredWebMcpTools: registeredToolNames,
      })
      setLiveReport(report)
    } finally {
      setProbingLive(false)
    }
  }, [registeredToolNames])

  const runOfflineEvaluation = useCallback(
    (bundle?: typeof SAMPLE_PASSING_BUNDLE) => {
      const src = bundle ?? {
        targetLabel: offlineTarget,
        homepageHtml: offlineHtml,
        robotsTxt: offlineRobots,
        llmsTxt: offlineLlms,
        varyHeader: offlineVary,
        mcpJson: offlineMcpJson,
        agentCardJson: offlineAgentCard,
        registryJson: offlineRegistryJson,
        skillMd: offlineSkillMd,
      }
      if (bundle) {
        setOfflineTarget(bundle.targetLabel)
        setOfflineHtml(bundle.homepageHtml)
        setOfflineRobots(bundle.robotsTxt)
        setOfflineLlms(bundle.llmsTxt)
        setOfflineVary(bundle.varyHeader)
        setOfflineMcpJson(bundle.mcpJson)
        setOfflineAgentCard(bundle.agentCardJson)
        setOfflineRegistryJson(bundle.registryJson)
        setOfflineSkillMd(bundle.skillMd)
      }
      const hasMdSignal =
        /text\/markdown/i.test(src.homepageHtml) ||
        /\/api\/(?:md|homepage-markdown)\b/i.test(src.llmsTxt)
      const evaluated = evaluateReadinessInput({
        targetLabel: src.targetLabel,
        homepageHtml: src.homepageHtml,
        robotsTxt: src.robotsTxt,
        llmsTxt: src.llmsTxt,
        markdownNegotiation: {
          supported: hasMdSignal,
          contentType: hasMdSignal ? 'text/markdown; charset=utf-8' : undefined,
          varyHeader: src.varyHeader,
        },
        mcpServerCardJson: src.mcpJson,
        agentCardJson: src.agentCardJson,
        shadcnRegistryJson: src.registryJson,
        agentSkillMd: src.skillMd,
        webMcpDeclared: /modelContext/.test(src.homepageHtml),
      })
      setOfflineReport(evaluated)
    },
    [
      offlineAgentCard,
      offlineHtml,
      offlineLlms,
      offlineMcpJson,
      offlineRegistryJson,
      offlineRobots,
      offlineSkillMd,
      offlineTarget,
      offlineVary,
    ],
  )

  const displayedReport = diagTab === 'live-probe' ? liveReport : offlineReport

  const downloadStarterKit = useCallback(() => {
    const activeReport = displayedReport ?? offlineReport
    const starterBundle = {
      generatedAt: new Date().toISOString(),
      generator: 'https://www.frankx.ai/agent-ready',
      installCommands: {
        agentBridge: 'npx shadcn@latest add https://www.frankx.ai/r/agent-bridge.json',
        blueprintFlagship:
          'npx shadcn@latest add https://www.frankx.ai/r/agent-ready-flagship.json',
        obsidianLaunchStage:
          'npx shadcn@latest add https://www.frankx.ai/r/obsidian-funnel-stage.json',
        autonomousOrgWorkbench:
          'npx shadcn@latest add https://www.frankx.ai/r/sovereign-ops-workbench.json',
        agentSkills: 'npx skills add frankxai/claude-skills-library',
      },
      templates: {
        wellKnownMcpJson: {
          $schema:
            'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
          name: 'your-domain-mcp',
          version: '1.0.0',
          description:
            'Read-only MCP for site search, documentation, and public product metadata.',
          remotes: [{ type: 'streamable-http', url: 'https://example.com/api/mcp' }],
        },
        wellKnownAgentCardJson: {
          schema: 'agent.discovery.v1',
          name: 'Your Product',
          url: 'https://example.com',
          description: 'Public read-only discovery manifest and WebMCP capability list.',
          webMcp: {
            enabled: true,
            hostLookup: 'document.modelContext ?? navigator.modelContext',
            readOnlyTools: ['site_search_docs', 'site_read_pricing_summary'],
          },
          boundaries: {
            publicReadOnly: true,
            requiresHumanApprovalFor: ['payments', 'credentials', 'externalSends'],
          },
        },
        recommendedHeaders: {
          markdownRoute: {
            'Content-Type': 'text/markdown; charset=utf-8',
            Vary: 'Accept',
            'X-Content-Type-Options': 'nosniff',
          },
        },
      },
      latestDiagnosticReceipt: activeReport,
    }

    const blob = new Blob([JSON.stringify(starterBundle, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'agent-ready-starter-kit.json'
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
  }, [displayedReport, offlineReport])

  const stateIsFrozen = Object.isFrozen(currentSnapshot.state)

  return (
    <div className="space-y-16">
      {/* =====================================================================
          SECTION 1: 3-TEMPLATE INTERACTIVE SHOWCASE + LIVE WEBMCP CONSOLE
         ===================================================================== */}
      <section aria-labelledby="showcase-heading" className="space-y-6">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs text-emerald-300">
              Installable Next.js 16 + shadcn Registry v2 surfaces
            </p>
            <h2
              id="showcase-heading"
              className="mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl"
            >
              Test three agent-operable web surfaces in real time
            </h2>
          </div>

          {/* Accessible ARIA tablist with roving keyboard focus */}
          <div
            role="tablist"
            aria-label="Agent-ready template switcher"
            onKeyDown={handleTemplateTabKeyDown}
            className="inline-flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-1.5"
          >
            {TEMPLATE_TABS.map((tab) => {
              const selected = activeTemplate === tab.id
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el
                  }}
                  id={`tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => {
                    tabRoving.setActive(tab.id)
                    setActiveTemplate(tab.id)
                  }}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                    selected
                      ? 'bg-white text-zinc-950 shadow-sm'
                      : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Active template metadata & 1-command shadcn install bar */}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-medium text-white">{activeMeta.referenceNote}</p>
            <p className="mt-0.5 font-mono text-[11px] text-zinc-400">
              {activeMeta.paletteSummary}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <code className="overflow-x-auto rounded-lg border border-white/10 bg-black/60 px-3 py-2 font-mono text-xs text-emerald-300">
              {activeMeta.installCommand}
            </code>
            <button
              type="button"
              onClick={() => copyText(activeMeta.id, activeMeta.installCommand)}
              className="rounded-lg border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/15 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              {copiedKey === activeMeta.id ? 'Copied' : 'Copy CLI'}
            </button>
            <a
              href={`/r/${activeMeta.registrySlug}.json`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-white/10 px-3 py-2 font-mono text-xs text-zinc-300 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              View /r/{activeMeta.registrySlug}.json
            </a>
          </div>
        </div>

        {/* Rendered template panel */}
        <div
          id={`panel-${activeMeta.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${activeMeta.id}`}
        >
          {activeTemplate === 'flagship' && <BlueprintFlagship agent={flagshipAgent} />}
          {activeTemplate === 'obsidian' && <ObsidianLaunchStage agent={obsidianAgent} />}
          {activeTemplate === 'workbench' && (
            <AutonomousOrgWorkbench agent={workbenchAgent} />
          )}
        </div>

        {/* Embedded Live Agent State & W3C WebMCP Console */}
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-[#0d1016] p-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Live agent state &amp; W3C WebMCP console
                </h3>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Dispatching a WebMCP tool below mutates the active template through{' '}
                  <code className="font-mono text-zinc-200">createAgent.act()</code> and
                  emits a deep-frozen receipt.
                </p>
              </div>
              <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 font-mono text-[11px] text-cyan-200">
                host: {webMcpHost} · {registeredToolNames.length} tools
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {activeMeta.presetCalls.map((call) => (
                <button
                  key={call.label}
                  type="button"
                  onClick={() => invokeConsoleTool(call.tool, call.args)}
                  className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-left font-mono text-xs text-zinc-200 transition-colors hover:border-emerald-400/40 hover:bg-emerald-400/10 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <span className="block text-[11px] font-sans font-medium text-white">
                    {call.label}
                  </span>
                  <span className="text-[10px] text-emerald-300">
                    {call.tool}({JSON.stringify(call.args)})
                  </span>
                </button>
              ))}

              {/* Fail-closed security demonstration */}
              <button
                type="button"
                onClick={() =>
                  invokeConsoleTool('flagship_select_module', {
                    cookie: 'document.cookie',
                  })
                }
                className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-left font-mono text-xs text-rose-200 transition-colors hover:border-rose-400/50 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
              >
                <span className="block text-[11px] font-sans font-medium text-rose-100">
                  Test fail-closed cookie block
                </span>
                <span className="text-[10px] text-rose-300">
                  Expects POLICY_BLOCKED receipt
                </span>
              </button>
            </div>

            {/* Execution log */}
            <div className="rounded-xl border border-white/10 bg-black/60 p-3.5">
              <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
                <span>Recent WebMCP execution receipts</span>
                {consoleLog.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setConsoleLog([])}
                    className="text-zinc-400 underline hover:text-white"
                  >
                    Clear log
                  </button>
                )}
              </div>
              {consoleLog.length === 0 ? (
                <p className="mt-2 font-mono text-xs text-zinc-500">
                  Click any WebMCP action button above (or interact with the template) to
                  inspect live JSON-Schema validated receipts.
                </p>
              ) : (
                <ul className="mt-2.5 max-h-44 space-y-2 overflow-y-auto font-mono text-[11px]">
                  {consoleLog.map((entry, idx) => (
                    <li
                      key={`${entry.timestamp}-${idx}`}
                      className={`rounded-lg border p-2.5 ${
                        entry.ok
                          ? 'border-emerald-400/20 bg-emerald-950/20 text-emerald-200'
                          : 'border-rose-400/30 bg-rose-950/30 text-rose-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">
                          {entry.ok ? 'OK' : entry.code} · {entry.tool}
                        </span>
                        <span className="text-[10px] opacity-75">
                          {entry.timestamp.slice(11, 19)}Z
                        </span>
                      </div>
                      {entry.error ? (
                        <p className="mt-1 text-rose-300">{entry.error}</p>
                      ) : (
                        <p className="mt-1 truncate text-zinc-300">
                          {JSON.stringify(entry.data)}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Frozen JSON snapshot() pane */}
          <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-black/70 p-4 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-white">
                  agent.snapshot()
                </span>
                <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300">
                  deepFrozen: {String(stateIsFrozen)}
                </span>
              </div>
              <pre className="mt-3 max-h-64 overflow-auto rounded-lg border border-white/5 bg-[#07090d] p-3 font-mono text-[11px] leading-relaxed text-zinc-200">
                {JSON.stringify(currentSnapshot, null, 2)}
              </pre>
            </div>
            <p className="mt-3 font-mono text-[11px] text-zinc-400">
              Every call to <code className="text-zinc-200">state</code>,{' '}
              <code className="text-zinc-200">snapshot()</code>,{' '}
              <code className="text-zinc-200">query()</code>, and{' '}
              <code className="text-zinc-200">act()</code> returns a{' '}
              <code className="text-emerald-300">deepFreeze(structuredClone(...))</code>{' '}
              copy.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: 6-PILLAR AGENT-READY DIAGNOSTIC (LIVE PROBE + OFFLINE)
         ===================================================================== */}
      <section
        id="diagnostic"
        aria-labelledby="diagnostic-heading"
        className="scroll-mt-24 rounded-3xl border border-white/10 bg-white/[0.02] p-6 sm:p-8"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-cyan-300">
              Deterministic 0–100 readiness scorer · Pillar 6 safety lock
            </p>
            <h2
              id="diagnostic-heading"
              className="mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl"
            >
              Audit frankx.ai live or evaluate your own HTML &amp; manifests
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">
              Checks crawler rules, server-rendered semantic HTML,{' '}
              <code className="font-mono text-xs text-zinc-100">Vary: Accept</code>{' '}
              Markdown cache isolation, MCP &amp; RFC 9727 discovery manifests, shadcn
              Registry v2 items, and Pillar 6 payment/credential safety boundaries.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Diagnostic mode"
            className="inline-flex rounded-xl border border-white/10 bg-black/50 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={diagTab === 'live-probe'}
              onClick={() => setDiagTab('live-probe')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                diagTab === 'live-probe'
                  ? 'bg-cyan-400 text-slate-950'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              Run live probe on frankx.ai
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={diagTab === 'offline-audit'}
              onClick={() => setDiagTab('offline-audit')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                diagTab === 'offline-audit'
                  ? 'bg-cyan-400 text-slate-950'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              Evaluate your HTML &amp; manifests
            </button>
          </div>
        </div>

        {diagTab === 'live-probe' ? (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cyan-400/20 bg-cyan-950/15 p-5">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Same-origin HTTP discovery probe
                </h3>
                <p className="mt-1 text-xs text-zinc-300">
                  Fetches <code className="font-mono text-cyan-200">/llms.txt</code>,{' '}
                  <code className="font-mono text-cyan-200">/.well-known/api-catalog</code>
                  , <code className="font-mono text-cyan-200">/.well-known/mcp.json</code>,{' '}
                  <code className="font-mono text-cyan-200">/r/registry.json</code>,{' '}
                  <code className="font-mono text-cyan-200">
                    /.well-known/agent-skills/agent-ready-kit/SKILL.md
                  </code>
                  , and <code className="font-mono text-cyan-200">/.well-known/agent.json</code>{' '}
                  directly from this deployment.
                </p>
              </div>
              <button
                type="button"
                onClick={runLiveProbe}
                disabled={probingLive}
                className="rounded-xl bg-cyan-400 px-5 py-3 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-300 disabled:opacity-60 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                {probingLive ? 'Probing live endpoints...' : 'Run live probe on frankx.ai'}
              </button>
            </div>

            {!liveReport && (
              <p className="rounded-xl border border-white/10 bg-black/40 p-4 text-xs text-zinc-400">
                Click <strong className="text-white">Run live probe on frankx.ai</strong>{' '}
                to execute live HTTP requests against this origin and compute the 0–100
                6-pillar scorecard, or switch to{' '}
                <strong className="text-white">Evaluate your HTML &amp; manifests</strong>{' '}
                to test any site offline.
              </p>
            )}
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-zinc-300">
                Paste your raw homepage HTML, <code className="font-mono">robots.txt</code>,
                and optional discovery manifests (evaluated locally in your browser):
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => runOfflineEvaluation(SAMPLE_PASSING_BUNDLE)}
                  className="rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                  Load Grade-A sample
                </button>
                <button
                  type="button"
                  onClick={() => runOfflineEvaluation(SAMPLE_UNSAFE_PILLAR6_BUNDLE)}
                  className="rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  Load Pillar-6 safety override sample
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="block space-y-1.5 text-xs">
                <span className="font-medium text-zinc-300">Domain label</span>
                <input
                  type="text"
                  value={offlineTarget}
                  onChange={(e) => setOfflineTarget(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/60 px-3 py-2 font-mono text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
              </label>
              <label className="block space-y-1.5 text-xs">
                <span className="font-medium text-zinc-300">
                  Response Vary header (e.g. <code className="font-mono">Accept</code>)
                </span>
                <input
                  type="text"
                  value={offlineVary}
                  onChange={(e) => setOfflineVary(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/60 px-3 py-2 font-mono text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
              </label>
              <label className="block space-y-1.5 text-xs">
                <span className="font-medium text-zinc-300">
                  Server-rendered homepage HTML
                </span>
                <textarea
                  rows={5}
                  value={offlineHtml}
                  onChange={(e) => setOfflineHtml(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/60 p-3 font-mono text-[11px] text-zinc-200 focus:border-cyan-400 focus:outline-none"
                />
              </label>
              <label className="block space-y-1.5 text-xs">
                <span className="font-medium text-zinc-300">
                  /robots.txt &amp; /llms.txt
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <textarea
                    rows={5}
                    aria-label="robots.txt content"
                    value={offlineRobots}
                    onChange={(e) => setOfflineRobots(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/60 p-3 font-mono text-[11px] text-zinc-200 focus:border-cyan-400 focus:outline-none"
                  />
                  <textarea
                    rows={5}
                    aria-label="llms.txt content"
                    value={offlineLlms}
                    onChange={(e) => setOfflineLlms(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/60 p-3 font-mono text-[11px] text-zinc-200 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </label>
              <label className="block space-y-1.5 text-xs">
                <span className="font-medium text-zinc-300">
                  /.well-known/mcp.json (optional)
                </span>
                <textarea
                  rows={4}
                  value={offlineMcpJson}
                  onChange={(e) => setOfflineMcpJson(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/60 p-3 font-mono text-[11px] text-zinc-200 focus:border-cyan-400 focus:outline-none"
                />
              </label>
              <label className="block space-y-1.5 text-xs">
                <span className="font-medium text-zinc-300">
                  /.well-known/agent-card.json or agent.json (optional)
                </span>
                <textarea
                  rows={4}
                  value={offlineAgentCard}
                  onChange={(e) => setOfflineAgentCard(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/60 p-3 font-mono text-[11px] text-zinc-200 focus:border-cyan-400 focus:outline-none"
                />
              </label>
              <label className="block space-y-1.5 text-xs">
                <span className="font-medium text-zinc-300">
                  /r/registry.json (optional)
                </span>
                <textarea
                  rows={4}
                  value={offlineRegistryJson}
                  onChange={(e) => setOfflineRegistryJson(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/60 p-3 font-mono text-[11px] text-zinc-200 focus:border-cyan-400 focus:outline-none"
                />
              </label>
              <label className="block space-y-1.5 text-xs">
                <span className="font-medium text-zinc-300">
                  /.well-known/agent-skills/agent-ready-kit/SKILL.md (optional)
                </span>
                <textarea
                  rows={4}
                  value={offlineSkillMd}
                  onChange={(e) => setOfflineSkillMd(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/60 p-3 font-mono text-[11px] text-zinc-200 focus:border-cyan-400 focus:outline-none"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={() => runOfflineEvaluation()}
              className="rounded-xl bg-white px-5 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              Compute 6-pillar readiness report
            </button>
          </div>
        )}

        {/* Scorecard output */}
        {displayedReport && (
          <div className="mt-6 space-y-5 border-t border-white/10 pt-6">
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-black/60 p-5 sm:flex-row sm:items-center">
              <div>
                <p className="font-mono text-xs text-zinc-400">{displayedReport.target}</p>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <span className="text-3xl font-bold tabular-nums text-white">
                    {displayedReport.totalScore}
                    <span className="text-base font-normal text-zinc-400">/100</span>
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 font-mono text-xs font-semibold ${
                      displayedReport.grade === 'A'
                        ? 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/30'
                        : displayedReport.grade === 'B'
                          ? 'bg-cyan-400/15 text-cyan-300 border border-cyan-400/30'
                          : 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
                    }`}
                  >
                    Grade {displayedReport.grade} · {displayedReport.classification}
                  </span>
                </div>
                {displayedReport.safetyOverrideReason && (
                  <p className="mt-2 rounded-lg border border-amber-400/30 bg-amber-950/30 px-3 py-2 text-xs text-amber-200">
                    {displayedReport.safetyOverrideReason}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={downloadStarterKit}
                  className="rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                >
                  Download agent-ready-starter-kit.json
                </button>
                <Link
                  href="/waitlist?intent=agentic-web-os"
                  className="rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  Join the studio pack waitlist
                </Link>
              </div>
            </div>

            {/* 6 Pillars breakdown */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {displayedReport.pillars.map((pillar) => (
                <div
                  key={pillar.id}
                  className="rounded-2xl border border-white/10 bg-black/50 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-zinc-400">
                      Pillar {pillar.number}
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-emerald-300">
                      {pillar.score}/{pillar.maxScore}
                    </span>
                  </div>
                  <h4 className="mt-1 text-sm font-semibold text-white">{pillar.title}</h4>
                  <ul className="mt-3 space-y-2 border-t border-white/5 pt-3 text-xs">
                    {pillar.checks.map((chk) => (
                      <li key={chk.id} className="space-y-0.5">
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={
                              chk.passed ? 'text-zinc-200 font-medium' : 'text-amber-200 font-medium'
                            }
                          >
                            {chk.passed ? 'Pass' : 'Gap'} · {chk.label}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] text-zinc-400">
                            {chk.pointsEarned}/{chk.maxPoints}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-400">{chk.detail}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* =====================================================================
          SECTION 3: CLI INSTALL COMMANDS & OPEN REPOSITORIES
         ===================================================================== */}
      <section
        aria-labelledby="install-heading"
        className="rounded-3xl border border-white/10 bg-[#0d1016] p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <p className="font-mono text-xs text-emerald-300">
              Zero-lock-in installation · dependencies: []
            </p>
            <h2
              id="install-heading"
              className="text-2xl font-semibold tracking-tight text-white"
            >
              Install the runtime, skills, and templates in two commands
            </h2>
            <p className="text-sm leading-relaxed text-zinc-300">
              Every registry item ships plain TypeScript and React 19 source directly into
              your repository with zero external runtime packages. Read the full
              implementation specification in{' '}
              <Link
                href="/guides/agentic-web-architecture-2026"
                className="text-emerald-300 underline underline-offset-4 hover:text-emerald-200"
              >
                Agent-ready web design in 2026
              </Link>
              .
            </p>

            <div className="space-y-2.5">
              {[
                {
                  key: 'bridge',
                  label: '1. Install headless UI primitives & W3C WebMCP bridge',
                  cmd: 'npx shadcn@latest add https://www.frankx.ai/r/agent-bridge.json',
                },
                {
                  key: 'skills',
                  label: '2. Add the open agent skills catalog',
                  cmd: 'npx skills add frankxai/claude-skills-library',
                },
              ].map((row) => (
                <div
                  key={row.key}
                  className="rounded-xl border border-white/10 bg-black/60 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-zinc-300">{row.label}</span>
                    <button
                      type="button"
                      onClick={() => copyText(row.key, row.cmd)}
                      className="rounded-md border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                    >
                      {copiedKey === row.key ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <code className="mt-1.5 block overflow-x-auto font-mono text-xs text-emerald-300">
                    {row.cmd}
                  </code>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-6 lg:col-span-5">
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-white">
                Want the multi-page studio release?
              </h3>
              <p className="text-xs leading-relaxed text-zinc-300">
                The free shadcn registry items and{' '}
                <code className="font-mono text-zinc-100">SKILL.md</code> contract are live
                today. Join the launch list for the full Next.js 16 multi-route release kit
                with automated CI readiness checks.
              </p>
              <ul className="space-y-1.5 pt-1 text-xs text-zinc-300">
                <li>
                  • Open skills repo:{' '}
                  <a
                    href="https://github.com/frankxai/claude-skills-library"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-300 underline underline-offset-4 hover:text-emerald-200"
                  >
                    frankxai/claude-skills-library
                  </a>
                </li>
                <li>
                  • Design reference curation:{' '}
                  <a
                    href="https://github.com/frankxai/awesome-design-agent-skills"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-300 underline underline-offset-4 hover:text-emerald-200"
                  >
                    frankxai/awesome-design-agent-skills
                  </a>
                </li>
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/waitlist?intent=agentic-web-os"
                className="inline-flex flex-1 items-center justify-center rounded-xl bg-white px-5 py-3 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                Join the studio waitlist
              </Link>
              <button
                type="button"
                onClick={downloadStarterKit}
                className="rounded-xl border border-white/15 px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                Starter JSON
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default AgentReadyStudio
