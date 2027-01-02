/**
 * The 2027 frontier stack — an eight-layer reference architecture for the
 * tools an AI architect actually routes work through, with the trade-off
 * written next to every entry.
 *
 * Referral honesty rules (binding for every consumer of this module):
 * - `referral.kind === 'hop'` may only exist where a `/go/<slug>` route is
 *   already wired in `app/go/[slug]/route.ts` and backed by a record in
 *   `data/affiliate/programs.json` plus a fallback in `data/outbound-links.ts`.
 *   Never fabricate a referral route and never imply "official partner" or
 *   "endorsed by" without evidence in those files.
 * - `referral.kind === 'editorial'` means the link goes to the vendor's
 *   official page and no commission is tracked.
 * - The `/go/` handler re-checks partner verification at click time; when a
 *   verification date is older than 45 days the hop falls back to the plain
 *   vendor homepage. The UI discloses the fallback.
 */

export type FrontierReferral =
  | { kind: 'hop'; route: `/go/${string}`; note: string }
  | { kind: 'editorial' }

export interface FrontierTool {
  /** Anchor id. Matches the slug grammar of lib/tools/record.ts (toolSlug). */
  id: string
  name: string
  /** Exact official public URL. */
  url: string
  /** Why an AI architect picks it. */
  why: string
  /** The concrete trade-off, stated plainly. */
  tradeoff: string
  /** How the Starlight estate integrates with it, or the slot it holds in the reference architecture. */
  integration: string
  referral: FrontierReferral
}

export interface FrontierLayer {
  id: string
  /** 1-8, top of the stack down. */
  index: number
  name: string
  summary: string
  tools: FrontierTool[]
}

const editorial = { kind: 'editorial' } as const

export const frontierStack: readonly FrontierLayer[] = [
  {
    id: 'labs',
    index: 1,
    name: 'Frontier AI labs',
    summary:
      'The model layer. Every lane below this one is a choice about which lab gets which job, so the picks here set the ceiling for everything else.',
    tools: [
      {
        id: 'anthropic',
        name: 'Anthropic',
        url: 'https://www.anthropic.com',
        why: 'Claude models hold long-context reasoning and tool use through multi-hour agent sessions without losing the thread.',
        tradeoff: 'Among the most expensive per token, and newest-model capacity queues under load.',
        integration: 'The judgment lane of the estate: architecture calls, reviews, and doctrine work run on Claude.',
        referral: editorial,
      },
      {
        id: 'openai',
        name: 'OpenAI',
        url: 'https://openai.com',
        why: 'GPT models plus the Codex line give strong coding agents and the widest ecosystem of worked examples.',
        tradeoff: 'Model defaults flip fast; prompts pinned to one version drift when the default moves.',
        integration: 'Codex carries bulk mechanical edits and the second-provider review of Anthropic-authored work.',
        referral: editorial,
      },
      {
        id: 'google-gemini',
        name: 'Google Gemini',
        url: 'https://gemini.google.com',
        why: 'The largest context windows available, wired into search-grade tooling and the Antigravity IDE.',
        tradeoff: 'Long-context recall is uneven across task types; verify on dense documents before trusting summaries.',
        integration: 'Antigravity seats run large-context scouting and multimodal review for the estate.',
        referral: editorial,
      },
      {
        id: 'xai',
        name: 'xAI',
        url: 'https://x.ai',
        why: 'Grok models bring real-time search grounding and fast adversarial passes at a low price.',
        tradeoff: 'The tooling ecosystem is smaller than the two big labs; citations need checking before they ship.',
        integration: "The estate's second-provider reviewer and the real-time search lane for current-events checks.",
        referral: editorial,
      },
      {
        id: 'deepseek',
        name: 'DeepSeek',
        url: 'https://www.deepseek.com',
        why: 'Open-weight, frontier-adjacent models at a fraction of API price, strong on code and math.',
        tradeoff: 'Hosted capacity throttles at peak, and the big open weights need serious GPU memory to self-host.',
        integration: 'The cheap default route for bulk, low-stakes work where a frontier model would be waste.',
        referral: editorial,
      },
      {
        id: 'zai',
        name: 'Z.ai',
        url: 'https://z.ai',
        why: 'GLM models deliver competitive reasoning and agentic coding at low cost, with an open ecosystem.',
        tradeoff: 'Docs and rate limits lag the big labs, so plan a fallback route before depending on it.',
        integration: 'GLM backs daily harness sessions in the estate, including OpenCode seats like the one writing this page.',
        referral: editorial,
      },
      {
        id: 'moonshot',
        name: 'Moonshot AI',
        url: 'https://www.moonshot.ai',
        why: 'Kimi models push long-context and agentic benchmark results at aggressive prices.',
        tradeoff: 'Regional availability and English documentation trail the model quality.',
        integration: 'The long-document research pass when bigger-lab pricing is not justified by the task.',
        referral: editorial,
      },
    ],
  },
  {
    id: 'compute',
    index: 2,
    name: 'Multi-cloud and edge compute',
    summary:
      'Where the work runs. One edge plane for latency, one deploy plane for product, and GPU capacity rented by the second when a job needs it.',
    tools: [
      {
        id: 'cloudflare-workers',
        name: 'Cloudflare (Workers, R2, D1, Vectorize, AI Gateway)',
        url: 'https://workers.cloudflare.com',
        why: 'One edge runtime with storage, vectors, and an AI gateway inline, and cold starts measured in fractions of a millisecond.',
        tradeoff: 'CPU limits and the V8 isolate model rule out long-running or GPU-bound jobs.',
        integration: 'The agent runtime, durable state, vector store, and model gateway of the Starlight estate run on this stack.',
        referral: editorial,
      },
      {
        id: 'vercel',
        name: 'Vercel',
        url: 'https://vercel.com',
        why: 'The Next.js cloud: preview deploys, edge functions, and git-push-to-production in one place.',
        tradeoff: 'Build minutes and function invocations meter the bill; undisciplined push churn shows up on it.',
        integration: 'frankx.ai deploys through the Vercel git integration; this page ships that way.',
        referral: editorial,
      },
      {
        id: 'google-cloud',
        name: 'Google Cloud',
        url: 'https://cloud.google.com',
        why: 'TPU and GPU access, Vertex AI, and BigQuery under one roof for model work at scale.',
        tradeoff: 'Console sprawl is real; IAM complexity costs engineer hours that small teams do not have.',
        integration: 'The scale-out slot when Google-model capacity or warehouse-scale analytics justify the surface area.',
        referral: editorial,
      },
      {
        id: 'aws-bedrock',
        name: 'AWS Bedrock',
        url: 'https://aws.amazon.com/bedrock/',
        why: 'Many models behind one API, with enterprise IAM, VPC boundaries, and compliance inherited from the AWS account.',
        tradeoff: "Model versions trail the labs' own APIs, and cross-region latency needs deliberate work.",
        integration: 'The enterprise answer when a buyer compliance footprint already lives in AWS.',
        referral: editorial,
      },
      {
        id: 'azure-ai-foundry',
        name: 'Azure AI Foundry',
        url: 'https://azure.microsoft.com/products/ai-foundry',
        why: 'A model catalog plus agent tooling inside the Microsoft tenant boundary.',
        tradeoff: 'Workflows lock to Azure; porting out is manual work with no export button.',
        integration: 'The reference slot for organizations standardized on Microsoft.',
        referral: editorial,
      },
      {
        id: 'railway',
        name: 'Railway',
        url: 'https://railway.app',
        why: 'One-click deploys for anything with a Dockerfile, the fastest path from repo to a running service.',
        tradeoff: 'Cost control is coarser than raw cloud, and long-running fleets add up quietly.',
        integration: 'The estate runs n8n, Postiz, and support services on Railway today.',
        referral: editorial,
      },
      {
        id: 'modal',
        name: 'Modal',
        url: 'https://modal.com',
        why: 'Serverless GPU from a Python decorator, paying only for the seconds of inference used.',
        tradeoff: 'Python-first, and cold starts on large model images can eat a latency budget.',
        integration: 'The burst lane for batch transcription and embedding runs without owning a cluster.',
        referral: editorial,
      },
      {
        id: 'e2b',
        name: 'E2B',
        url: 'https://e2b.dev',
        why: 'Sandboxed code execution built for agents, so model-written code runs safely instead of hopefully.',
        tradeoff: 'Per-execution costs and network egress rules need watching at volume.',
        integration: 'The reference sandbox when agent sessions need disposable, isolated compute.',
        referral: editorial,
      },
      {
        id: 'daytona',
        name: 'Daytona',
        url: 'https://www.daytona.io',
        why: 'Open-source sandbox and workspace provisioning that can be self-hosted behind your own boundary.',
        tradeoff: 'You operate it, which is exactly the managed convenience E2B sells.',
        integration: 'The self-host alternative when data boundaries demand owning the sandbox.',
        referral: editorial,
      },
    ],
  },
  {
    id: 'harnesses',
    index: 3,
    name: 'Agent harnesses and protocols',
    summary:
      'The seats agents sit in. No single harness wins; the estate runs several behind one kernel so no vendor opinion becomes a single point of failure.',
    tools: [
      {
        id: 'claude-code',
        name: 'Claude Code',
        url: 'https://claude.com/claude-code',
        why: 'A terminal agent that reads the whole repo, holds a plan across hours, and ships real pull requests.',
        tradeoff: 'Token-hungry on large repositories, and parallel agents need lane discipline to avoid clobbering each other.',
        integration: 'One of the two primary build harnesses of the estate; this repository documents against it.',
        referral: editorial,
      },
      {
        id: 'codex',
        name: 'Codex',
        url: 'https://openai.com/codex',
        why: 'A strong coding agent with profiles tuned for review, execution, and bulk mechanical work.',
        tradeoff: 'Sandbox and network defaults need explicit loosening per task, which is easy to get wrong in both directions.',
        integration: 'The bulk-mechanics lane and the second-provider reviewer of Anthropic-authored work.',
        referral: editorial,
      },
      {
        id: 'antigravity',
        name: 'Antigravity',
        url: 'https://antigravity.google',
        why: 'Google agentic IDE with large-context Gemini and direct browser and multimodal control.',
        tradeoff: 'Younger and less settled than the terminal harnesses; workflows still move under you.',
        integration: 'The large-context scouting and multimodal review seat of the estate.',
        referral: editorial,
      },
      {
        id: 'opencode',
        name: 'OpenCode',
        url: 'https://opencode.ai',
        why: 'An open, provider-agnostic harness: bring any model, script every part of the loop.',
        tradeoff: 'You assemble ergonomics that closed tools hand you finished.',
        integration: 'The routing harness of this dispatch, with GLM underneath as one of its provider seats.',
        referral: editorial,
      },
      {
        id: 'cursor',
        name: 'Cursor',
        url: 'https://cursor.com',
        why: 'The AI-first editor, where whole-file rewrites and multi-file edits feel trivial.',
        tradeoff: 'Fast AI output blurs what actually changed, so reviewers need the full diff and a checklist.',
        integration: 'The fast-iteration editor lane in the reference stack.',
        referral: editorial,
      },
      {
        id: 'starlight-kernel',
        name: 'Starlight Kernel',
        url: 'https://www.frankx.ai',
        why: "The estate's own doctrine layer: gates, lanes, and nucleus rules that keep a swarm of harnesses from silently overwriting each other.",
        tradeoff: 'In-house and source-readable; there is no registry package to install.',
        integration: 'Every harness above loads the same kernel rules through AGENTS.md and the nucleus.',
        referral: editorial,
      },
      {
        id: 'mcp',
        name: 'MCP (Model Context Protocol)',
        url: 'https://modelcontextprotocol.io',
        why: 'One protocol so any agent can use any tool server; the common language of the 2027 stack.',
        tradeoff: 'Server quality varies wildly, and a badly scoped MCP server is a live security surface.',
        integration: 'The tool plane, browser control, memory, and repository servers of the estate all speak MCP.',
        referral: editorial,
      },
      {
        id: 'a2a',
        name: 'A2A (Agent2Agent)',
        url: 'https://a2a-protocol.org',
        why: 'Agents from different vendors delegate to each other with capability discovery, instead of everyone rebuilding a silo.',
        tradeoff: 'Adoption is uneven, and MCP covers tools where A2A covers agents, so most real systems need both.',
        integration: "The reference protocol for cross-vendor agent handoffs in the estate's swarm work.",
        referral: editorial,
      },
    ],
  },
  {
    id: 'memory',
    index: 4,
    name: 'Context engineering, memory and databases',
    summary:
      'What agents remember and where state lives. The difference between a demo and a system is usually this layer.',
    tools: [
      {
        id: 'starlight-memory',
        name: 'Starlight Memory (STELLAR method)',
        url: 'https://www.frankx.ai',
        why: 'A layered memory discipline, capture through distill through prune, so agents keep what mattered and forget what did not.',
        tradeoff: 'In-house. The method travels; the tooling is ours and not packaged for others.',
        integration: 'Every estate session writes through the memory vaults and the taste ledger.',
        referral: editorial,
      },
      {
        id: 'supabase',
        name: 'Supabase',
        url: 'https://supabase.com',
        why: 'Postgres with pgvector, auth, storage, and realtime in one project.',
        tradeoff: 'Supabase bundles Postgres with a hosted platform; leaving later means migrating the bundled services along with the database.',
        integration: 'The reference Postgres for product surfaces that want auth and vectors on day one.',
        referral: editorial,
      },
      {
        id: 'neon',
        name: 'Neon',
        url: 'https://neon.tech',
        why: 'Serverless Postgres with branching: a database per preview deploy, merged like code.',
        tradeoff: 'Storage-based pricing punishes write-heavy workloads that outgrow the sweet spot.',
        integration: 'The branching-Postgres slot for preview-driven product teams in the reference architecture.',
        referral: editorial,
      },
      {
        id: 'turso',
        name: 'Turso (libSQL)',
        url: 'https://turso.tech',
        why: 'SQLite at the edge with embedded replicas and millisecond reads close to every user.',
        tradeoff: 'It is not Postgres; analytical queries and extensions do not carry over.',
        integration: 'The edge-data slot for user-scoped, read-heavy state.',
        referral: editorial,
      },
      {
        id: 'qdrant',
        name: 'Qdrant',
        url: 'https://qdrant.tech',
        why: 'Fast open-source vector search with filtering semantics that hold up under real queries.',
        tradeoff: 'Self-host means you run it, and there is no Postgres-style tooling ecosystem around it.',
        integration: 'The self-host vector lane when the Cloudflare edge plane is not the fit.',
        referral: editorial,
      },
      {
        id: 'cloudflare-vectorize',
        name: 'Cloudflare Vectorize',
        url: 'https://developers.cloudflare.com/vectorize/',
        why: 'Vector search at the edge, colocated with the Workers runtime that queries it.',
        tradeoff: 'Dimension and index limits are tighter than dedicated vector databases.',
        integration: "The default vector store inside the estate's Cloudflare plane.",
        referral: editorial,
      },
      {
        id: 'graphiti',
        name: 'Graphiti',
        url: 'https://github.com/getzep/graphiti',
        why: 'Temporal knowledge graphs for agents: memory that records when a fact became true and when it stopped being true.',
        tradeoff: 'Graph infrastructure has a real learning curve, and the payoff arrives only with bi-temporal queries.',
        integration: 'The reference graph memory for relationship-heavy recall work.',
        referral: editorial,
      },
      {
        id: 'mem0',
        name: 'Mem0',
        url: 'https://mem0.ai',
        why: 'A drop-in memory layer with user, session, and agent scopes, working in an afternoon.',
        tradeoff: 'Another service stands between the agent and its history; latency and lock-in are the price.',
        integration: 'The quick-start option when a product needs agent memory this week.',
        referral: editorial,
      },
    ],
  },
  {
    id: 'ops',
    index: 5,
    name: 'AI ops, automation and evals',
    summary:
      'The circulatory system: workflows that run when nobody watches, and the evals that keep prompts from quietly rotting.',
    tools: [
      {
        id: 'n8n',
        name: 'n8n',
        url: 'https://n8n.io',
        why: 'Workflow automation with real code nodes and AI nodes; the escape hatch is always open.',
        tradeoff: 'Self-hosted means owning upgrades and the node sprawl that grows inside every instance.',
        integration: 'The automation backbone of the estate, running on Railway and wired to MCP tooling.',
        referral: editorial,
      },
      {
        id: 'composio',
        name: 'Composio',
        url: 'https://composio.dev',
        why: 'One layer of authenticated app actions for agents, hundreds of integrations with managed auth.',
        tradeoff: 'An intermediary holding your credentials; scope them deliberately or regret it later.',
        integration: 'The integration shortcut when an agent must touch SaaS surfaces it does not own.',
        referral: editorial,
      },
      {
        id: 'triggerdev',
        name: 'Trigger.dev',
        url: 'https://trigger.dev',
        why: 'Long-running background jobs for TypeScript with retries and observability built in.',
        tradeoff: 'It is not a queue; heavy fan-out patterns still need a real broker underneath.',
        integration: 'The durable-job lane for Next.js product work in the reference stack.',
        referral: editorial,
      },
      {
        id: 'inngest',
        name: 'Inngest',
        url: 'https://www.inngest.com',
        why: 'Functions with steps, retries, and concurrency controls; durable workflows without running a broker.',
        tradeoff: 'The step model asks you to think in steps, and simple cron work may not need that discipline.',
        integration: 'The step-function reference for multi-stage agent pipelines.',
        referral: editorial,
      },
      {
        id: 'langfuse',
        name: 'Langfuse',
        url: 'https://langfuse.com',
        why: 'Traces, prompts, and evals for LLM applications in one open-source pane.',
        tradeoff: 'Self-hosting runs the ClickHouse backing; the cloud tier meters by observation volume.',
        integration: 'The observability reference for estate model traffic, deployed on Railway.',
        referral: editorial,
      },
      {
        id: 'promptfoo',
        name: 'Promptfoo',
        url: 'https://www.promptfoo.dev',
        why: 'Version prompts, assert behavior, and catch regressions in CI before users see them.',
        tradeoff: 'Eval suites only pay off if they actually run; the tool cannot supply the culture.',
        integration: "The eval gate for skills and prompts in the estate's skill foundry.",
        referral: editorial,
      },
    ],
  },
  {
    id: 'frontend',
    index: 6,
    name: 'Frontend, design systems and generative UI',
    summary:
      'Where agents meet people. The bar: readable, fast, and honest on a phone before it is beautiful on a monitor.',
    tools: [
      {
        id: 'nextjs',
        name: 'Next.js 16',
        url: 'https://nextjs.org',
        why: 'The App Router, server components, and streaming are the default for serious product surfaces.',
        tradeoff: 'The framework moves fast, and major upgrades need a migration plan plus real engineering time.',
        integration: 'This site and most estate surfaces are Next.js deployed on Vercel.',
        referral: editorial,
      },
      {
        id: 'vercel-ai-sdk',
        name: 'Vercel AI SDK',
        url: 'https://sdk.vercel.ai',
        why: 'One SDK for any model provider, with streaming, tool calls, and UI hooks that do not fight each other.',
        tradeoff: 'The abstraction leaks at provider-specific edges; rare features still need the raw API.',
        integration: 'The model input-output layer for estate product surfaces.',
        referral: editorial,
      },
      {
        id: 'shadcn-ui',
        name: 'shadcn/ui',
        url: 'https://ui.shadcn.com',
        why: 'Copy-paste components you own outright, so bending one never means fighting a dependency.',
        tradeoff: 'Owning the code means updating it by hand; there is no version bump for fixes.',
        integration: 'The component base for estate product UI.',
        referral: editorial,
      },
      {
        id: 'tailwind-css',
        name: 'Tailwind CSS v4',
        url: 'https://tailwindcss.com',
        why: 'Utility styling with a design-token layer that compiles away, and no runtime cost.',
        tradeoff: 'Class lists grow long, and only conventions plus lint rules keep them readable.',
        integration: 'Every estate surface styles through Tailwind tokens.',
        referral: editorial,
      },
      {
        id: 'motion',
        name: 'Motion',
        url: 'https://motion.dev',
        why: 'Spring-based animation with layout primitives and built-in reduced-motion support.',
        tradeoff: 'JavaScript animation costs bundle weight in every place a CSS transition would do.',
        integration: 'The interaction-motion layer of estate surfaces, gated behind reduced-motion checks.',
        referral: editorial,
      },
      {
        id: 'v0',
        name: 'v0',
        url: 'https://v0.dev',
        why: 'Describe a component, get runnable React and Tailwind; the fastest route from idea to something inspectable.',
        tradeoff: 'Generated output is a starting point and gets reviewed like any other code.',
        integration: 'The rapid UI prototyping lane before a design pass.',
        referral: editorial,
      },
      {
        id: 'framer',
        name: 'Framer',
        url: 'https://www.framer.com',
        why: 'Design and publish marketing sites without a build pipeline.',
        tradeoff: 'The further a site drifts from templates, the harder the tool limits bite.',
        integration: 'The marketing-site reference for launch surfaces that are not products.',
        referral: editorial,
      },
      {
        id: 'remotion',
        name: 'Remotion',
        url: 'https://www.remotion.dev',
        why: 'Video as React: parameterized, testable, and reproducible in CI.',
        tradeoff: 'Rendering costs compute, and generated b-roll still loses to real footage for proof.',
        integration: 'The programmatic video lane for estate launch films and caption work.',
        referral: editorial,
      },
    ],
  },
  {
    id: 'media',
    index: 7,
    name: 'Media, audio and creative AI',
    summary:
      'The output layer people actually experience: songs, stills, clips, and voices. Every generated asset carries a provenance record.',
    tools: [
      {
        id: 'suno',
        name: 'Suno',
        url: 'https://suno.com',
        why: 'Full songs from prompts, with commercial terms available on paid tiers.',
        tradeoff: 'Rights and stem quality vary; check the license tier before anything ships publicly.',
        integration: 'The music catalog lane of the estate, backed by the music-intelligence memory.',
        referral: editorial,
      },
      {
        id: 'gemini-image',
        name: 'Gemini image generation (Nano Banana)',
        url: 'https://aistudio.google.com',
        why: 'Fast, inexpensive image generation with the most reliable text rendering in the field, inside the Gemini surface.',
        tradeoff: 'Style drifts between sessions; lock references or accept the variance.',
        integration: 'The default still-image lane of the estate, with a mandatory provenance sidecar on every output.',
        referral: editorial,
      },
      {
        id: 'veo',
        name: 'Veo',
        url: 'https://deepmind.google/models/veo/',
        why: 'Short cinematic clips with audio, from text or a still, good enough for hero moments.',
        tradeoff: 'Seconds-long shots, visible physics slips, and per-second pricing; storyboard before generating.',
        integration: 'The reference video-model lane for hero moments, never for full films.',
        referral: editorial,
      },
      {
        id: 'elevenlabs',
        name: 'ElevenLabs',
        url: 'https://elevenlabs.io',
        why: 'The voice standard: low-latency text to speech, dubbing, and voice agents in one API.',
        tradeoff: 'Quality voices consume credits quickly; latency budgets need the Flash models.',
        integration: 'Voice briefings and narration across the estate, through the tracked referral route below.',
        referral: {
          kind: 'hop',
          route: '/go/elevenlabs',
          note: 'Tracked referral route. The /go/ hop stays live while partner verification is fresher than 45 days; after that it falls back to the official homepage without affiliate attribution or commission (outbound click logs still respect DNT and GPC).',
        },
      },
      {
        id: 'fal',
        name: 'Fal.ai',
        url: 'https://fal.ai',
        why: 'Hosted diffusion and video models behind an API designed for batch pipelines.',
        tradeoff: 'Costs meter per generation; batch sizes need watching.',
        integration: 'The batch generation lane when a catalog needs fifty variants by morning.',
        referral: editorial,
      },
      {
        id: 'replicate',
        name: 'Replicate',
        url: 'https://replicate.com',
        why: 'Run any open model with one line, versioned and reproducible.',
        tradeoff: 'Cold starts on large models, and GPU-minute pricing needs a budget line.',
        integration: 'The open-model lane for one-off generation and upscaling jobs.',
        referral: editorial,
      },
    ],
  },
  {
    id: 'commerce',
    index: 8,
    name: 'Commerce, auth and solo-operator infrastructure',
    summary:
      'The layer that keeps a one-person operation a business: getting paid, proving who someone is, and keeping bots out.',
    tools: [
      {
        id: 'polar',
        name: 'Polar',
        url: 'https://polar.sh',
        why: 'Merchant of record for software: VAT, invoices, and licenses handled by someone whose full-time job is exactly that.',
        tradeoff: 'A smaller ecosystem than Stripe, and payouts run on their schedule.',
        integration: "The reference checkout for digital products in the estate's product lines.",
        referral: editorial,
      },
      {
        id: 'whop',
        name: 'Whop',
        url: 'https://whop.com',
        why: 'Sell access, communities, and files to an audience that already shops there.',
        tradeoff: "Platform fees and discovery rules; you are a tenant in someone else's mall.",
        integration: 'The marketplace lane for creator offers in the estate.',
        referral: editorial,
      },
      {
        id: 'stripe',
        name: 'Stripe',
        url: 'https://stripe.com',
        why: 'Payments infrastructure with the deepest documentation and ecosystem in the industry.',
        tradeoff: 'Tax, invoicing, and subscriptions are yours to assemble; the merchant-of-record work stays on your desk.',
        integration: 'The payments default when control matters more than convenience.',
        referral: editorial,
      },
      {
        id: 'clerk',
        name: 'Clerk',
        url: 'https://clerk.com',
        why: 'Authentication and user management that drops into a Next.js app in an afternoon.',
        tradeoff: 'Pricing scales with monthly active users, and simple email-auth apps may not need the machinery.',
        integration: 'The auth reference for estate product surfaces.',
        referral: editorial,
      },
      {
        id: 'resend',
        name: 'Resend',
        url: 'https://resend.com',
        why: 'Transactional email with a clean API and React templates.',
        tradeoff: 'Built for transactional sends; bulk marketing wants a different tool.',
        integration: 'The waitlist and notification email lane of the estate.',
        referral: editorial,
      },
      {
        id: 'cloudflare-turnstile',
        name: 'Cloudflare Turnstile',
        url: 'https://developers.cloudflare.com/turnstile/',
        why: 'Bot protection without CAPTCHAs, one script and one server-side check.',
        tradeoff: 'It blocks bots, including the AI agents you may want to let through; rules need deliberate scoping.',
        integration: "Front-line bot gating on the estate's Cloudflare surfaces.",
        referral: editorial,
      },
    ],
  },
]

export const frontierStackTotals: { layers: number; tools: number } = {
  layers: frontierStack.length,
  tools: frontierStack.reduce((sum, layer) => sum + layer.tools.length, 0),
}

/** The declared layer ids, in stack order. Consumers type filter state with this. */
export const frontierLayerIds = [
  'labs',
  'compute',
  'harnesses',
  'memory',
  'ops',
  'frontend',
  'media',
  'commerce',
] as const

export type FrontierLayerId = (typeof frontierLayerIds)[number]

/** Fail fast on data drift: every layer id must be declared exactly once. */
const declaredIds = new Set<string>()
for (const layer of frontierStack) {
  if (!(frontierLayerIds as readonly string[]).includes(layer.id)) {
    throw new Error(`frontier-stack: layer "${layer.id}" is missing from frontierLayerIds`)
  }
  if (declaredIds.has(layer.id)) {
    throw new Error(`frontier-stack: duplicate layer id "${layer.id}"`)
  }
  declaredIds.add(layer.id)
}
for (const id of frontierLayerIds) {
  if (!declaredIds.has(id)) {
    throw new Error(`frontier-stack: frontierLayerIds declares "${id}" but no layer carries it`)
  }
}
