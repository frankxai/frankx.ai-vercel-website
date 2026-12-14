'use client'

import React, { useEffect, useMemo, useState } from 'react'
import {
  createAgent,
  createPopupState,
  createTransition,
  type AgentActReceipt,
  type AgentInstance,
  type AgentSnapshot,
} from '@/lib/agent-bridge/ui-sdk-core'
import {
  registerWebMcpSurface,
  type WebMcpSurfaceTool,
} from '@/lib/agent-bridge/webmcp'

export type FlagshipModuleId = 'discovery' | 'negotiation' | 'webmcp'

export interface BlueprintFlagshipState extends Record<string, unknown> {
  selectedModule: FlagshipModuleId
  blueprintRevealed: boolean
  specDrawerOpen: boolean
  activeEndpoint: string
}

const MODULES: readonly {
  id: FlagshipModuleId
  code: string
  title: string
  endpoint: string
  summary: string
  headerLine: string
  payloadPreview: string
}[] = [
  {
    id: 'discovery',
    code: 'SPEC-01',
    title: 'Protocol discovery card',
    endpoint: '/.well-known/mcp.json',
    summary:
      'Advertises read-only Streamable HTTP MCP tools and RFC 9727 API linksets with ETag caching.',
    headerLine: 'Content-Type: application/mcp-server-card+json; charset=utf-8',
    payloadPreview:
      '{ "name": "frankx-mcp", "remotes": [{ "type": "streamable-http", "url": "https://www.frankx.ai/api/mcp" }] }',
  },
  {
    id: 'negotiation',
    code: 'SPEC-02',
    title: 'Markdown content negotiation',
    endpoint: '/api/homepage-markdown',
    summary:
      'Serves clean Markdown for retrieval agents via /api/homepage-markdown and /llms.txt while keeping Vary: Accept set so CDN caches stay isolated.',
    headerLine: 'Content-Type: text/markdown; charset=utf-8 · Vary: Accept',
    payloadPreview:
      '# FrankX\\n\\nGET /api/homepage-markdown -> 200 text/markdown; charset=utf-8\\nGET /llms.txt -> 200 text/plain; charset=utf-8',
  },
  {
    id: 'webmcp',
    code: 'SPEC-03',
    title: 'W3C WebMCP browser contract',
    endpoint: 'document.modelContext',
    summary:
      'Registers typed UI navigation and read-only inspection tools with fail-closed argument validation.',
    headerLine: 'Host: document.modelContext ?? navigator.modelContext',
    payloadPreview:
      '{ "tool": "flagship_select_module", "readOnlyHint": false, "uiNavigationOnly": true }',
  },
]

const VALID_MODULES: readonly FlagshipModuleId[] = [
  'discovery',
  'negotiation',
  'webmcp',
]

export interface CreateBlueprintFlagshipAgentOptions {
  initialUpdatedAt?: string
  clock?: () => string
}

export function createBlueprintFlagshipAgent(
  options?: CreateBlueprintFlagshipAgentOptions,
) {
  return createAgent({
    id: 'blueprint-flagship',
    version: '1.0.0',
    description:
      'Light sculptural engineering flagship surface with folded-corner blueprint telemetry.',
    initialUpdatedAt: options?.initialUpdatedAt ?? '2026-12-14T00:00:00.000Z',
    ...(options?.clock ? { clock: options.clock } : {}),
    initialState: {
      selectedModule: 'discovery' as FlagshipModuleId,
      blueprintRevealed: true as boolean,
      specDrawerOpen: false as boolean,
      activeEndpoint: '/.well-known/mcp.json',
    } satisfies BlueprintFlagshipState,
    allow: ({ action, args }) => {
      if (action === 'selectModule') {
        const mod = args.moduleId
        if (typeof mod !== 'string' || !VALID_MODULES.includes(mod as FlagshipModuleId)) {
          return {
            allowed: false,
            reason: 'Module must be discovery, negotiation, or webmcp.',
          }
        }
      }
      return true
    },
    actions: {
      selectModule: {
        description: 'Focus one architectural specification module in the grid.',
        inputSchema: {
          type: 'object',
          required: ['moduleId'],
          additionalProperties: false,
          properties: {
            moduleId: {
              type: 'string',
              enum: VALID_MODULES,
            },
          },
        },
        run: (state, args) => {
          const nextId = args.moduleId as FlagshipModuleId
          const found = MODULES.find((m) => m.id === nextId) ?? MODULES[0]
          return createTransition(
            {
              ...state,
              selectedModule: found.id,
              activeEndpoint: found.endpoint,
            },
            { result: { selectedModule: found.id, endpoint: found.endpoint } },
          )
        },
      },
      toggleBlueprint: {
        description: 'Peel or close the 48px folded-corner blueprint telemetry overlay.',
        inputSchema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            open: { type: 'boolean' },
          },
        },
        run: (state, args) => {
          const nextOpen =
            typeof args.open === 'boolean' ? args.open : !state.blueprintRevealed
          return createTransition(
            {
              ...state,
              blueprintRevealed: nextOpen,
            },
            { result: { blueprintRevealed: nextOpen } },
          )
        },
      },
      setSpecDrawer: {
        description: 'Open or close the inline endpoint specification drawer.',
        inputSchema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            open: { type: 'boolean' },
          },
        },
        run: (state, args) => {
          const nextOpen =
            typeof args.open === 'boolean' ? args.open : !state.specDrawerOpen
          return createTransition(
            {
              ...state,
              specDrawerOpen: nextOpen,
            },
            { result: { specDrawerOpen: nextOpen } },
          )
        },
      },
    },
  })
}

export function buildBlueprintFlagshipTools(
  agent: AgentInstance<BlueprintFlagshipState, any>,
): WebMcpSurfaceTool[] {
  return [
    {
      name: 'flagship_select_module',
      description:
        'Select an architectural module (discovery, negotiation, or webmcp) on the Blueprint Flagship surface.',
      inputSchema: {
        type: 'object',
        required: ['moduleId'],
        additionalProperties: false,
        properties: {
          moduleId: {
            type: 'string',
            enum: VALID_MODULES,
          },
        },
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        uiNavigationOnly: true,
      },
      execute: (args) => agent.act('selectModule', { moduleId: args.moduleId }),
    },
    {
      name: 'flagship_toggle_blueprint',
      description: 'Toggle the folded-corner blueprint telemetry layer.',
      inputSchema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          open: { type: 'boolean' },
        },
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        uiNavigationOnly: true,
      },
      execute: (args) => agent.act('toggleBlueprint', args),
    },
    {
      name: 'flagship_read_endpoints',
      description: 'Read the active Blueprint Flagship snapshot and advertised protocol endpoints.',
      inputSchema: {
        type: 'object',
        additionalProperties: false,
        properties: {},
      },
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
      },
      execute: () => ({
        snapshot: agent.snapshot(),
        endpoints: [
          ...MODULES.map((m) => ({ id: m.id, endpoint: m.endpoint })),
          { id: 'llms-index', endpoint: '/llms.txt' },
        ],
      }),
    },
  ]
}

export interface BlueprintFlagshipProps {
  agent?: AgentInstance<BlueprintFlagshipState, any>
  onReceipt?: (receipt: Readonly<AgentActReceipt<BlueprintFlagshipState>>) => void
}

export function BlueprintFlagship({
  agent: externalAgent,
  onReceipt,
}: BlueprintFlagshipProps) {
  const internalAgent = useMemo(() => createBlueprintFlagshipAgent(), [])
  const agent = externalAgent ?? internalAgent
  const popup = useMemo(
    () => createPopupState({ id: 'flagship-spec-drawer', modal: false }),
    [],
  )

  const [snapshot, setSnapshot] = useState<Readonly<AgentSnapshot<BlueprintFlagshipState>>>(
    () => agent.snapshot(),
  )

  useEffect(() => {
    setSnapshot(agent.snapshot())
    return agent.subscribe((next) => {
      setSnapshot(next)
    })
  }, [agent])

  useEffect(() => {
    if (externalAgent) return undefined
    const handle = registerWebMcpSurface(buildBlueprintFlagshipTools(agent))
    return () => handle.dispose()
  }, [agent, externalAgent])

  const activeModule =
    MODULES.find((item) => item.id === snapshot.state.selectedModule) ?? MODULES[0]

  const runAction = (action: string, args: Record<string, unknown> = {}) => {
    const receipt = agent.act(action, args)
    if (action === 'setSpecDrawer') {
      if (receipt.state.specDrawerOpen) popup.open('flagship-drawer-btn')
      else popup.close('programmatic')
    }
    onReceipt?.(receipt)
  }

  const triggerProps = popup.getTriggerProps('flagship-drawer-btn')
  const contentProps = popup.getContentProps()

  return (
    <div
      className="relative overflow-hidden rounded-2xl bg-[#fafafa] text-[#171717] border-2 border-[#e6e6e6] shadow-sm"
      data-template="agent-ready-flagship"
    >
      {/* Signature 48px folded-corner blueprint reveal (#52aeff -> #0072f5) */}
      <button
        type="button"
        onClick={() => runAction('toggleBlueprint')}
        aria-pressed={snapshot.state.blueprintRevealed}
        aria-label="Toggle blueprint telemetry layer"
        title="Peel 48px blueprint corner"
        className="group absolute right-0 top-0 z-20 h-12 w-12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0072f5] focus-visible:ring-offset-2"
        style={{
          background: 'linear-gradient(135deg, #52aeff 0%, #0072f5 100%)',
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-0 w-0"
          style={{
            borderStyle: 'solid',
            borderWidth: '48px 48px 0 0',
            borderColor: '#ffffff transparent transparent transparent',
            filter: 'drop-shadow(1px 2px 2px rgba(0, 114, 245, 0.24))',
          }}
        />
        <span className="sr-only">Toggle blueprint telemetry</span>
      </button>

      {/* Top structural bar — 2px #e6e6e6 engineering frame */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#e6e6e6] bg-[#ffffff] px-5 py-3.5 pr-16">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 rounded-full bg-[#0072f5]"
          />
          <span className="font-mono text-xs font-semibold tracking-tight text-[#171717]">
            BLUEPRINT FLAGSHIP · NEXT.JS 16 + WEBMCP
          </span>
        </div>
        <div className="flex items-center gap-3 font-mono text-xs text-[#525252]">
          <span>rev:{snapshot.revision}</span>
          <span aria-hidden="true" className="text-[#d4d4d4]">
            |
          </span>
          <span>{snapshot.state.activeEndpoint}</span>
        </div>
      </div>

      {/* Hero architectural grid */}
      <div className="grid grid-cols-1 border-b-2 border-[#e6e6e6] lg:grid-cols-12">
        <div className="border-b-2 border-[#e6e6e6] bg-[#ffffff] p-6 sm:p-8 lg:col-span-7 lg:border-b-0 lg:border-r-2">
          <p className="font-mono text-xs font-medium text-[#0072f5]">
            Sculptural light engineering · #fafafa / #171717
          </p>
          <h3 className="mt-2.5 text-balance text-2xl font-semibold tracking-tight text-[#171717] sm:text-3xl">
            Ship one flagship surface that humans read fast and browser agents query cleanly.
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#525252]">
            Every section renders semantic HTML on the first HTTP packet while exposing typed
            read-only discovery endpoints and deterministic UI state actions underneath.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              {...triggerProps}
              aria-expanded={snapshot.state.specDrawerOpen}
              onClick={() => runAction('setSpecDrawer')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#171717] px-4 py-2.5 text-xs font-semibold text-[#ffffff] transition-colors hover:bg-[#2e2e2e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0072f5] focus-visible:ring-offset-2"
            >
              <span>
                {snapshot.state.specDrawerOpen
                  ? 'Hide active header contract'
                  : 'Inspect active header contract'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => runAction('toggleBlueprint')}
              className="inline-flex items-center gap-2 rounded-lg border-2 border-[#e6e6e6] bg-[#fafafa] px-4 py-2.5 text-xs font-semibold text-[#171717] transition-colors hover:border-[#0072f5] hover:text-[#0072f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0072f5] focus-visible:ring-offset-2"
            >
              <span>
                {snapshot.state.blueprintRevealed
                  ? 'Collapse blueprint layer'
                  : 'Reveal blueprint layer'}
              </span>
            </button>
          </div>

          <div
            {...contentProps}
            hidden={!snapshot.state.specDrawerOpen}
            className="mt-5 rounded-xl border-2 border-[#e6e6e6] bg-[#fafafa] p-4 font-mono text-xs text-[#171717]"
          >
            <div className="flex items-center justify-between text-[11px] text-[#525252]">
              <span>HTTP RESPONSE CONTRACT</span>
              <span>200 OK · ETag + CORS</span>
            </div>
            <p className="mt-2 font-semibold text-[#0072f5]">{activeModule.headerLine}</p>
            <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-lg bg-[#ffffff] p-3 text-[11px] text-[#171717] border border-[#e6e6e6]">
              {activeModule.payloadPreview}
            </pre>
          </div>
        </div>

        {/* Folded-corner blueprint reveal telemetry panel */}
        <div
          className="p-6 sm:p-8 lg:col-span-5"
          style={{
            background: snapshot.state.blueprintRevealed
              ? 'linear-gradient(155deg, #0072f5 0%, #0058c4 100%)'
              : '#fafafa',
            color: snapshot.state.blueprintRevealed ? '#ffffff' : '#171717',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold">
              {snapshot.state.blueprintRevealed
                ? 'BLUEPRINT TELEMETRY (REVEALED)'
                : 'SURFACE SUMMARY (FOLDED)'}
            </span>
            <span
              className={`rounded px-2 py-0.5 font-mono text-[11px] ${
                snapshot.state.blueprintRevealed
                  ? 'bg-white/15 text-white'
                  : 'bg-[#e6e6e6] text-[#171717]'
              }`}
            >
              {activeModule.code}
            </span>
          </div>

          <p
            className={`mt-3 text-sm font-medium ${
              snapshot.state.blueprintRevealed ? 'text-white' : 'text-[#171717]'
            }`}
          >
            {activeModule.title}
          </p>
          <p
            className={`mt-1.5 text-xs leading-relaxed ${
              snapshot.state.blueprintRevealed ? 'text-white/85' : 'text-[#525252]'
            }`}
          >
            {activeModule.summary}
          </p>

          <dl className="mt-5 grid grid-cols-2 gap-2.5 font-mono text-xs">
            <div
              className={`rounded-lg p-3 ${
                snapshot.state.blueprintRevealed
                  ? 'border border-white/20 bg-white/10'
                  : 'border-2 border-[#e6e6e6] bg-[#ffffff]'
              }`}
            >
              <dt className="text-[10px] opacity-75">ACTIVE ENDPOINT</dt>
              <dd className="mt-1 truncate font-semibold">{activeModule.endpoint}</dd>
            </div>
            <div
              className={`rounded-lg p-3 ${
                snapshot.state.blueprintRevealed
                  ? 'border border-white/20 bg-white/10'
                  : 'border-2 border-[#e6e6e6] bg-[#ffffff]'
              }`}
            >
              <dt className="text-[10px] opacity-75">SAFETY SCOPE</dt>
              <dd className="mt-1 font-semibold">Read-only + UI nav</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* 3-column structural 2px #e6e6e6 module selector */}
      <div className="grid grid-cols-1 divide-y-2 divide-[#e6e6e6] md:grid-cols-3 md:divide-x-2 md:divide-y-0">
        {MODULES.map((mod) => {
          const selected = snapshot.state.selectedModule === mod.id
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => runAction('selectModule', { moduleId: mod.id })}
              aria-pressed={selected}
              className={`p-5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0072f5] ${
                selected ? 'bg-[#ffffff]' : 'bg-[#fafafa] hover:bg-[#ffffff]'
              }`}
            >
              <div className="flex items-center justify-between font-mono text-xs">
                <span className={selected ? 'font-bold text-[#0072f5]' : 'text-[#525252]'}>
                  {mod.code}
                </span>
                <span
                  className={`h-2 w-2 rounded-full ${
                    selected ? 'bg-[#0072f5]' : 'bg-[#d4d4d4]'
                  }`}
                />
              </div>
              <p className="mt-2 text-sm font-semibold text-[#171717]">{mod.title}</p>
              <p className="mt-1 font-mono text-[11px] text-[#525252]">{mod.endpoint}</p>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default BlueprintFlagship
