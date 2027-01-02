/**
 * Data for /ai-ops: the six layers, three architecture profiles and the readiness checklist.
 * The page and the workbench both read this file. Labs, tools and protocols are named without
 * versions or prices, which change faster than this page does.
 */

export type LayerId = 'routing' | 'runtime' | 'harness' | 'memory' | 'evals' | 'cost'

export interface StackLayer {
  id: LayerId
  number: number
  name: string
  job: string
  tools: string[]
  /** The decision in this layer that is expensive to undo later. */
  reversal: string
  /** The observable check that the layer works. */
  check: string
}

export const STACK_LAYERS: readonly StackLayer[] = [
  {
    id: 'routing',
    number: 1,
    name: 'Frontier model routing',
    job: 'Send each call to the model that fits the task, the cost ceiling and the data boundary.',
    tools: ['Anthropic', 'OpenAI', 'Google Gemini', 'xAI', 'DeepSeek', 'Z.ai', 'Moonshot'],
    reversal: 'Prompts and tool schemas tuned to one lab. Re-tuning them during an outage or a price change takes weeks.',
    check: 'The same eval set passes on a second lab before any route changes.',
  },
  {
    id: 'runtime',
    number: 2,
    name: 'Multi-cloud and edge runtime',
    job: 'Run the agent close to its users and its data, on compute you can leave.',
    tools: [
      'Cloudflare Workers, R2, D1, Vectorize',
      'Vercel AI SDK',
      'Google Cloud Vertex AI',
      'Amazon Bedrock',
      'Microsoft Foundry',
      'Modal',
      'Railway',
    ],
    reversal: 'State kept only in one platform’s proprietary store, with no export path you have run.',
    check: 'p95 latency per route, measured from the user’s region, and one restore from an export.',
  },
  {
    id: 'harness',
    number: 3,
    name: 'Agent harnesses and protocols',
    job: 'Give the model tools, permissions and other agents to work with, through open interfaces.',
    tools: ['MCP', 'A2A', 'WebMCP', 'Claude Code', 'Codex', 'Antigravity', 'OpenCode', 'Starlight Kernel'],
    reversal: 'Tools written against one harness’s plugin format, so changing harness means rewriting them.',
    check: 'Every tool is reachable over MCP and states its input schema, its permission and how it fails.',
  },
  {
    id: 'memory',
    number: 4,
    name: 'STELLAR context and memory',
    job: 'Decide what the agent knows on each call, and keep a record of it.',
    tools: ['AGENTS.md and CLAUDE.md', 'Markdown vault with BM25', 'Vector index as a projection', 'SHA-256 packet hash'],
    reversal: 'A hosted memory service holding the only copy, and stored facts with no privacy class.',
    check: 'The packet for a call can be recompiled on a second machine and gives the same hash.',
  },
  {
    id: 'evals',
    number: 5,
    name: 'Evals and cross-vendor verification',
    job: 'Find out whether a change helped before users do.',
    tools: ['promptfoo', 'Deterministic checks in CI', 'Reviewer from a different lab than the maker'],
    reversal: 'Shipping without a stored baseline. Later changes cannot be judged against anything.',
    check: 'Deterministic checks run first, and consequential output is reviewed by a model from another lab.',
  },
  {
    id: 'cost',
    number: 6,
    name: 'Observability and hard cost caps',
    job: 'See every call and stop a run that is spending more than it was allowed.',
    tools: ['OpenTelemetry traces', 'Langfuse', 'Cloudflare AI Gateway', 'Vercel AI Gateway', 'Provider spend limits'],
    reversal: 'Usage-priced agent loops with an alert and no stop.',
    check: 'A run that reaches its cap halts and reports it. Nobody learns about it from the invoice.',
  },
]

// ------------------------------------------------------------------ architecture profiles

export type ProfileId = 'startup' | 'mid-market' | 'sovereign-hybrid'

export interface ArchitectureProfile {
  id: ProfileId
  label: string
  fits: string
  layers: Record<LayerId, string>
  commands: { label: string; command: string }[]
}

export const ARCHITECTURE_PROFILES: readonly ArchitectureProfile[] = [
  {
    id: 'startup',
    label: 'Startup',
    fits: 'One to ten people, no platform team, and a product that has to ship this quarter.',
    layers: {
      routing: 'One primary lab and one tested fallback, both behind the Vercel AI SDK provider interface.',
      runtime: 'Cloudflare Workers, with D1 for state, R2 for files and Vectorize for search. No servers to patch.',
      harness: 'Claude Code or Codex in the repository, with your own tools exposed over MCP.',
      memory: 'An AGENTS.md spine under 8 KiB and a Markdown vault kept in the repository.',
      evals: 'promptfoo with twenty cases taken from real failures, run before each prompt change.',
      cost: 'A monthly spend limit at each provider and a token ceiling on every run.',
    },
    commands: [
      { label: 'Scaffold the edge runtime', command: 'npm create cloudflare@latest -- my-agent' },
      { label: 'Add model routing', command: 'npm install ai @ai-sdk/anthropic @ai-sdk/openai' },
      { label: 'Start the eval set', command: 'npx promptfoo@latest init' },
    ],
  },
  {
    id: 'mid-market',
    label: 'Mid-market',
    fits: 'Several teams, a shared platform group and customers who send security questionnaires.',
    layers: {
      routing: 'Routing by task class across three labs. The eval set is the gate for any route change.',
      runtime: 'Model access through the cloud that already holds your data, with Workers at the edge for latency.',
      harness: 'Harness by team preference over one shared MCP layer, and A2A where agents hand work across teams.',
      memory: 'One shared vault with a privacy class on every fact, compiled per boundary.',
      evals: 'A reviewer from a different lab on consequential output, plus deterministic checks in CI.',
      cost: 'A trace per call, a budget per team, an alert before the cap and a stop at it.',
    },
    commands: [
      { label: 'Inspect an MCP server', command: 'npx @modelcontextprotocol/inspector' },
      { label: 'Run the eval set', command: 'npx promptfoo@latest eval' },
      {
        label: 'Create a vector projection',
        command: 'npx wrangler vectorize create agent-index --dimensions=768 --metric=cosine',
      },
    ],
  },
  {
    id: 'sovereign-hybrid',
    label: 'Sovereign hybrid',
    fits: 'Regulated or private data that must stay on hardware you control, beside work that can use hosted models.',
    layers: {
      routing: 'Open-weight models on your hardware for private data. Hosted frontier models for public and internal data only.',
      runtime: 'Your own machines or a sovereign region for the private path, an edge runtime for the public one.',
      harness: 'A harness that accepts a local endpoint, such as OpenCode, with tools over MCP inside the network.',
      memory: 'The vault stays on your disk. The compiler decides per call what may leave, and secrets never enter a packet.',
      evals: 'The same eval set on both paths, so the gap between local and hosted is a measured number.',
      cost: 'Egress logged per packet hash, spend caps on the hosted path and capacity alarms on the local one.',
    },
    commands: [
      { label: 'Serve a local model', command: 'ollama serve' },
      {
        label: 'Test the privacy boundary, from a clone of this site’s repository',
        command: 'node --experimental-strip-types --test scripts/tests/stellar-compiler.test.mjs',
      },
      { label: 'Run the eval set on both paths', command: 'npx promptfoo@latest eval' },
    ],
  },
]

// ------------------------------------------------------------------ readiness checklist

export type ReversalCost = 'high' | 'medium' | 'low'

export interface ReadinessItem {
  id: string
  layer: LayerId
  label: string
  why: string
  reversal: ReversalCost
}

export const REVERSAL_LABEL: Record<ReversalCost, string> = {
  high: 'High cost to reverse',
  medium: 'Medium cost to reverse',
  low: 'Low cost to reverse',
}

export const READINESS_ITEMS: readonly ReadinessItem[] = [
  {
    id: 'two-labs',
    layer: 'routing',
    label: 'Prompts and tool schemas run on models from two labs',
    why: 'Single-lab prompts are the slowest thing to change when a route has to move.',
    reversal: 'high',
  },
  {
    id: 'fallback-tested',
    layer: 'routing',
    label: 'The fallback route has been exercised in the last month',
    why: 'An untested fallback fails at the moment it is needed.',
    reversal: 'medium',
  },
  {
    id: 'exportable-state',
    layer: 'runtime',
    label: 'State lives in stores you have exported and restored once',
    why: 'An export path nobody has run is a guess.',
    reversal: 'high',
  },
  {
    id: 'latency-measured',
    layer: 'runtime',
    label: 'p95 latency is measured from the user’s region',
    why: 'Numbers from your own office hide the slow routes.',
    reversal: 'low',
  },
  {
    id: 'tools-over-mcp',
    layer: 'harness',
    label: 'Tools are reachable over MCP',
    why: 'A harness change then means new configuration, with the tools left alone.',
    reversal: 'high',
  },
  {
    id: 'tool-contracts',
    layer: 'harness',
    label: 'Every tool states a schema, a permission and a failure mode',
    why: 'Agents retry what they do not understand, and retries cost money.',
    reversal: 'medium',
  },
  {
    id: 'memory-authority',
    layer: 'memory',
    label: 'Memory has one authority, on storage you control',
    why: 'A hosted service holding the only copy decides your exit date.',
    reversal: 'high',
  },
  {
    id: 'privacy-classes',
    layer: 'memory',
    label: 'Every stored fact carries a privacy class',
    why: 'Labelling a year of memory after the fact is the expensive version of this task.',
    reversal: 'high',
  },
  {
    id: 'eval-baseline',
    layer: 'evals',
    label: 'An eval set built from real failures has a stored baseline',
    why: 'Without a baseline, nobody can say whether the last change helped.',
    reversal: 'high',
  },
  {
    id: 'cross-vendor-review',
    layer: 'evals',
    label: 'Consequential output is reviewed by a model from another lab',
    why: 'A model shares blind spots with its own second opinion.',
    reversal: 'medium',
  },
  {
    id: 'hard-cap',
    layer: 'cost',
    label: 'Each run has a cap that stops it',
    why: 'An alert reports a runaway loop; only a cap ends it.',
    reversal: 'medium',
  },
  {
    id: 'call-traces',
    layer: 'cost',
    label: 'Every model call leaves a trace with tokens, cost, latency and route',
    why: 'Without traces, cost and quality questions get answered from recollection.',
    reversal: 'medium',
  },
]
