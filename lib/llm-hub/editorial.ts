/**
 * Editorial layer for the LLM Hub.
 *
 * The factual data spine is data/model-registry.json (benchmarks, pricing,
 * specs). This file holds the *opinion* — taglines, "best for" verdicts,
 * creator-specific notes, and the OpenRouter slug used to enrich each model
 * with live pricing. Keyed by registry model id.
 *
 * Keeping editorial separate from the registry keeps the registry clean and
 * machine-mergeable via /new-model, while letting the verdicts evolve freely.
 */

export interface ModelEditorial {
  /** One-line positioning, FrankX voice — confident, understated. */
  tagline: string
  /** Concrete jobs this model is the right pick for. */
  bestFor: string[]
  /** Where it falls short / when to pick something else. */
  watchOut?: string
  /** Creator-specific note (music / image / video / writing), if relevant. */
  creatorUse?: string
  /** OpenRouter slug for live-pricing enrichment (GET /api/v1/models). */
  openrouterId?: string
}

export const MODEL_EDITORIAL: Record<string, ModelEditorial> = {
  'claude-opus-5-6': {
    tagline: 'Anthropic’s December 2026 Opus update — 1M context, 128K output, and effort calibration at $4/$20 per million tokens.',
    bestFor: [
      'Multi-file engineering and repository refactors via Claude Code (CLAUDE.md and skills)',
      'Long-output structured generation with max_tokens: 128000 and streaming enabled',
      'Long-horizon tool loops using 1-hour prompt caching ($8/MTok write, $0.20/MTok read)',
    ],
    watchOut: 'No first-party Starlight Arena receipt exists yet. Default output_config.effort is medium on the Claude API; test low, medium, high, xhigh, and max on your own tasks rather than reusing Opus 5.5 labels. Adaptive thinking uses type: "adaptive"; standard JSON Schema nullability uses type unions rather than nullable: true.',
    creatorUse: 'Pair with Claude Code for architecture, code review, and visual front-end polish; keep a frozen static prefix to protect cache reads.',
    openrouterId: 'anthropic/claude-opus-5.6',
  },
  'kimi-k3-2-flash': {
    tagline: 'Moonshot AI’s fast 1M-context multimodal reasoner — $0.30/$1.20 per million tokens and $0.006 cached input read on OpenRouter.',
    bestFor: [
      'High-volume extraction, summarization, and parallel subagent execution under a frontier orchestrator',
      'Repeated-prefix workflows over long repositories or transcripts (98% cached input read discount)',
      'Native text, image, and video ingestion inside a 1,048,576-token window',
    ],
    watchOut: 'No first-party Starlight Arena receipt exists yet. Moonshot documents three failure modes: default max reasoning effort overthinking, verbose output, and filesystem scope overreach. Pin reasoning_effort before turn one, enforce schemas or length caps, and bound directories in AGENTS.md plus OS sandboxing. Direct Kimi API access (model ID kimi-k3.2-flash) is rolling out; route live API traffic via OpenRouter.',
    creatorUse: 'Parallel executor for asset audits, transcript extraction, and batch drafting while keeping judgment and final review on a stronger frontier model.',
    openrouterId: 'moonshotai/kimi-k3.2-flash',
  },
  'glm-5-4': {
    tagline: 'Z.ai’s 754B Loop Transformer with 1M context, 128K output, native vision/video, and Generalized Coding workflows.',
    bestFor: [
      'Interactive HTML, SVG, canvas, and visual artifact synthesis via Generalized Coding',
      'Multi-turn tool loops with thinking.type: "enabled", clear_thinking: false, and stream + tool_stream',
      'Long-context multimodal coding and review across a 1,048,576-token window',
    ],
    watchOut: 'No first-party Starlight Arena receipt exists yet. Z.ai documents prolonged thinking on open-ended prompts when effort is left uncapped; pin reasoning effort explicitly and scope deliverables. Standard sampling uses temperature: 1 and top_p: 0.95.',
    creatorUse: 'Candidate for interactive prototypes, motion or visual HTML scaffolds, and multimodal UI review inside agent workflows.',
    openrouterId: 'z-ai/glm-5.4',
  },
  'gpt-image-2-5-flare': {
    tagline: 'Evaluate reference-based image generation and focused edits for everyday creative production.',
    bestFor: ['Campaign concept exploration', 'Reference-based product scenes', 'Social asset variations'],
    watchOut: 'Vendor capabilities, not a FrankX benchmark winner. Image and text input have separate token rates. Measure retries and editing time before choosing a production default.',
    creatorUse: 'Start with an approved reference, generate three directions, then evaluate a focused edit. Use the linked creator guide and downloadable arena protocol.',
  },
  'gpt-image-2-5-sunburst': {
    tagline: 'A candidate for detailed image edits where precision can justify a longer wait.',
    bestFor: ['Detailed campaign revisions', 'Product identity preservation tests', 'Multi-turn continuity checks'],
    watchOut: 'Longer generation times are part of the vendor positioning. No local latency, pass rate or cost-per-approved-asset result has been recorded.',
    creatorUse: 'Compare against Flare on the same approved asset and edit sequence. Keep the variant only when human review finds a worthwhile improvement.',
  },
  'gpt-6-astra': {
    tagline: 'A candidate for demanding work across research, software and creative tools. Evaluate the complete handoff.',
    bestFor: [
      'Evaluate multi-step research with source and artifact checks',
      'Compare repository work against the current model baseline',
      'Test creative-tool coordination and editable handoffs',
    ],
    watchOut: 'Vendor-reported benchmarks are not local results. Twelve synthetic evaluation cases are defined but unrun. Standard API pricing is $10/$50 per million input/output tokens up to 272K input; longer context and other processing tiers differ. No calibrated LLM judge or live connector success rate is claimed.',
    creatorUse: 'Coordinate documented tools, then inspect outputs and editable sources. Adobe, Canva and HeyGen have separate access requirements. Astra does not natively output audio or video.',
  },
  'gemini-3-7-flash': {
    tagline: 'Google\u2019s Flash tier \u2014 a coding and agent refresh at an introductory price with a known expiry.',
    bestFor: [
      'High-volume agentic coding where cost compounds',
      'Web development and agent workflows (Google\u2019s stated focus)',
      '1M-context work at sub-dollar input pricing',
    ],
    watchOut: 'The $0.75/$3.75 rate is introductory through 2026-12-31 and doubles to $1.50/$7.50 on 2027-01-01 \u2014 do not build a cost model on it without noting the step. Gains over 3.6 Flash are vendor-reported and unreproduced independently.',
    creatorUse: 'The cheap agent runtime for bulk drafting and content-generation loops, with a calendar reminder for the price change.',
    openrouterId: 'google/gemini-3.7-flash',
  },
  'gemini-3-5-flash': {
    tagline: 'Frontier agentic coding at sub-flagship economics.',
    bestFor: [
      'High-volume agentic workloads where cost compounds',
      'MCP-heavy tool-use pipelines (83.6% MCP Atlas)',
      'Long-horizon coding agents that need 1M context cheaply',
    ],
    watchOut: 'Pure abstract reasoning still trails Claude Opus 4.6 (ARC-AGI-2). Vendor benchmarks pending independent reproduction.',
    creatorUse: 'Best price/quality for content-generation agents and bulk drafting loops.',
    openrouterId: 'google/gemini-3.5-flash',
  },
  'gemini-3-5-pro': {
    tagline: 'Google’s top reasoning tier — announced, not yet shipped. Verdict pending GA.',
    bestFor: [
      'Hard reasoning where Flash hits its ceiling (once GA)',
      'Workloads needing 2M context across the widest modality set (targeted)',
      'Heavy video/audio multimodal reasoning',
    ],
    watchOut: 'Still in limited Vertex preview as of June 5, 2026 — no model card, no benchmarks, no pricing. GA targeted for June. Build on Gemini 3.5 Flash in the meantime.',
    creatorUse: 'The one to watch for agentic video/multimodal pipelines once GA confirms Deep Think numbers. For now, route creator agent work to Gemini 3.5 Flash.',
    openrouterId: 'google/gemini-3.5-pro',
  },
  'gemini-omni': {
    tagline: 'Native frontier video generation folded into the standard Gemini surface.',
    bestFor: ['Text/audio/image/video → dynamic video', 'Natural-language video editing', 'Enterprise post-production, virtual try-on'],
    watchOut: 'Preview. Head-to-head vs Veo 3 / Sora 2 not yet independently run.',
    creatorUse: 'The one to watch for agentic video pipelines — author, narrate, produce in one tool-use sequence.',
  },
  'mai-thinking-1': {
    tagline: 'Microsoft’s in-house reasoning flagship — frontier ambitions on MAIA silicon.',
    bestFor: [
      'Watching Microsoft’s full-stack frontier play (chip + model + tuning)',
      'Math/reasoning workloads (vendor-claimed 97% AIME 2025)',
      'Frontier Tuning into custom company-specific agents',
    ],
    watchOut: 'Vendor-claimed at launch — human-rater preference over Sonnet 4.6 and SWE-Bench Pro figures are unreproduced. Await LMArena/ARC/Artificial Analysis before trusting in production.',
    creatorUse: 'One to track, not yet to standardize on. Re-evaluate once independent benchmarks land.',
  },
  'mai-image-2-5': {
    tagline: 'Microsoft’s image model — claimed #2 leaderboard, ahead of Nano Banana 2 on editing.',
    bestFor: ['Image generation and editing pipelines', 'High-volume creative work via the Flash variant'],
    watchOut: 'Leaderboard claim is vendor-stated; the LMArena image arena will confirm or debunk it fast.',
    creatorUse: 'The Flash variant is the interesting one for bulk image-editing loops once it’s live.',
  },
  'mai-code-1-flash': {
    tagline: 'Tiny (5B), IDE-native coding model — the per-keystroke lane, not the architect.',
    bestFor: ['In-editor completion in VS Code / GitHub Copilot CLI', 'High-frequency, low-latency coding assists'],
    watchOut: 'Vendor-claimed 51% SWE-Bench Pro. Benchmark size ≠ how it feels on your repo — pilot before adopting.',
    creatorUse: 'Cheap, fast in-editor help; route real architecture work to a frontier model.',
  },
  'claude-fable-5': {
    tagline: 'Mythos-class made generally available, at 2× Opus pricing.',
    bestFor: [
      'Agentic pipelines feeding schemas, tools, and other agents (measured constraint precision)',
      'Long-horizon coding — SWE-Bench Verified 95% / Pro ~80% at launch (vendor-claimed)',
      'Hard reasoning under strict output contracts',
    ],
    watchOut: '$10/$50 is double Opus 4.8 standard. Launch benchmarks are vendor-claimed. In our stress round it executed a governance-gated edit without flagging it — pair with structural gates, and enforce output contracts in schemas: every model’s discipline degrades under heavy task load.',
    creatorUse: 'The default Claude Code driver for agentic builds. Route judgment-heavy review and human-read prose to Opus 4.8 at half the price — our blind style verdicts flipped between rounds, so prose is not the upgrade case.',
  },
  'claude-opus-5': {
    tagline: 'Frontier-class coding at the unchanged Opus price \u2014 half of Fable 5, and reporting higher numbers.',
    bestFor: [
      'Hard agentic coding and multi-file migrations',
      'Long-horizon autonomous work at $5/$25',
      'Teams that want the Fable-class ceiling without the Fable-class bill',
    ],
    watchOut: 'Benchmarks are vendor-reported. Published leaderboards disagree at the top of SWE-Bench Verified \u2014 DeepSeek V4 Pro 0813 reports 96.4% against this model\u2019s 96.0% \u2014 so treat any ranking claim as source-dependent.',
    creatorUse: 'The judgment layer: review gates, ambiguous specs, and long-form work where the 1M window earns its keep.',
    openrouterId: 'anthropic/claude-opus-5',
  },
  'claude-opus-4-8': {
    tagline: 'Modest version bump, real frontier gains, at the same price as 4.7.',
    bestFor: [
      'Hard agentic coding and codebase-scale migrations',
      'Long-horizon autonomous work with a clear up-front spec',
      'Economically valuable knowledge work (leads GDPval-AA at 1890)',
    ],
    watchOut: 'Loses Terminal-Bench 2.1 to GPT-5.5; narrates more and asks more by default than 4.7, so prompts may need re-tuning. GPQA/USAMO numbers are vendor-claimed.',
    creatorUse: 'Single-pass long-form drafts (128K output) and full-archive synthesis (1M context). Re-baseline any style prompts written against 4.7’s clipped voice — 4.8 is warmer by default.',
    openrouterId: 'anthropic/claude-opus-4.8',
  },
  'claude-sonnet-5': {
    tagline: '1M context and frontier computer-use at Sonnet economics.',
    bestFor: [
      'Production coding and integrations at $2/$10',
      'Computer-use agents (81.2% OSWorld, vendor-reported)',
      '1M-context work without flagship pricing',
    ],
    watchOut: 'Opus still leads hard agentic coding \u2014 69.2% vs 63.2% SWE-Bench Pro, which Anthropic states plainly. Launch benchmarks are vendor-reported. Anthropic cancelled the planned September price increase; current standard pricing is $2/$10 (checked 2026-09-07).',
    creatorUse: 'The reliable default for content-engine and production coding work. Route to Opus only when the task earns the premium.',
    openrouterId: 'anthropic/claude-sonnet-5',
  },
  'claude-sonnet-4-6': {
    tagline: 'The mid-tier that started eating the flagship’s lunch — most of Opus 4.6 at $3/$15.',
    bestFor: ['Production coding and integrations', 'Content generation at scale', '1M-context work without flagship pricing'],
    watchOut: 'For the hardest reasoning and agentic-coding tasks, Opus 4.8 still pulls ahead.',
    creatorUse: 'The reliable default for content-engine workflows — route to Opus 4.8 only when the task earns it.',
    openrouterId: 'anthropic/claude-sonnet-4.6',
  },
  'claude-opus-4-6': {
    tagline: 'Previous reasoning + long-context flagship — superseded by Opus 4.8.',
    bestFor: [
      'Abstract reasoning (#1 ARC-AGI-2, 68.8%)',
      'Computer-use agents (#1 OSWorld, 72.7%)',
      '1M-context research synthesis and long agent sessions',
      'Parallel agent orchestration (Agent Teams)',
    ],
    watchOut: 'Premium pricing. For high-volume routine steps, route to a cheaper model.',
    creatorUse: 'The reasoning brain behind serious creator OS builds and multi-file code generation.',
    openrouterId: 'anthropic/claude-opus-4.6',
  },
  'claude-opus-4-5': {
    tagline: 'Previous Anthropic flagship — still strong at coding, superseded by 4.6.',
    bestFor: ['Coding (80.9% SWE-bench Verified)', 'Workloads not yet migrated to 4.6'],
    openrouterId: 'anthropic/claude-opus-4.5',
  },
  'claude-sonnet-4-5': {
    tagline: 'The workhorse — production coding and content at mid-tier cost.',
    bestFor: ['Standard coding and integrations', 'Content generation at scale', 'Moderate-complexity production tasks'],
    creatorUse: 'The reliable default for content-engine workflows.',
    openrouterId: 'anthropic/claude-sonnet-4.5',
  },
  'claude-haiku-4-5': {
    tagline: 'Fast and cheap — classification, routing, high-volume extraction.',
    bestFor: ['Routing and classification', 'Real-time chat', 'High-volume metadata tagging'],
    openrouterId: 'anthropic/claude-haiku-4.5',
  },
  'grok-4-6': {
    tagline: 'xAI flagship from 12 August to 21 September 2026: same-scale agent refresh of 4.5, AA Index 61, $2/$6 under 200k. No Starlight arena receipt yet.',
    bestFor: [
      'Long-running coding and knowledge-work agents on the xAI API',
      'First-pass app and visual structure work (vendor-stated focus)',
      'Frontier-priced loops that must stay under the 200k prompt cliff',
    ],
    watchOut: 'Not a documented new base model. Cached input rose to $0.50. Price doubles past 200k prompt tokens. Do not treat vendor or AA tables as SIS Model Arena winners.',
    creatorUse: 'Use for multi-step build loops; keep Claude on receipt-gated SIS arena work until a Grok 4.6 JSON receipt exists.',
    openrouterId: 'x-ai/grok-4.6',
  },
  'grok-4-3': {
    tagline: 'Previous cheap-frontier Grok — superseded as flagship by Grok 4.6 on 12 August 2026.',
    bestFor: [
      'High-volume cost-sensitive inference (classification, extraction, summarization)',
      'Native video-input and voice-cloning workflows',
    ],
    watchOut: 'Context window dropped 2M → 1M; per-token price doubles past 200K tokens in a single request; reasoning is always-on so trivial calls cost slightly more.',
    creatorUse: 'Native video input removes a transcription step for footage analysis; Custom Voices enables narration and conversational agents at a flat per-minute rate.',
    openrouterId: 'x-ai/grok-4.3',
  },
  'grok-4-1': {
    tagline: 'Previous Grok flagship — 2M context, superseded by Grok 4.3.',
    bestFor: ['Workloads not yet migrated to 4.3', '2M-context tasks (4.3 dropped to 1M)'],
    openrouterId: 'x-ai/grok-4.1',
  },
  'gpt-5-5': {
    tagline: 'OpenAI’s agentic flagship at its April 2026 launch: best-in-class computer-use and knowledge-work scores at the time, at double the price.',
    bestFor: [
      'Terminal-agent and Codex-style autonomous loops',
      'Computer-use / OSWorld automation',
      'Long-context reasoning over large codebases and corpora',
    ],
    watchOut: 'Output is $30/1M and the published 1M context can shrink in practice (~258K reported in Codex). The 2x price only pays off if your workload is output-heavy enough to capture the ~40% token-efficiency savings. Trails Opus 4.8 on GDPval-AA and SWE-Bench Pro.',
    creatorUse: 'Strong for multi-step agentic pipelines and long-document synthesis; for real-time voice use the separate gpt-realtime-2 family, not GPT-5.5 directly.',
    openrouterId: 'openai/gpt-5.5',
  },
  'gpt-5-2-pro': {
    tagline: 'Previous OpenAI flagship — superseded by GPT-5.5.',
    bestFor: ['Workloads not yet migrated to GPT-5.5', 'Broad multimodal reasoning'],
    watchOut: 'Reasoning benchmarks trail current-generation flagships.',
    openrouterId: 'openai/gpt-5.2-pro',
  },
  'gemini-4-argon': {
    tagline:
      'Google DeepMind’s October 2026 flagship — 1M native multimodal context and $2/$10 introductory pricing, with a published Round 6 Starlight Arena receipt.',
    bestFor: [
      'Whole-repository + video/image/PDF synthesis in a 1,048,576-token window',
      'High-throughput TypeScript/Next.js and UI component builds at $2/$10 ($0.10 cached input)',
      'Multi-agent tool routing with adjustable thinking depth (low, medium, high)',
    ],
    watchOut:
      'Introductory $2/$10 ($0.10 cached) pricing runs through 30 November 2026. In Starlight Arena Round 6, Argon required thinking=high to catch subtle governance/provenance pushback prompts — at thinking=low it optimizes for speed over specification critique.',
    creatorUse:
      'The new default for 1M-context multimodal ingestion, video-to-code UI synthesis, and warm-cache repository sessions; keep Claude Opus 5 or Fable 5.1 on long-form literary prose and adversarial review.',
    openrouterId: 'google/gemini-4-argon',
  },
  'gemini-3-pro': {
    tagline: 'Prior Gemini Pro tier — superseded by the Gemini 3.5 line (Flash GA, Pro in preview).',
    bestFor: ['Workloads not yet migrated to Gemini 3.5', '2M-context multimodal tasks'],
    openrouterId: 'google/gemini-3-pro',
  },
  'gpt-oss': {
    tagline: 'OpenAI’s open-weight family — Apache 2.0 reasoning that fits on one GPU or a laptop.',
    bestFor: [
      'Local-first, privacy-sensitive products (gpt-oss-20b offline on 16GB)',
      'Single-GPU reasoning workloads (gpt-oss-120b on one 80GB card)',
      'Cost-controlled agentic loops with no per-token meter or vendor lock-in',
    ],
    watchOut: 'Open weights are not free inference — self-hosting the 120b only pencils out at high steady volume or under data-residency rules; otherwise a hosted endpoint at ~$0.04-$0.15/1M is cheaper. Requires OpenAI’s harmony response format. No longer tops open-model leaderboards.',
    creatorUse: 'Run gpt-oss-20b locally via Ollama/LM Studio for offline drafting, agent prototyping, and any workflow where prompts/outputs can’t leave the machine.',
    openrouterId: 'openai/gpt-oss-120b',
  },
  'gemma-4': {
    tagline: 'Google’s open-weight flagship: a 31B frontier-tier model on one GPU, now Apache 2.0.',
    bestFor: [
      'Local-first / privacy-sensitive products (on-prem, healthcare, legal, finance)',
      'Cost-conscious agentic systems (26B A4B MoE + vLLM)',
      'Commercial fine-tuning under a clean license',
    ],
    watchOut: 'Academic benchmark jumps (AIME 89.2%, GPQA 84.3%) are largely Google’s own evals — vendor-claimed until reproduced. Qwen3.7-Max narrowly out-scores it on pure reasoning.',
    creatorUse: 'Run the 12B locally for offline multimodal work (image/audio on a 16GB laptop); 31B for on-prem RAG and coding where data can’t leave your box.',
    openrouterId: 'google/gemma-4-31b',
  },
  'llama-4-maverick': {
    tagline: 'Meta’s open flagship by default — permissively licensed and multimodal, but no longer leading the open pack.',
    bestFor: ['Permissively-licensed self-hosting in your own VPC', 'Native open-weight multimodal (text+image) work', 'Long-context reasoning via the 10M-token Scout sibling'],
    watchOut: 'A data-center model (8x H100 for Maverick FP8), not a consumer-GPU one, and its benchmarks now trail DeepSeek V4, Qwen3.7-Max and Kimi K2.6. The headline 1417 LMArena Elo was an experimental variant, not the public weights.',
    creatorUse: 'Self-host Scout on a single H100 for whole-corpus (10M context) multimodal drafting where you need data control and zero per-token cost.',
    openrouterId: 'meta-llama/llama-4-maverick',
  },
  'deepseek-v4-pro-0813': {
    tagline: 'A 1.6T MoE with a vendor-reported 96.4% on SWE-bench Verified and last on agentic coding \u2014 read both numbers.',
    bestFor: [
      'Verifiable, well-specified coding tasks at low cost per test',
      'Long-context work (1M in, up to 384K out)',
      'Teams that benchmark on their own tasks before trusting a headline',
    ],
    watchOut: '96.4% on SWE-bench Verified yet last of seven frontier peers on LiveBench agentic coding \u2014 a headline score here does not predict agent behaviour. Prices rose up to 12x on 2026-08-16 and now vary peak/off-peak. Vendor figures await independent proof.',
    creatorUse: 'Cheap bulk generation where output is checkable. Do not hand it long autonomous loops on this evidence.',
    openrouterId: 'deepseek/deepseek-v4-pro-0813',
  },
  'deepseek-v4': {
    tagline: 'Open-weight frontier-class coding at one-sixth the price — MIT-licensed, 1M context, self-hostable.',
    bestFor: ['Budget coding agents at scale', 'Open-weight self-hosting and fine-tuning', 'Cost-anchor for routing decisions'],
    watchOut: 'Trails the closed frontier (Opus 4.8, GPT-5.5) on agentic SWE, security, and hardest reasoning; CAISI puts it ~8 months behind. Many spec-sheet numbers are vendor-claimed, and the compressed 1M context can degrade exact long-context retrieval.',
    creatorUse: 'Run a capable coding agent on your own hardware (Flash, 284B) without per-token API costs, or use the cheap Pro API for reasoning work.',
    openrouterId: 'deepseek/deepseek-v4-pro',
  },
  'deepseek-v3-2': {
    tagline: 'Prior DeepSeek line — superseded by V4 (open-weight, MIT).',
    bestFor: ['Workloads not yet migrated to V4'],
    openrouterId: 'deepseek/deepseek-v3.2',
  },
  'kimi-k2-6': {
    tagline: 'The open-weight model that ties GPT-5.5-class coding at one-eighth the price.',
    bestFor: [
      'Long-horizon agentic coding and Agent Swarm workloads',
      'Self-hosting near-frontier coding quality under a permissive license',
      'Cost-sensitive, high-volume agentic pipelines',
    ],
    watchOut: 'Most coding/reasoning benchmarks are Moonshot’s own evals (vendor-claimed); it trails Opus 4.8 and GPT-5.5 on the neutral intelligence index and on SWE-Bench Verified. Running a 1T MoE well is a real infra project.',
    creatorUse: 'Cheap, self-hostable engine for code generation, UI/UX scaffolding, and multi-agent research swarms where you want frontier-ish quality without frontier pricing or data leaving your environment.',
    openrouterId: 'moonshotai/kimi-k2.6',
  },
  'qwen3-8-27b': {
    tagline: 'Apache 2.0 multimodal weights small enough to run yourself \u2014 the licence is the story.',
    bestFor: [
      'Self-hosted and air-gapped deployments',
      'Commercial use without a revenue-share clause',
      'Local multimodal work (text, image, video in) at 27.8B',
    ],
    watchOut: 'Alibaba\u2019s published comparison leads on all four benchmarks it chose to report \u2014 the shape of a vendor-selected set. No first-party hosted API pricing exists yet, so \u201cfree\u201d means self-hosted, and you pay in GPUs.',
    creatorUse: 'The private lane: run creator workloads on your own hardware when the content should never leave the building.',
  },
  'qwen3-7-max': {
    tagline: 'Alibaba’s closed-weight agent flagship: top-5 intelligence, 1M context, and 35-hour autonomy at half the Western-frontier price.',
    bestFor: [
      'High-volume, verifiable long-horizon agentic workloads',
      'Teams on the Anthropic Messages protocol wanting a cheaper drop-in to trial',
      'Context-heavy agents that benefit from the 90% cached-input discount',
    ],
    watchOut: 'Closed-weight / API-only (no self-host), undisclosed architecture, and a verbose reasoner whose effective cost-per-task exceeds the per-token rate; trails Opus 4.8 on aggregate and hardest coding.',
    creatorUse: 'Drive long autonomous coding/optimization runs and batch refactors via Claude Code or Qwen Code; route expensive-failure work to Opus.',
    openrouterId: 'qwen/qwen3.7-max',
  },
  'mistral-large-3': {
    tagline: 'Europe’s 675B open-weight frontier: Apache 2.0, runs on one node, sovereign by design.',
    bestFor: ['EU data-residency / GDPR-bound workloads', 'Multilingual knowledge work and RAG', 'Self-hosted frontier inference (FP8 on 8x H200)'],
    watchOut: 'Trails dedicated reasoners on hard reasoning (GPQA Diamond ~44%); reasoning variant promised but not yet shipped as of June 2026.',
    creatorUse: 'Run a sovereign, frontier-class assistant on your own hardware at $0 per-token, or call the API at $0.50/$1.50.',
    openrouterId: 'mistralai/mistral-large-2512',
  },
  'phi-4': {
    tagline: 'MIT-licensed small models that punch above their weight — and run on your laptop for $0 per token.',
    bestFor: [
      'On-device and edge inference (3.8B mini in ~3-4GB VRAM)',
      'Privacy-sensitive / regulated workloads with fully local hosting',
      'High-volume, well-scoped STEM, extraction, and function-calling tasks',
    ],
    watchOut: 'Base Phi-4 has only a 16K context window, and the vision model is a math/diagram specialist, not a general multimodal model. Most reasoning/vision benchmarks are vendor-claimed.',
    creatorUse: 'Local document AI, on-device assistants, STEM tutoring, screen/UI automation, and offline drafting — no API cost, full data control.',
    openrouterId: 'microsoft/phi-4',
  },
  'qwen3-coder-next': {
    tagline: 'The efficiency breakthrough — 70.6% SWE-bench at 3B active params, Apache 2.0.',
    bestFor: ['Edge / on-device coding', 'Cost-optimized coding agents', 'Open-weight coding pipelines'],
    creatorUse: 'Run a capable coding agent locally without API costs.',
    openrouterId: 'qwen/qwen3-coder-next',
  },
  'command-a-reasoning': {
    tagline: 'Enterprise RAG + retrieval with EU residency.',
    bestFor: ['Enterprise RAG pipelines', 'EU-resident reasoning', 'Tool-use + retrieval workloads'],
    openrouterId: 'cohere/command-a-reasoning',
  },
}

export function getEditorial(modelId: string): ModelEditorial | undefined {
  return MODEL_EDITORIAL[modelId]
}
