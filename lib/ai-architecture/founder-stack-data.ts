export type BusinessTypeId =
  | 'ai-saas'
  | 'game-studio'
  | 'creator-media'
  | 'sovereign-commissioning'
  | 'oss-devtools'
  | 'eval-lab'

export type FounderPhaseId = 'phase-0-bootstrap' | 'phase-1-credits' | 'phase-2-factory' | 'phase-3-scale'

export type FundingTrackId = 'bootstrapped-zero-eq' | 'partner-or-vc'

export interface BusinessArchetype {
  id: BusinessTypeId
  label: string
  headline: string
  primaryWorkloads: string[]
  agentRuntime: string
  templatesAndEngines: string[]
  monetizationPath: string
}

export interface PhaseSpec {
  id: FounderPhaseId
  label: string
  horizon: string
  objective: string
  paasMonthlyUsd: number
  creditYearOneMonthlyEur: number
  hetznerPermanentMonthlyEur: number
}

export interface CreditProgramSpec {
  id: string
  name: string
  tier: 'no-vc' | 'partner-oss' | 'vc-gated'
  valueLabel: string
  useFor: string
  cashTrap: string
}

export const BUSINESS_ARCHETYPES: BusinessArchetype[] = [
  {
    id: 'ai-saas',
    label: 'AI SaaS & Micro-Apps',
    headline: 'Next.js experience plane paired with Cloudflare Durable Objects and Supabase Postgres.',
    primaryWorkloads: ['SSR storefronts & auth', 'Stateful agent actors', 'Background webhook workflows'],
    agentRuntime: 'Cloudflare Agents + Single Remote Code-Mode MCP',
    templatesAndEngines: ['Next.js + Vercel Pro', 'Supabase Postgres + RLS', 'PostHog ($50k grant)'],
    monetizationPath: 'Recurring Pro seats and metered workflow add-ons on owned infra',
  },
  {
    id: 'game-studio',
    label: 'Software & Game Studio',
    headline: 'Hybrid WebGL/Capacitor/Tauri delivery with Cloudflare DO rooms and OVH Game Anti-DDoS UDP.',
    primaryWorkloads: ['2–16p WebSocket lobbies', 'Real-time 30–60Hz UDP arenas', 'Android/iOS/Desktop CI'],
    agentRuntime: 'Hermes Maker/Verifier workers + E2B coding microVMs',
    templatesAndEngines: ['Capacitor + Tauri v2 (Rust)', 'Godot 4 + Rust / Bevy wgpu', 'OVHcloud Game Dedicated (VAC)'],
    monetizationPath: 'Store/Steam releases + IAP + fail-closed offline-grace Pro licenses',
  },
  {
    id: 'creator-media',
    label: 'Creator Media & Video Engine',
    headline: 'Deterministic HyperFrames launch reels, ElevenLabs voice, and zero-egress R2 distribution.',
    primaryWorkloads: ['HTML-to-MP4 video rendering', 'Voice narration & SFX', 'Multi-viewport visual QA'],
    agentRuntime: 'Refero Design Lock + Playwright 375/768/1440px QA',
    templatesAndEngines: ['HyperFrames', 'ElevenLabs Grants (33M chars)', 'RunPod Serverless ($0 idle)'],
    monetizationPath: 'Digital templates, creator clubs, and transparent companion affiliates',
  },
  {
    id: 'sovereign-commissioning',
    label: 'B2B Sovereign Commissioning',
    headline: 'Deploy portable AI estates inside client-owned accounts—zero 3am multi-tenant MSP liability.',
    primaryWorkloads: ['Hardened Tailscale/Coolify boots', 'Client-owned MCP & Langfuse', 'GitOps PR eval retainers'],
    agentRuntime: 'OpenClaw (read_only + cap_drop ALL) + GitOps PR automation',
    templatesAndEngines: ['Ubuntu cloud-init + Tailscale', 'Coolify PaaS + Langfuse', 'Better Stack + Sentry'],
    monetizationPath: 'Fixed Commissioning (EUR 3.5k–15k) + GitOps Retainer (EUR 1.5k–5k/mo)',
  },
  {
    id: 'oss-devtools',
    label: 'OSS DevTools & Skills',
    headline: 'Zero-secret SKILL.md packs and benchmark harnesses that convert stars into grants and Pro tiers.',
    primaryWorkloads: ['Automated skill linters', 'Public interactive calculators', 'Cross-repo CI matrices'],
    agentRuntime: 'GitHub Actions + Self-Hosted Private Runner',
    templatesAndEngines: ['Vultr OSS ($500–$30k at 100+ stars)', 'Portable SKILL.md packs', 'Companion Affiliate Ledger'],
    monetizationPath: 'OSS star trust -> Pro IaC Packs + recurring observability/host affiliates',
  },
  {
    id: 'eval-lab',
    label: 'Applied AI & Eval Lab',
    headline: 'Self-hosted vLLM on Hetzner GEX44/GEX130 behind LiteLLM with full Langfuse trace attribution.',
    primaryWorkloads: ['Fixed-cost open-weight vLLM', 'Prompt regression benchmarks', 'Multi-provider latency tracking'],
    agentRuntime: 'LiteLLM Unified /v1/chat/completions + Langfuse Callbacks',
    templatesAndEngines: ['Hetzner GEX44 (20 GB) / GEX130 (48 GB)', 'Scaleway H100 / Apple MLX', 'Node OpenAI Benchmark CLI'],
    monetizationPath: 'Zero per-token markup on high-volume evals + enterprise advisory',
  },
]

export const FOUNDER_PHASES: PhaseSpec[] = [
  {
    id: 'phase-0-bootstrap',
    label: 'Phase 0: Solo Bootstrap',
    horizon: 'Weeks 1–2',
    objective: 'Ship fast on Vercel + Supabase + Cloudflare without overbuilding Kubernetes.',
    paasMonthlyUsd: 165,
    creditYearOneMonthlyEur: 45,
    hetznerPermanentMonthlyEur: 45,
  },
  {
    id: 'phase-1-credits',
    label: 'Phase 1: Credit-Funded Spine',
    horizon: 'Weeks 3–8',
    objective: 'Move CI runners, Langfuse, Better Stack, and 24/7 swarms onto non-dilutive Year-1 grants.',
    paasMonthlyUsd: 420,
    creditYearOneMonthlyEur: 45,
    hetznerPermanentMonthlyEur: 89,
  },
  {
    id: 'phase-2-factory',
    label: 'Phase 2: Parallel Factories',
    horizon: 'Months 2–6',
    objective: 'Run parallel E2B/Daytona sandboxes, Apple M4 CI signing, UDP games, and rendered visual QA.',
    paasMonthlyUsd: 890,
    creditYearOneMonthlyEur: 55,
    hetznerPermanentMonthlyEur: 148,
  },
  {
    id: 'phase-3-scale',
    label: 'Phase 3: Permanent Floor & Scale',
    horizon: 'Month 11+',
    objective: 'Exit expiring credits cleanly onto Hetzner EX44/AX52 + GEX GPU servers with zero rewrite.',
    paasMonthlyUsd: 1650,
    creditYearOneMonthlyEur: 148,
    hetznerPermanentMonthlyEur: 195,
  },
]

export const CREDIT_CATALOG: CreditProgramSpec[] = [
  {
    id: 'nvidia-inception',
    name: 'NVIDIA Inception',
    tier: 'no-vc',
    valueLabel: '0% equity master multiplier + hardware rebates',
    useFor: 'Apply #1 to unlock elevated partner credit caps (including Scaleway up to EUR 42k).',
    cashTrap: 'Third-party GPU marketplace add-ons fall outside standard member rebates.',
  },
  {
    id: 'ovhcloud-startup',
    name: 'OVHcloud Startup Program',
    tier: 'no-vc',
    valueLabel: 'EUR 10,000 to EUR 100,000 (12 mo)',
    useFor: 'EU bare-metal Coolify clusters, self-hosted CI/QA, and OVH Anti-DDoS Game UDP servers.',
    cashTrap: 'Keep Docker/Coolify definitions portable so Month-12 transition onto Hetzner takes <30 min.',
  },
  {
    id: 'upcloud-startup',
    name: 'UpCloud Startup Program',
    tier: 'no-vc',
    valueLabel: 'Up to EUR 25,000 / $25,000',
    useFor: 'Fast MaxIOPS NVMe compute and managed Postgres across European zones.',
    cashTrap: 'Clean up idle staging snapshots so grant balances stay focused on active production.',
  },
  {
    id: 'scaleway-startup',
    name: 'Scaleway Startup (w/ Inception)',
    tier: 'no-vc',
    valueLabel: 'EUR 1k -> EUR 36k (up to EUR 42k stacked)',
    useFor: 'Bare-metal Mac mini M4/M4 Pro (Xcode/Tauri/MLX), EU H100s, and EU Generative APIs.',
    cashTrap: 'Apple Mac bare-metal enforces a strict 24-hour minimum billing block per launch.',
  },
  {
    id: 'e2b-startups',
    name: 'E2B for Startups',
    tier: 'no-vc',
    valueLabel: '$20,000 sandboxes + Pro tier (<3 yrs)',
    useFor: '150ms Firecracker MicroVMs for parallel untrusted agent code execution.',
    cashTrap: 'Always terminate idle sandboxes inside try/finally blocks.',
  },
  {
    id: 'microsoft-startups',
    name: 'Microsoft for Startups',
    tier: 'no-vc',
    valueLabel: 'Milestone ladder up to $150,000',
    useFor: 'Azure OpenAI Standard / GlobalStandard token routing and Azure compute.',
    cashTrap: 'Avoid hourly ProvisionedManaged PTUs and third-party Marketplace models.',
  },
  {
    id: 'posthog-startups',
    name: 'PostHog for Startups',
    tier: 'no-vc',
    valueLabel: '$50,000 (12 mo, <2 yrs, <$5M raised)',
    useFor: 'Product analytics, session replay, feature flags, and pricing experiments.',
    cashTrap: 'Set sampling thresholds before 80% grant utilization.',
  },
  {
    id: 'aws-portfolio',
    name: 'AWS Activate Portfolio',
    tier: 'vc-gated',
    valueLabel: 'Up to $200,000 (Partner / VC Org ID)',
    useFor: 'Native Amazon Bedrock foundation models (Claude/Llama) + S3/EC2.',
    cashTrap: 'AWS Marketplace purchases are strictly excluded from Activate credits.',
  },
  {
    id: 'gcp-ai-track',
    name: 'Google Cloud AI Track',
    tier: 'vc-gated',
    valueLabel: 'Up to $350,000 over 2 years (Funded / Accelerator)',
    useFor: 'Gemini & Veo via Vertex AI ADC and GCP GPU compute.',
    cashTrap: 'Google AI Studio standalone API keys do not burn GCP startup credits.',
  },
  {
    id: 'vultr-oss',
    name: 'Vultr Open Source Grants',
    tier: 'partner-oss',
    valueLabel: '$500 to $30,000 (100+ GitHub stars)',
    useFor: 'Public OSS repo CI benchmarks, interactive demos, and GPU testbeds.',
    cashTrap: 'Restrict grant instances strictly to declared open-source project workloads.',
  },
]

export interface FounderRecommendation {
  archetype: BusinessArchetype
  phase: PhaseSpec
  fundingTrack: FundingTrackId
  recommendedCredits: CreditProgramSpec[]
  stackLayers: { layer: string; pick: string; reason: string }[]
  monthlySavingsUsdVsPaas: number
  hetznerPermanentMonthlyUsdApprox: number
  ninetyDayChecklist: string[]
}

export function computeFounderRecommendation({
  businessType,
  phaseId,
  fundingTrack,
}: {
  businessType: BusinessTypeId
  phaseId: FounderPhaseId
  fundingTrack: FundingTrackId
}): FounderRecommendation {
  const archetype = BUSINESS_ARCHETYPES.find((a) => a.id === businessType) ?? BUSINESS_ARCHETYPES[0]
  const phase = FOUNDER_PHASES.find((p) => p.id === phaseId) ?? FOUNDER_PHASES[1]

  const recommendedCredits = CREDIT_CATALOG.filter((c) => {
    if (c.tier === 'partner-oss') return businessType === 'oss-devtools'
    if (fundingTrack === 'bootstrapped-zero-eq') return c.tier === 'no-vc'
    return true
  })

  const isGame = businessType === 'game-studio'
  const isEval = businessType === 'eval-lab'

  const computeDeltaEur =
    isEval && phaseId !== 'phase-0-bootstrap'
      ? 140
      : isGame && (phaseId === 'phase-2-factory' || phaseId === 'phase-3-scale')
        ? 45
        : 0

  const effectivePhase: PhaseSpec = {
    ...phase,
    creditYearOneMonthlyEur:
      isEval && phaseId !== 'phase-0-bootstrap'
        ? phase.creditYearOneMonthlyEur + computeDeltaEur
        : phase.creditYearOneMonthlyEur,
    hetznerPermanentMonthlyEur: phase.hetznerPermanentMonthlyEur + computeDeltaEur,
  }

  const stackLayers = [
    {
      layer: 'Experience and storefronts',
      pick: 'Next.js on Vercel Pro ($20/mo) + Supabase Pro ($25/mo)',
      reason: 'Fastest SEO, edge delivery, relational Auth/RLS truth, and daily backups.',
    },
    {
      layer: 'Edge actors and zero-egress media',
      pick: 'Cloudflare Workers + Durable Objects (SQLite) + Vercel Blob / R2',
      reason: 'Persistent entity/game state without paying AWS egress; keep Workers AI off unless cash-budgeted.',
    },
    {
      layer: 'Always-on compute and GPU',
      pick: isGame
        ? 'OVHcloud Startup / Game Anti-DDoS (VAC) -> Hetzner EX44 floor'
        : isEval
          ? 'Hetzner GEX44 (20 GB) / GEX130 (48 GB) vLLM + LiteLLM'
          : 'OVHcloud / UpCloud Credits -> Hetzner EX44 (EUR 44/mo, 64 GB RAM)',
      reason: isGame
        ? 'VAC game profiles scrub volumetric UDP floods without null-routing live matches.'
        : '2x RAM/NVMe per euro with Tailscale SSH and zero hyperscaler lock-in.',
    },
    {
      layer: 'Agent runtimes and tool plane',
      pick: `${archetype.agentRuntime} via single POST /mcp gateway`,
      reason: 'Eliminates local stdio MCP sprawl while enforcing read-only sandboxes and Maker != Verifier gates.',
    },
    {
      layer: 'Observability and crash QA',
      pick: 'Better Stack (external uptime/logs) + Langfuse (self-hosted) + Sentry',
      reason: 'Out-of-band alerting when hosts freeze plus exact token/cost attribution per run.',
    },
  ]

  const EUR_TO_USD_ILLUSTRATIVE = 1.08
  const yearOneUsdApprox = Math.round(effectivePhase.creditYearOneMonthlyEur * EUR_TO_USD_ILLUSTRATIVE)
  const hetznerPermanentMonthlyUsdApprox = Math.round(
    effectivePhase.hetznerPermanentMonthlyEur * EUR_TO_USD_ILLUSTRATIVE,
  )
  const monthlySavingsUsdVsPaas = Math.max(0, effectivePhase.paasMonthlyUsd - yearOneUsdApprox)

  const ninetyDayChecklist = [
    'Day 1–3: Submit NVIDIA Inception (0% equity master key), Microsoft for Startups, OVHcloud Startup, and UpCloud Startup.',
    'Day 7: After Inception acceptance arrives, apply for Scaleway Startup (up to EUR 42k) and E2B ($20k microVMs).',
    'Day 14: Run $1 canary invoice check on every active AI/cloud SKU before routing production traffic.',
    `Month 2+: Run ${archetype.templatesAndEngines[0]} on portable Docker Compose/Coolify with Better Stack external monitoring.`,
    'Month 11: Execute 30-day Anti-Cliff check to drain expiring grants cleanly onto Hetzner EX44/AX52.',
  ]

  return {
    archetype,
    phase: effectivePhase,
    fundingTrack,
    recommendedCredits,
    stackLayers,
    monthlySavingsUsdVsPaas,
    hetznerPermanentMonthlyUsdApprox,
    ninetyDayChecklist,
  }
}
