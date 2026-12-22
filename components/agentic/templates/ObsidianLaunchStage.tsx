'use client'

import React, { useEffect, useMemo, useState } from 'react'
import {
  createAgent,
  createSelectionState,
  createTransition,
  type AgentActReceipt,
  type AgentInstance,
  type AgentSnapshot,
} from '@/lib/agent-bridge/ui-sdk-core'
import {
  registerWebMcpSurface,
  type WebMcpSurfaceTool,
} from '@/lib/agent-bridge/webmcp'

export type LaunchRole = 'founder' | 'product-engineer' | 'technical-lead'
export type LaunchTier = 'starter-kit' | 'team-edition' | 'architecture-review'

export interface ObsidianLaunchState extends Record<string, unknown> {
  selectedRole: LaunchRole
  selectedTier: LaunchTier
  waitlistPreviewArmed: boolean
}

const ROLES: readonly { id: LaunchRole; label: string; focus: string }[] = [
  {
    id: 'founder',
    label: 'Founder',
    focus: 'Clear product positioning, honest demand capture, and AI search citation readiness.',
  },
  {
    id: 'product-engineer',
    label: 'Product engineer',
    focus: 'Zero-dependency headless UI behaviors, Next.js 16 RSC boundaries, and shadcn registry installs.',
  },
  {
    id: 'technical-lead',
    label: 'Technical lead',
    focus: 'Fail-closed WebMCP policies, ETag-cached server cards, and deterministic test coverage.',
  },
]

const TIERS: readonly {
  id: LaunchTier
  title: string
  statusBadge: string
  summary: string
  deliverables: readonly string[]
}[] = [
  {
    id: 'starter-kit',
    title: 'Registry starter templates',
    statusBadge: 'Open today via /r/',
    summary:
      'Install the headless agent bridge and three Next.js 16 reference surfaces directly into your repository.',
    deliverables: [
      'Zero-dependency ui-sdk-core + WebMCP bridge',
      'MCP Server Card + RFC 9727 linkset patterns',
    ],
  },
  {
    id: 'team-edition',
    title: 'Agentic web studio pack',
    statusBadge: 'Pre-release waitlist',
    summary:
      'Expanded multi-page release kit with automated 6-pillar CI checks and Markdown route mirrors.',
    deliverables: [
      'Pre-release demand list — no payment collected today',
      'Includes full readiness test suite and migration guide',
    ],
  },
  {
    id: 'architecture-review',
    title: 'Guided domain audit',
    statusBadge: 'Waitlist intake',
    summary:
      'Structured readiness review across your live marketing site, docs hub, and public MCP surface.',
    deliverables: [
      '6-pillar diagnostic report with prioritized PR fixes',
      'Human-reviewed safety boundaries for public endpoints',
    ],
  },
]

const ROLE_IDS: readonly LaunchRole[] = [
  'founder',
  'product-engineer',
  'technical-lead',
]
const TIER_IDS: readonly LaunchTier[] = [
  'starter-kit',
  'team-edition',
  'architecture-review',
]

export interface CreateObsidianLaunchAgentOptions {
  initialUpdatedAt?: string
  clock?: () => string
}

export function createObsidianLaunchAgent(
  options?: CreateObsidianLaunchAgentOptions,
) {
  return createAgent({
    id: 'obsidian-launch-stage',
    version: '1.0.0',
    description:
      'Obsidian black-glass launch surface with selective brushed-metal headline and waitlist demand capture.',
    initialUpdatedAt: options?.initialUpdatedAt ?? '2026-12-14T00:00:00.000Z',
    ...(options?.clock ? { clock: options.clock } : {}),
    initialState: {
      selectedRole: 'founder' as LaunchRole,
      selectedTier: 'team-edition' as LaunchTier,
      waitlistPreviewArmed: false as boolean,
    } satisfies ObsidianLaunchState,
    allow: ({ action, args }) => {
      if (action === 'selectRole') {
        if (typeof args.role !== 'string' || !ROLE_IDS.includes(args.role as LaunchRole)) {
          return { allowed: false, reason: 'Invalid builder role selection.' }
        }
      }
      if (action === 'selectTier') {
        if (typeof args.tier !== 'string' || !TIER_IDS.includes(args.tier as LaunchTier)) {
          return { allowed: false, reason: 'Invalid release track selection.' }
        }
      }
      return true
    },
    actions: {
      selectRole: {
        description: 'Select the visitor role to tailor technical proof and release notes.',
        inputSchema: {
          type: 'object',
          required: ['role'],
          additionalProperties: false,
          properties: {
            role: { type: 'string', enum: ROLE_IDS },
          },
        },
        run: (state, args) =>
          createTransition(
            {
              ...state,
              selectedRole: args.role as LaunchRole,
            },
            { result: { selectedRole: args.role } },
          ),
      },
      selectTier: {
        description: 'Highlight one release tier in the spotlight offer panel.',
        inputSchema: {
          type: 'object',
          required: ['tier'],
          additionalProperties: false,
          properties: {
            tier: { type: 'string', enum: TIER_IDS },
          },
        },
        run: (state, args) =>
          createTransition(
            {
              ...state,
              selectedTier: args.tier as LaunchTier,
            },
            { result: { selectedTier: args.tier } },
          ),
      },
      prepareWaitlistIntent: {
        description:
          'Stage the waitlist intent attribution parameters without performing any payment or external submission.',
        inputSchema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            armed: { type: 'boolean' },
          },
        },
        run: (state, args) => {
          const armed =
            typeof args.armed === 'boolean' ? args.armed : !state.waitlistPreviewArmed
          return createTransition(
            {
              ...state,
              waitlistPreviewArmed: armed,
            },
            {
              result: {
                waitlistHref: `/waitlist?intent=agentic-web-os&source=${state.selectedRole}`,
                armed,
              },
            },
          )
        },
      },
    },
  })
}

export function buildObsidianLaunchTools(
  agent: AgentInstance<ObsidianLaunchState, any>,
): WebMcpSurfaceTool[] {
  return [
    {
      name: 'launch_select_role',
      description: 'Switch the visitor role lens on the Obsidian Launch Stage.',
      inputSchema: {
        type: 'object',
        required: ['role'],
        additionalProperties: false,
        properties: {
          role: { type: 'string', enum: ROLE_IDS },
        },
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        uiNavigationOnly: true,
      },
      execute: (args) => agent.act('selectRole', { role: args.role }),
    },
    {
      name: 'launch_select_tier',
      description: 'Focus a release track inside the #101630 spotlight offer panel.',
      inputSchema: {
        type: 'object',
        required: ['tier'],
        additionalProperties: false,
        properties: {
          tier: { type: 'string', enum: TIER_IDS },
        },
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        uiNavigationOnly: true,
      },
      execute: (args) => agent.act('selectTier', { tier: args.tier }),
    },
    {
      name: 'launch_read_offer_summary',
      description:
        'Read the current launch track, role lens, and waitlist destination. Never initiates checkout.',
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
        waitlistUrl: `/waitlist?intent=agentic-web-os`,
        checkoutOpen: false,
      }),
    },
  ]
}

export interface ObsidianLaunchStageProps {
  agent?: AgentInstance<ObsidianLaunchState, any>
  onReceipt?: (receipt: Readonly<AgentActReceipt<ObsidianLaunchState>>) => void
}

export function ObsidianLaunchStage({
  agent: externalAgent,
  onReceipt,
}: ObsidianLaunchStageProps) {
  const internalAgent = useMemo(() => createObsidianLaunchAgent(), [])
  const agent = externalAgent ?? internalAgent
  const roleSelector = useMemo(
    () =>
      createSelectionState<LaunchRole>({
        items: ROLE_IDS,
        initialSelected: ['founder'],
        multiple: false,
        required: true,
      }),
    [],
  )

  const [snapshot, setSnapshot] = useState<Readonly<AgentSnapshot<ObsidianLaunchState>>>(
    () => agent.snapshot(),
  )

  useEffect(() => {
    setSnapshot(agent.snapshot())
    return agent.subscribe((next) => {
      roleSelector.select(next.state.selectedRole)
      setSnapshot(next)
    })
  }, [agent, roleSelector])

  useEffect(() => {
    if (externalAgent) return undefined
    const handle = registerWebMcpSurface(buildObsidianLaunchTools(agent))
    return () => handle.dispose()
  }, [agent, externalAgent])

  const activeRole =
    ROLES.find((r) => r.id === snapshot.state.selectedRole) ?? ROLES[0]
  const activeTier =
    TIERS.find((t) => t.id === snapshot.state.selectedTier) ?? TIERS[1]

  const runAction = (action: string, args: Record<string, unknown> = {}) => {
    const receipt = agent.act(action, args)
    onReceipt?.(receipt)
  }

  return (
    <div
      className="rounded-2xl border border-white/10 bg-[#000000] p-6 text-[#e6e4df] sm:p-8"
      data-template="obsidian-funnel-stage"
    >
      {/* Top telemetry strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full bg-[#c8b993]"
          />
          <span className="font-mono text-xs tracking-tight text-[#e6e4df]/80">
            OBSIDIAN LAUNCH STAGE · #000000 / #e6e4df
          </span>
        </div>
        <span className="rounded-full border border-white/10 bg-[#0b0b0d] px-3 py-1 font-mono text-[11px] text-[#a7b3c4]">
          Waitlist-first demand capture · rev:{snapshot.revision}
        </span>
      </div>

      {/* Selective brushed-metal headline (110deg #a7b3c4 -> #c8b993) */}
      <div className="mt-6 max-w-2xl">
        <h3
          className="text-balance text-2xl font-semibold tracking-tight sm:text-4xl"
          style={{
            backgroundImage:
              'linear-gradient(110deg, #a7b3c4 0%, #e6e4df 48%, #c8b993 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            color: '#e6e4df',
          }}
        >
          Present a high-conviction product launch with honest waitlist attribution.
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-[#e6e4df]/70">
          Built on pure obsidian glass with double-shell specification cards and a dedicated
          spotlight offer panel. Agents can read availability and stage role attribution while
          every transaction boundary stays closed.
        </p>
      </div>

      {/* Role lens selector */}
      <div className="mt-6">
        <p className="font-mono text-[11px] text-[#a7b3c4]">Select your builder lens</p>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Builder role lens">
          {ROLES.map((role) => {
            const active = snapshot.state.selectedRole === role.id
            return (
              <button
                key={role.id}
                type="button"
                aria-pressed={active}
                onClick={() => runAction('selectRole', { role: role.id })}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8b993] ${
                  active
                    ? 'border border-[#c8b993]/60 bg-[#e6e4df] text-[#000000]'
                    : 'border border-white/10 bg-[#0b0b0d] text-[#e6e4df]/75 hover:border-white/25 hover:text-[#e6e4df]'
                }`}
              >
                {role.label}
              </button>
            )
          })}
        </div>
        <p className="mt-2.5 text-xs text-[#e6e4df]/65">{activeRole.focus}</p>
      </div>

      {/* Double-shell #0b0b0d cards + #101630 spotlight offer panel */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-7 lg:grid-cols-1">
          {TIERS.map((tier) => {
            const selected = snapshot.state.selectedTier === tier.id
            return (
              <div
                key={tier.id}
                className={`rounded-2xl border p-1.5 transition-colors ${
                  selected
                    ? 'border-[#c8b993]/50 bg-[#0b0b0d]'
                    : 'border-white/10 bg-[#0b0b0d] hover:border-white/20'
                }`}
              >
                <button
                  type="button"
                  onClick={() => runAction('selectTier', { tier: tier.id })}
                  aria-pressed={selected}
                  className="w-full rounded-xl border border-white/[0.06] bg-[#000000]/80 p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8b993]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#e6e4df]">{tier.title}</span>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-[#c8b993]">
                      {tier.statusBadge}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#e6e4df]/65">
                    {tier.summary}
                  </p>
                </button>
              </div>
            )
          })}
        </div>

        {/* #101630 spotlight offer panel */}
        <div
          className="flex flex-col justify-between rounded-2xl border border-[#a7b3c4]/25 p-6 lg:col-span-5"
          style={{ backgroundColor: '#101630' }}
        >
          <div>
            <div className="flex items-center justify-between font-mono text-[11px] text-[#a7b3c4]">
              <span>SPOTLIGHT RELEASE TRACK</span>
              <span>{activeTier.statusBadge}</span>
            </div>
            <h4 className="mt-3 text-lg font-semibold text-[#e6e4df]">{activeTier.title}</h4>
            <p className="mt-2 text-xs leading-relaxed text-[#e6e4df]/80">
              {activeTier.summary}
            </p>

            <ul className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs text-[#e6e4df]/85">
              {activeTier.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span aria-hidden="true" className="mt-1 h-1.5 w-1.5 rounded-full bg-[#c8b993]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 space-y-3 border-t border-white/10 pt-4">
            <div className="flex items-center justify-between font-mono text-[11px] text-[#a7b3c4]">
              <span>Attribution tag</span>
              <span>intent=agentic-web-os</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={`/waitlist?intent=agentic-web-os&source=${snapshot.state.selectedRole}`}
                className="inline-flex flex-1 items-center justify-center rounded-xl bg-[#e6e4df] px-4 py-2.5 text-xs font-semibold text-[#000000] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8b993]"
              >
                Join the release waitlist
              </a>
              <button
                type="button"
                onClick={() => runAction('prepareWaitlistIntent')}
                className="rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 font-mono text-[11px] text-[#e6e4df] transition-colors hover:border-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8b993]"
              >
                {snapshot.state.waitlistPreviewArmed ? 'Intent staged' : 'Stage intent'}
              </button>
            </div>
            <p className="text-[11px] text-[#a7b3c4]/80">
              Checkout is closed during preview. Joining records your role interest with zero charge.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ObsidianLaunchStage
