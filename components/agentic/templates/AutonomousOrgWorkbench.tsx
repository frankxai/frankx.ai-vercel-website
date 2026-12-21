'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  createAgent,
  createRovingFocusState,
  createTransition,
  type AgentActReceipt,
  type AgentInstance,
  type AgentSnapshot,
} from '@/lib/agent-bridge/ui-sdk-core'
import {
  registerWebMcpSurface,
  type WebMcpSurfaceTool,
} from '@/lib/agent-bridge/webmcp'

export type WorkbenchDocId =
  | 'discovery-manifests'
  | 'content-negotiation'
  | 'webmcp-contracts'
  | 'safety-boundaries'

export type WorkbenchAudienceView = 'human-html' | 'agent-markdown'

export interface WorkbenchState extends Record<string, unknown> {
  activeDocId: WorkbenchDocId
  audienceView: WorkbenchAudienceView
  filterTag: 'all' | 'protocol' | 'security'
}

interface WorkbenchDoc {
  id: WorkbenchDocId
  title: string
  path: string
  tag: 'protocol' | 'security'
  summary: string
  humanSections: readonly { heading: string; body: string }[]
  markdownRaw: string
}

const WORKBENCH_DOCS: readonly WorkbenchDoc[] = [
  {
    id: 'discovery-manifests',
    title: 'Discovery manifests',
    path: '/docs/discovery-manifests',
    tag: 'protocol',
    summary:
      'Align /llms.txt, /.well-known/mcp.json, and RFC 9727 /.well-known/api-catalog so HTTP clients discover tools without scraping HTML.',
    humanSections: [
      {
        heading: 'Canonical endpoint map',
        body: 'Publish /.well-known/mcp.json with a description under 95 characters and a Streamable HTTP remote pointing to /api/mcp.',
      },
      {
        heading: 'Cache and ETag discipline',
        body: 'Emit strong SHA-256 ETags and Cache-Control: public, max-age=3600 so repeated agent lookups resolve in 304 Not Modified.',
      },
    ],
    markdownRaw: `---
title: Discovery manifests
canonical: https://www.frankx.ai/agent-ready
vary: Accept
---

# Discovery manifests

- \`/.well-known/mcp.json\` -> \`application/mcp-server-card+json\` (<= 95 char description)
- \`/.well-known/api-catalog\` -> \`application/linkset+json\` (RFC 9727)
- \`/.well-known/agent.json\` -> \`publicReadOnly: true\``,
  },
  {
    id: 'content-negotiation',
    title: 'Dual-audience Markdown',
    path: '/docs/content-negotiation',
    tag: 'protocol',
    summary:
      'Serve semantic HTML to browsers and clean Markdown to retrieval clients while preventing CDN cache collisions with Vary: Accept.',
    humanSections: [
      {
        heading: 'Why Vary: Accept is mandatory',
        body: 'When one URL can return either text/html or text/markdown based on request headers, omitting Vary: Accept causes edge caches to serve raw Markdown to human readers.',
      },
      {
        heading: 'Token budget reduction',
        body: 'Stripping navigation chrome and hydration scripts keeps technical documents compact and deterministic for coding agents.',
      },
    ],
    markdownRaw: `HTTP/1.1 200 OK
Content-Type: text/markdown; charset=utf-8
Vary: Accept
X-Content-Type-Options: nosniff

# Dual-audience Markdown

Always pair \`Accept: text/markdown\` negotiation with \`Vary: Accept\` so edge caches partition HTML and Markdown responses cleanly.`,
  },
  {
    id: 'webmcp-contracts',
    title: 'W3C WebMCP tool schemas',
    path: '/docs/webmcp-contracts',
    tag: 'protocol',
    summary:
      'Resolve document.modelContext ?? navigator.modelContext and validate JSON-Schema input types before running UI actions.',
    humanSections: [
      {
        heading: 'Spec-aligned context lookup',
        body: 'Check document.modelContext first per the W3C WebMCP specification, falling back cleanly to navigator.modelContext or a deterministic in-memory shim during SSR.',
      },
      {
        heading: 'Frozen state receipts',
        body: 'Wrap every state read, query result, and action receipt in structuredClone + recursive Object.freeze so callers cannot mutate nested state.',
      },
    ],
    markdownRaw: `# W3C WebMCP contract

\`\`\`ts
const mc = (document as any).modelContext ?? (navigator as any).modelContext
\`\`\`

Validate \`required\`, \`additionalProperties: false\`, and property types before invoking \`agent.act()\`.`,
  },
  {
    id: 'safety-boundaries',
    title: 'Fail-closed safety policy',
    path: '/docs/safety-boundaries',
    tag: 'security',
    summary:
      'Enforce Pillar 6 operational safety: block cookie/storage reads and keep all payment, credential, and external send operations human-confirmed.',
    humanSections: [
      {
        heading: 'Zero storage or credential access',
        body: 'Reject any WebMCP tool registration or runtime payload referencing document.cookie, localStorage, sessionStorage, indexedDB, or bearer secrets.',
      },
      {
        heading: 'Pillar 6 readiness lock',
        body: 'A domain cannot earn Grade A (Production agent-ready) unless Pillar 6 scores at least 7/10 with zero unsafe operability flags.',
      },
    ],
    markdownRaw: `# Fail-closed safety policy

- Public tools: \`readOnlyHint: true\` or \`uiNavigationOnly: true\`
- Blocked tokens: \`cookie\`, \`localStorage\`, \`sessionStorage\`, \`checkout\`, \`payment\`, \`billing\`
- Grade A threshold: Pillar 6 >= 7/10 and 0 unsafe flags`,
  },
]

const DOC_IDS: readonly WorkbenchDocId[] = WORKBENCH_DOCS.map((d) => d.id)
const VIEWS: readonly WorkbenchAudienceView[] = ['human-html', 'agent-markdown']
const TAGS: readonly ('all' | 'protocol' | 'security')[] = [
  'all',
  'protocol',
  'security',
]

function getVisibleDocsForTag(tag: WorkbenchState['filterTag']): readonly WorkbenchDoc[] {
  return WORKBENCH_DOCS.filter((doc) => tag === 'all' || doc.tag === tag)
}

export interface CreateAutonomousWorkbenchAgentOptions {
  initialUpdatedAt?: string
  clock?: () => string
}

export function createAutonomousWorkbenchAgent(
  options?: CreateAutonomousWorkbenchAgentOptions,
) {
  return createAgent({
    id: 'autonomous-org-workbench',
    version: '1.0.0',
    description:
      'Three-pane documentation and organizational knowledge workbench with dual-audience Markdown preview and live state inspector.',
    initialUpdatedAt: options?.initialUpdatedAt ?? '2026-12-14T00:00:00.000Z',
    ...(options?.clock ? { clock: options.clock } : {}),
    initialState: {
      activeDocId: 'discovery-manifests' as WorkbenchDocId,
      audienceView: 'human-html' as WorkbenchAudienceView,
      filterTag: 'all' as 'all' | 'protocol' | 'security',
    } satisfies WorkbenchState,
    allow: ({ action, args }) => {
      if (action === 'openDoc') {
        if (typeof args.docId !== 'string' || !DOC_IDS.includes(args.docId as WorkbenchDocId)) {
          return { allowed: false, reason: 'Unknown workbench document id.' }
        }
      }
      return true
    },
    actions: {
      openDoc: {
        description: 'Open a specification document in the center dual-audience canvas.',
        inputSchema: {
          type: 'object',
          required: ['docId'],
          additionalProperties: false,
          properties: {
            docId: { type: 'string', enum: DOC_IDS },
          },
        },
        run: (state, args) => {
          const nextDocId = args.docId as WorkbenchDocId
          const visibleUnderFilter = getVisibleDocsForTag(state.filterTag).some(
            (doc) => doc.id === nextDocId,
          )
          const nextFilterTag = visibleUnderFilter ? state.filterTag : 'all'
          return createTransition(
            {
              ...state,
              activeDocId: nextDocId,
              filterTag: nextFilterTag,
            },
            { result: { activeDocId: nextDocId, filterTag: nextFilterTag } },
          )
        },
      },
      setAudienceView: {
        description:
          'Switch between rendered human HTML view and negotiated Accept: text/markdown view.',
        inputSchema: {
          type: 'object',
          required: ['view'],
          additionalProperties: false,
          properties: {
            view: { type: 'string', enum: VIEWS },
          },
        },
        run: (state, args) =>
          createTransition(
            {
              ...state,
              audienceView: args.view as WorkbenchAudienceView,
            },
            { result: { audienceView: args.view } },
          ),
      },
      setFilterTag: {
        description: 'Filter the left knowledge tree by category tag.',
        inputSchema: {
          type: 'object',
          required: ['tag'],
          additionalProperties: false,
          properties: {
            tag: { type: 'string', enum: TAGS },
          },
        },
        run: (state, args) => {
          const nextTag = args.tag as 'all' | 'protocol' | 'security'
          const matching = getVisibleDocsForTag(nextTag)
          const nextActive = matching.some((d) => d.id === state.activeDocId)
            ? state.activeDocId
            : (matching[0]?.id ?? state.activeDocId)
          return createTransition(
            {
              ...state,
              filterTag: nextTag,
              activeDocId: nextActive,
            },
            { result: { filterTag: nextTag, activeDocId: nextActive } },
          )
        },
      },
    },
  })
}

export function buildAutonomousWorkbenchTools(
  agent: AgentInstance<WorkbenchState, any>,
): WebMcpSurfaceTool[] {
  return [
    {
      name: 'workbench_open_doc',
      description: 'Open a document node in the Autonomous Docs & Org Workbench.',
      inputSchema: {
        type: 'object',
        required: ['docId'],
        additionalProperties: false,
        properties: {
          docId: { type: 'string', enum: DOC_IDS },
        },
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        uiNavigationOnly: true,
      },
      execute: (args) => agent.act('openDoc', { docId: args.docId }),
    },
    {
      name: 'workbench_set_format',
      description: 'Toggle the center document pane between human-html and agent-markdown.',
      inputSchema: {
        type: 'object',
        required: ['view'],
        additionalProperties: false,
        properties: {
          view: { type: 'string', enum: VIEWS },
        },
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        uiNavigationOnly: true,
      },
      execute: (args) => agent.act('setAudienceView', { view: args.view }),
    },
    {
      name: 'workbench_read_markdown',
      description: 'Read the active document in raw Markdown representation.',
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
      execute: () => {
        const snap = agent.snapshot()
        const doc =
          WORKBENCH_DOCS.find((d) => d.id === snap.state.activeDocId) ?? WORKBENCH_DOCS[0]
        return {
          path: doc.path,
          vary: 'Accept',
          contentType: 'text/markdown; charset=utf-8',
          markdown: doc.markdownRaw,
        }
      },
    },
  ]
}

export interface AutonomousOrgWorkbenchProps {
  agent?: AgentInstance<WorkbenchState, any>
  onReceipt?: (receipt: Readonly<AgentActReceipt<WorkbenchState>>) => void
}

export function AutonomousOrgWorkbench({
  agent: externalAgent,
  onReceipt,
}: AutonomousOrgWorkbenchProps) {
  const internalAgent = useMemo(() => createAutonomousWorkbenchAgent(), [])
  const agent = externalAgent ?? internalAgent
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const [snapshot, setSnapshot] = useState<Readonly<AgentSnapshot<WorkbenchState>>>(
    () => agent.snapshot(),
  )
  const [lastReceipt, setLastReceipt] = useState<Readonly<
    AgentActReceipt<WorkbenchState>
  > | null>(null)

  const visibleDocs = useMemo(
    () => getVisibleDocsForTag(snapshot.state.filterTag),
    [snapshot.state.filterTag],
  )
  const visibleDocIds = useMemo(
    () => visibleDocs.map((doc) => doc.id),
    [visibleDocs],
  )
  const visibleDocIdsKey = visibleDocIds.join('|')

  const roving = useMemo(
    () =>
      createRovingFocusState({
        items: visibleDocIds,
        initialActiveId: visibleDocIds.includes(snapshot.state.activeDocId)
          ? snapshot.state.activeDocId
          : visibleDocIds[0],
        orientation: 'vertical',
        loop: true,
      }),
    // Recreate roving focus state whenever the filtered visibleDocIds list changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [visibleDocIdsKey],
  )

  useEffect(() => {
    const syncSnapshot = (next: Readonly<AgentSnapshot<WorkbenchState>>) => {
      roving.setActive(next.state.activeDocId)
      setSnapshot(next)
    }

    syncSnapshot(agent.snapshot())
    return agent.subscribe(syncSnapshot)
  }, [agent, roving])

  useEffect(() => {
    if (externalAgent) return undefined
    const handle = registerWebMcpSurface(buildAutonomousWorkbenchTools(agent))
    return () => handle.dispose()
  }, [agent, externalAgent])

  const activeDoc =
    visibleDocs.find((doc) => doc.id === snapshot.state.activeDocId) ??
    visibleDocs[0] ??
    WORKBENCH_DOCS[0]

  const runAction = (action: string, args: Record<string, unknown> = {}) => {
    const receipt = agent.act(action, args)
    setLastReceipt(receipt)
    onReceipt?.(receipt)
  }

  const handleTreeKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault()
      const nextRoving = roving.handleKey(event.key)
      if (nextRoving.activeId) {
        runAction('openDoc', { docId: nextRoving.activeId })
        itemRefs.current[nextRoving.activeId]?.focus()
      }
    }
  }

  return (
    <div
      className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d1017] text-slate-100"
      data-template="sovereign-ops-workbench"
    >
      {/* Top workbench bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#111622] px-5 py-3">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full bg-cyan-400"
          />
          <span className="font-mono text-xs font-semibold text-slate-200">
            AUTONOMOUS DOCS &amp; ORG WORKBENCH · 3-PANE CONSOLE
          </span>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
          <span>Vary: Accept</span>
          <span aria-hidden="true">·</span>
          <span>rev:{snapshot.revision}</span>
        </div>
      </div>

      {/* 3-pane workbench layout */}
      <div className="grid grid-cols-1 divide-y divide-white/10 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Pane 1: Roving-focus knowledge tree */}
        <div className="p-4 lg:col-span-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-medium text-slate-400">
              Knowledge tree
            </span>
            <div className="flex gap-1">
              {TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => runAction('setFilterTag', { tag })}
                  aria-pressed={snapshot.state.filterTag === tag}
                  className={`rounded px-2 py-0.5 font-mono text-[10px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    snapshot.state.filterTag === tag
                      ? 'bg-cyan-400/20 text-cyan-200'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div
            role="listbox"
            aria-label="Architecture specification tree"
            onKeyDown={handleTreeKeyDown}
            className="mt-3 space-y-1.5"
          >
            {visibleDocs.map((doc) => {
              const isSelected = snapshot.state.activeDocId === doc.id
              const rovingProps = roving.getItemProps(doc.id)
              return (
                <button
                  key={doc.id}
                  ref={(el) => {
                    itemRefs.current[doc.id] = el
                  }}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  tabIndex={rovingProps.tabIndex}
                  onClick={() => runAction('openDoc', { docId: doc.id })}
                  className={`w-full rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    isSelected
                      ? 'border-cyan-400/40 bg-cyan-400/10 text-white'
                      : 'border-transparent bg-white/[0.02] text-slate-300 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
                    <span>{doc.path}</span>
                    <span className="text-cyan-300">{doc.tag}</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold">{doc.title}</p>
                </button>
              )
            })}
          </div>
          <p className="mt-3 font-mono text-[10px] text-slate-400">
            Tip: focus an item and use Up/Down arrow keys (`createRovingFocusState`).
          </p>
        </div>

        {/* Pane 2: Dual-audience Markdown canvas */}
        <div className="p-5 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div>
              <p className="font-mono text-[11px] text-cyan-300">{activeDoc.path}</p>
              <h3 className="text-lg font-semibold text-white">{activeDoc.title}</h3>
            </div>
            <div
              className="inline-flex rounded-lg border border-white/10 bg-black/40 p-0.5"
              role="group"
              aria-label="Audience representation toggle"
            >
              <button
                type="button"
                aria-pressed={snapshot.state.audienceView === 'human-html'}
                onClick={() => runAction('setAudienceView', { view: 'human-html' })}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  snapshot.state.audienceView === 'human-html'
                    ? 'bg-white text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Human HTML
              </button>
              <button
                type="button"
                aria-pressed={snapshot.state.audienceView === 'agent-markdown'}
                onClick={() => runAction('setAudienceView', { view: 'agent-markdown' })}
                className={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  snapshot.state.audienceView === 'agent-markdown'
                    ? 'bg-cyan-400 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                text/markdown
              </button>
            </div>
          </div>

          {snapshot.state.audienceView === 'human-html' ? (
            <div className="mt-4 space-y-4">
              <p className="text-xs leading-relaxed text-slate-300">{activeDoc.summary}</p>
              {activeDoc.humanSections.map((sec) => (
                <div
                  key={sec.heading}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <h4 className="text-xs font-semibold text-white">{sec.heading}</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{sec.body}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-cyan-300">
                <span>Accept: text/markdown</span>
                <span>Vary: Accept</span>
              </div>
              <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl border border-cyan-400/25 bg-black/60 p-4 font-mono text-xs leading-relaxed text-cyan-100">
                {activeDoc.markdownRaw}
              </pre>
            </div>
          )}
        </div>

        {/* Pane 3: Live createAgent snapshot() & act() inspector */}
        <div className="bg-[#090c12] p-4 lg:col-span-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-semibold text-emerald-300">
              Frozen snapshot() inspector
            </span>
            <span className="rounded bg-emerald-400/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
              Object.isFrozen: true
            </span>
          </div>

          <pre className="mt-3 max-h-48 overflow-auto rounded-xl border border-white/10 bg-black/70 p-3 font-mono text-[11px] leading-relaxed text-slate-200">
            {JSON.stringify(
              {
                id: snapshot.id,
                revision: snapshot.revision,
                state: snapshot.state,
              },
              null,
              2,
            )}
          </pre>

          <div className="mt-3">
            <span className="font-mono text-[11px] text-slate-400">
              Quick deterministic act() calls
            </span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() =>
                  runAction('setAudienceView', {
                    view:
                      snapshot.state.audienceView === 'human-html'
                        ? 'agent-markdown'
                        : 'human-html',
                  })
                }
                className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] text-slate-200 hover:border-cyan-400/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                act(&quot;setAudienceView&quot;)
              </button>
              <button
                type="button"
                onClick={() => runAction('openDoc', { docId: 'safety-boundaries' })}
                className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] text-slate-200 hover:border-cyan-400/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                act(&quot;openDoc&quot;, safety)
              </button>
            </div>
          </div>

          {lastReceipt && (
            <div className="mt-3 rounded-xl border border-emerald-400/20 bg-emerald-950/20 p-3 font-mono text-[11px]">
              <div className="flex items-center justify-between text-emerald-300">
                <span>Last receipt · ok:{String(lastReceipt.ok)}</span>
                <span>rev:{lastReceipt.revision}</span>
              </div>
              <p className="mt-1 truncate text-slate-300">
                action: {lastReceipt.action}({JSON.stringify(lastReceipt.args)})
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AutonomousOrgWorkbench
