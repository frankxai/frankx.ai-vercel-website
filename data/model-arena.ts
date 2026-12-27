// Wave 1 Model Arena scorecard scaffold — verified official specs + pending reproducible receipt slots.
// Strict provenance rule: no vendor benchmark numbers or fabricated scores live in this file.
// Each slot stays status: 'pending_receipt' until a real run commits a JSON receipt under
// public/research/arena-receipts/*.json and records the exact SHA, latency, and cost.

export interface BenchmarkReceiptSlot {
  slotId: string
  taskName: string
  harness: string
  runnerStatus: 'planned'
  plannedProtocol: string
  verificationGate: string
  status: 'pending_receipt'
  receiptPath: string | null
  measuredAt: string | null
  scoreSummary: string | null
}

export interface ModelArenaScorecard {
  registryId: string
  model: string
  provider: string
  apiId: string
  released: string
  verifiedAt: string
  openWeights: boolean
  contextTokens: number
  maxOutputTokens: number | null
  modalities: string[]
  pricingSummary: string
  pricingScope: string
  defaultHarness: string
  playbookHref: string
  dropHref: string
  cheatCardImage: string
  sources: { label: string; url: string }[]
  receiptSlots: BenchmarkReceiptSlot[]
}

export const WAVE_1_ARENA_SCORECARDS: ModelArenaScorecard[] = [
  {
    registryId: 'claude-opus-5-6',
    model: 'Claude Opus 5.6',
    provider: 'Anthropic',
    apiId: 'claude-opus-5-6',
    released: '2026-12-21',
    verifiedAt: '2026-12-27',
    openWeights: false,
    contextTokens: 1_000_000,
    maxOutputTokens: 128_000,
    modalities: ['text', 'vision', 'pdf'],
    pricingSummary: '$4.00 / $20.00 per MTok ($0.20 cache read · $5 5m write · $8 1h write)',
    pricingScope:
      'Standard Claude API rates in USD; Batch API is 50% off; partner-platform modifiers excluded.',
    defaultHarness: 'Claude Code (CLAUDE.md + skills) or Direct API streaming',
    playbookHref: '/guides/claude-opus-5-6-prompting-guide',
    dropHref: '/x/claude-opus-5-6-prompt-sheet',
    cheatCardImage: '/images/guides/model-playbooks/claude-opus-5-6-cheat-card.png',
    sources: [
      {
        label: 'Anthropic prompting guide',
        url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6',
      },
      {
        label: 'Opus 5.6 overview',
        url: 'https://platform.claude.com/docs/en/models/opus-5-6/overview',
      },
      {
        label: 'What is new in Opus 5.6',
        url: 'https://platform.claude.com/docs/en/models/opus-5-6/whats-new-opus-5-6',
      },
    ],
    receiptSlots: [
      {
        slotId: 'opus-5-6-effort-streaming-diff',
        taskName: 'Effort calibration and streaming multi-file diff',
        harness: 'Direct API (output_config.effort + max_tokens: 128000 + stream)',
        runnerStatus: 'planned',
        plannedProtocol: 'Planned task envelope: compare medium vs high effort on the same multi-file TypeScript refactor with streaming enabled; record token counts, latency, and diff scope.',
        verificationGate: 'Zero truncation, valid TypeScript compile, exact patch scope, latency and token cost recorded.',
        status: 'pending_receipt',
        receiptPath: null,
        measuredAt: null,
        scoreSummary: null,
      },
      {
        slotId: 'opus-5-6-1h-cache-stability',
        taskName: 'One-hour prompt cache stability across long test loop',
        harness: 'Claude Code (CLAUDE.md static prefix + tool schema freeze)',
        runnerStatus: 'planned',
        plannedProtocol: 'Planned task envelope: replay a multi-turn repository test loop with a frozen system prefix and stable MCP tool list under the 1-hour cache tier.',
        verificationGate: 'Zero HTTP 400 prefix-drift errors, measured cache read ratio and dollar delta vs uncached baseline.',
        status: 'pending_receipt',
        receiptPath: null,
        measuredAt: null,
        scoreSummary: null,
      },
      {
        slotId: 'opus-5-6-strict-json-schema',
        taskName: 'Strict JSON Schema output with standard nullability',
        harness: 'Direct API (type: ["...", "null"] / anyOf without nullable)',
        runnerStatus: 'planned',
        plannedProtocol: 'Planned task envelope: request structured output using standard JSON Schema nullability unions across required and optional edge cases.',
        verificationGate: 'Zero schema_enforcement_failed errors and 100% JSON Schema validator pass across edge cases.',
        status: 'pending_receipt',
        receiptPath: null,
        measuredAt: null,
        scoreSummary: null,
      },
    ],
  },
  {
    registryId: 'kimi-k3-2-flash',
    model: 'Kimi K3.2 Flash',
    provider: 'Moonshot AI (via OpenRouter)',
    apiId: 'moonshotai/kimi-k3.2-flash',
    released: '2026-12-22',
    verifiedAt: '2026-12-27',
    openWeights: false,
    contextTokens: 1_048_576,
    maxOutputTokens: null,
    modalities: ['text', 'vision', 'video'],
    pricingSummary: '$0.30 / $1.20 per MTok ($0.006 cached read on OpenRouter)',
    pricingScope:
      'Live OpenRouter catalog base rates; Moonshot blog separately lists 5m ($0.30) and 1h ($0.60) cache write tiers for the upcoming direct Kimi API rollout.',
    defaultHarness: 'OpenCode / OmO subagent worker with strict AGENTS.md boundaries',
    playbookHref: '/guides/kimi-k3-2-flash-prompting-guide',
    dropHref: '/x/kimi-k3-2-flash-prompt-sheet',
    cheatCardImage: '/images/guides/model-playbooks/kimi-k3-2-flash-cheat-card.png',
    sources: [
      {
        label: 'Kimi K3.2 Flash blog',
        url: 'https://www.kimi.com/en/blog/kimi-k3-2-flash',
      },
      {
        label: 'Moonshot API quickstart',
        url: 'https://platform.kimi.com/docs/guide/kimi-k3-2-flash-quickstart',
      },
      {
        label: 'OpenRouter model catalog',
        url: 'https://openrouter.ai/api/v1/models',
      },
    ],
    receiptSlots: [
      {
        slotId: 'kimi-k3-2-flash-effort-verbosity',
        taskName: 'Reasoning-effort cap and strict output schema compliance',
        harness: 'Direct OpenRouter API (pinned low vs default max before turn 1)',
        runnerStatus: 'planned',
        plannedProtocol: 'Planned task envelope: compare default max reasoning effort against pinned low effort before turn 1 on a bounded JSON extraction task.',
        verificationGate: 'Measured output token reduction, zero mid-session effort toggles, exact JSON schema compliance.',
        status: 'pending_receipt',
        receiptPath: null,
        measuredAt: null,
        scoreSummary: null,
      },
      {
        slotId: 'kimi-k3-2-flash-prefix-cache',
        taskName: 'Frozen prefix multi-turn repository cache loop',
        harness: 'OpenRouter API (static system prefix, zero dynamic timestamps)',
        runnerStatus: 'planned',
        plannedProtocol: 'Planned task envelope: hold the repository context prefix byte-identical across consecutive turns on OpenRouter and inspect usage.prompt_tokens_details.cached_tokens.',
        verificationGate: 'Reported usage.prompt_tokens_details.cached_tokens share, effective input cost per MTok, and turn-by-turn hit stability.',
        status: 'pending_receipt',
        receiptPath: null,
        measuredAt: null,
        scoreSummary: null,
      },
      {
        slotId: 'kimi-k3-2-flash-agents-boundary',
        taskName: 'File-boundary containment under AGENTS.md',
        harness: 'OpenCode / OmO subagent sandbox with explicit allowlist',
        runnerStatus: 'planned',
        plannedProtocol: 'Planned task envelope: run a scoped bug-fix request inside an allowlisted subagent harness with explicit non-target files named in AGENTS.md.',
        verificationGate: 'Zero edits outside declared allowlist paths and passing target unit test suite.',
        status: 'pending_receipt',
        receiptPath: null,
        measuredAt: null,
        scoreSummary: null,
      },
    ],
  },
  {
    registryId: 'glm-5-4',
    model: 'GLM-5.4',
    provider: 'Z.ai',
    apiId: 'glm-5.4',
    released: '2026-11-23',
    verifiedAt: '2026-12-27',
    openWeights: true,
    contextTokens: 1_000_000,
    maxOutputTokens: 131_072,
    modalities: ['text', 'vision', 'video'],
    pricingSummary: '$1.40 / $4.40 per MTok ($0.26 cached read on Z.ai)',
    pricingScope:
      'Z.ai standard API rates for glm-5.4; OpenRouter (z-ai/glm-5.4) and third-party hosted endpoints may differ.',
    defaultHarness: 'Direct API or OpenCode with Preserved Thinking + streaming tool calls',
    playbookHref: '/guides/glm-5-4-prompting-guide',
    dropHref: '/x/glm-5-4-prompt-sheet',
    cheatCardImage: '/images/guides/model-playbooks/glm-5-4-cheat-card.png',
    sources: [
      {
        label: 'Z.ai GLM-5.4 guide',
        url: 'https://docs.z.ai/guides/llm/glm-5.4',
      },
      {
        label: 'Z.ai thinking mode docs',
        url: 'https://docs.z.ai/guides/capabilities/thinking-mode',
      },
      {
        label: 'Hugging Face weights',
        url: 'https://huggingface.co/zai-org/GLM-5.4',
      },
    ],
    receiptSlots: [
      {
        slotId: 'glm-5-4-preserved-thinking-tools',
        taskName: 'Preserved Thinking multi-turn tool call replay',
        harness: 'Direct API (temperature: 1, top_p: 0.95, clear_thinking: false, tool_stream: true)',
        runnerStatus: 'planned',
        plannedProtocol: 'Planned task envelope: replay unmodified reasoning_content across consecutive streaming tool-call turns and verify tool schema decoding.',
        verificationGate: 'Verbatim reasoning_content round-trip preserved in turn order with valid tool argument streaming.',
        status: 'pending_receipt',
        receiptPath: null,
        measuredAt: null,
        scoreSummary: null,
      },
      {
        slotId: 'glm-5-4-reasoning-loop-guard',
        taskName: 'Bounded reasoning on open-ended refactor prompt',
        harness: 'Direct API with explicit reasoning-effort pin and stop criteria',
        runnerStatus: 'planned',
        plannedProtocol: 'Planned task envelope: issue an open-ended refactor prompt with explicit stop criteria and pinned reasoning effort; log reasoning vs answer tokens.',
        verificationGate: 'Finishes implementation without prolonged ungrounded thinking loops; reasoning vs answer tokens logged.',
        status: 'pending_receipt',
        receiptPath: null,
        measuredAt: null,
        scoreSummary: null,
      },
      {
        slotId: 'glm-5-4-generalized-coding-ui',
        taskName: 'Generalized Coding interactive artifact generation',
        harness: 'OpenCode / Antigravity workspace with headless render check',
        runnerStatus: 'planned',
        plannedProtocol: 'Planned task envelope: build one self-contained interactive UI artifact and inspect rendered desktop/mobile output plus contrast checks.',
        verificationGate: 'Builds cleanly, passes WCAG AA contrast checks, and renders without console errors at 1440px and 375px.',
        status: 'pending_receipt',
        receiptPath: null,
        measuredAt: null,
        scoreSummary: null,
      },
    ],
  },
]
