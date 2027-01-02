'use client'

import { useMemo, useState, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'

import {
  frontierStack,
  frontierStackTotals,
  type FrontierLayerId,
  type FrontierLayer,
  type FrontierTool,
} from '@/components/affiliates/frontier-stack'

const stackHero = '/images/frontier-stack/stack-architecture-20270102.jpg'

/** Fine-grain film noise over the page plate; static, subtle, GPU-cheap. */
const NOISE_BACKGROUND = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E")`

export interface PartnerRegisterEntry {
  id: string
  name: string
  status: string
}

/* ── Legacy curated bench (pre-eight-layer picks, kept for link stability) ── */

type CategoryId =
  | 'templates'
  | 'agents'
  | 'infra'
  | 'databases'
  | 'devtools'
  | 'selfhost'

interface BenchItem {
  id: string
  title: string
  description: string
  category: CategoryId
  url: string
  tags: string[]
}

interface BenchCategoryMeta {
  id: CategoryId
  label: string
  title: string
  tagline: string
}

const benchCategories: BenchCategoryMeta[] = [
  {
    id: 'templates',
    label: 'AI app templates',
    title: 'Starters worth cloning',
    tagline: 'Starter repositories I would clone first.',
  },
  {
    id: 'agents',
    label: 'Agent frameworks',
    title: 'Orchestration primitives',
    tagline: 'The frameworks I reach for when building autonomous systems.',
  },
  {
    id: 'infra',
    label: 'Infrastructure and hosting',
    title: 'Where it runs',
    tagline: 'From edge functions to GPU clusters — the boring stuff that matters.',
  },
  {
    id: 'databases',
    label: 'Databases and memory',
    title: 'State and recall',
    tagline: 'Vectors, rows, caches, and everything agents need to remember.',
  },
  {
    id: 'devtools',
    label: 'Developer tools',
    title: 'Daily drivers',
    tagline: 'The editors and CLIs that ship my code.',
  },
  {
    id: 'selfhost',
    label: 'OSS and self-host',
    title: 'Run it yourself',
    tagline: 'Open-source stacks when you want full control.',
  },
]

const benchItems: BenchItem[] = [
  // ── AI app templates ──
  {
    id: 'vercel-ai-chatbot',
    title: 'Vercel AI Chatbot',
    description: 'Full-featured Next.js AI chatbot template with streaming, auth, and persistence built-in.',
    category: 'templates',
    url: 'https://vercel.com/templates/ai/nextjs-ai-chatbot?utm_source=frankxai',
    tags: ['Next.js', 'Vercel AI SDK', 'Free'],
  },
  {
    id: 'v0',
    title: 'v0 by Vercel',
    description: 'AI-powered UI generation. Describe a component, get production-ready React and Tailwind.',
    category: 'templates',
    url: 'https://v0.dev?utm_source=frankxai',
    tags: ['AI UI', 'Free tier'],
  },
  {
    id: 'supabase-rag',
    title: 'Supabase AI Chat',
    description: 'RAG template with pgvector, embeddings, and doc search. Ship a knowledge assistant in a day.',
    category: 'templates',
    url: 'https://github.com/supabase-community/nextjs-openai-doc-search?utm_source=frankxai',
    tags: ['Supabase', 'RAG', 'Open source'],
  },
  {
    id: 'claude-artifacts',
    title: 'Claude Artifacts Template',
    description: 'Starter for building Claude-powered apps with artifact streaming and tool use.',
    category: 'templates',
    url: 'https://github.com/anthropics/claude-artifacts-example?utm_source=frankxai',
    tags: ['Anthropic', 'Open source'],
  },
  {
    id: 'langchain-templates',
    title: 'LangChain Template Hub',
    description: 'Production patterns for RAG, agents, and evals. Good reference architectures to learn from.',
    category: 'templates',
    url: 'https://templates.langchain.com?utm_source=frankxai',
    tags: ['LangChain', 'Multi-agent'],
  },

  // ── Agent frameworks ──
  {
    id: 'claude-agent-sdk',
    title: 'Claude Agent SDK',
    description: 'Anthropic\u2019s official agent framework. Tool use, MCP, subagents, and deep orchestration primitives.',
    category: 'agents',
    url: 'https://docs.anthropic.com/en/docs/agent-sdk?utm_source=frankxai',
    tags: ['Anthropic', 'Production'],
  },
  {
    id: 'mastra',
    title: 'Mastra',
    description: 'TypeScript-native AI framework with agents, workflows, and evals. The Next.js of agent frameworks.',
    category: 'agents',
    url: 'https://mastra.ai?utm_source=frankxai',
    tags: ['TypeScript', 'Open source'],
  },
  {
    id: 'openai-agents',
    title: 'OpenAI Agents SDK',
    description: 'Official OpenAI agents framework. Clean primitives for handoffs, guardrails, and tracing.',
    category: 'agents',
    url: 'https://github.com/openai/openai-agents-python?utm_source=frankxai',
    tags: ['OpenAI', 'Python'],
  },
  {
    id: 'langgraph',
    title: 'LangGraph',
    description: 'Graph-based agent orchestration with state machines, cycles, and human-in-the-loop checkpoints.',
    category: 'agents',
    url: 'https://langchain-ai.github.io/langgraph/?utm_source=frankxai',
    tags: ['LangChain', 'Graph'],
  },
  {
    id: 'crewai',
    title: 'CrewAI',
    description: 'Multi-agent coordination with roles, tasks, and processes. Simple mental model for crew-based workflows.',
    category: 'agents',
    url: 'https://crewai.com?utm_source=frankxai',
    tags: ['Multi-agent', 'Python'],
  },

  // ── Infrastructure and hosting ──
  {
    id: 'railway',
    title: 'Railway',
    description: 'One-click deploy for anything with a Dockerfile. The easiest way to run backends and side projects.',
    category: 'infra',
    url: 'https://railway.app?utm_source=frankxai',
    tags: ['Deploy', 'PaaS'],
  },
  {
    id: 'vercel',
    title: 'Vercel',
    description: 'The Next.js cloud. Edge functions, preview deploys, and the best DX for frontend work.',
    category: 'infra',
    url: 'https://vercel.com?utm_source=frankxai',
    tags: ['Edge', 'Free tier'],
  },
  {
    id: 'cloudflare-workers',
    title: 'Cloudflare Workers',
    description: 'Global edge compute with sub-millisecond cold starts. Durable Objects and Workers AI included.',
    category: 'infra',
    url: 'https://workers.cloudflare.com?utm_source=frankxai',
    tags: ['Edge', 'Free tier'],
  },
  {
    id: 'modal',
    title: 'Modal',
    description: 'Serverless GPU for Python. Spin up H100s from a decorator, pay only for inference time.',
    category: 'infra',
    url: 'https://modal.com?utm_source=frankxai',
    tags: ['GPU', 'Serverless'],
  },
  {
    id: 'runpod',
    title: 'RunPod',
    description: 'GPU cloud with community and secure instances. The cheapest way to fine-tune and host models.',
    category: 'infra',
    url: 'https://runpod.io?utm_source=frankxai',
    tags: ['GPU', 'Cloud'],
  },
  {
    id: 'hetzner',
    title: 'Hetzner',
    description: 'Budget dedicated servers in Germany. Unreasonably cheap for anything CPU-heavy and always-on.',
    category: 'infra',
    url: 'https://hetzner.com?utm_source=frankxai',
    tags: ['Budget', 'EU'],
  },

  // ── Databases and memory ──
  {
    id: 'supabase',
    title: 'Supabase',
    description: 'Postgres with pgvector, auth, storage, and realtime. The open-source Firebase I actually use.',
    category: 'databases',
    url: 'https://supabase.com?utm_source=frankxai',
    tags: ['Open source', 'Postgres'],
  },
  {
    id: 'neon',
    title: 'Neon',
    description: 'Serverless Postgres with branching. Clone your database like a git branch for every preview deploy.',
    category: 'databases',
    url: 'https://neon.tech?utm_source=frankxai',
    tags: ['Serverless', 'Postgres'],
  },
  {
    id: 'turso',
    title: 'Turso',
    description: 'Edge SQLite built on libSQL. Millisecond reads globally, perfect for user-scoped data.',
    category: 'databases',
    url: 'https://turso.tech?utm_source=frankxai',
    tags: ['Edge', 'SQLite'],
  },
  {
    id: 'upstash',
    title: 'Upstash Redis',
    description: 'Serverless Redis with HTTP access. Perfect for rate limiting, queues, and edge caching.',
    category: 'databases',
    url: 'https://upstash.com?utm_source=frankxai',
    tags: ['Serverless', 'Cache'],
  },
  {
    id: 'pinecone',
    title: 'Pinecone',
    description: 'Managed vector database. When you need search at billions of vectors without operating infra.',
    category: 'databases',
    url: 'https://pinecone.io?utm_source=frankxai',
    tags: ['Vector', 'Managed'],
  },
  {
    id: 'mem0',
    title: 'Mem0',
    description: 'Memory layer for agents with user, session, and agent scopes. Drop-in persistence for LLM apps.',
    category: 'databases',
    url: 'https://mem0.ai?utm_source=frankxai',
    tags: ['Open source', 'Agent memory'],
  },

  // ── Developer tools ──
  {
    id: 'cursor',
    title: 'Cursor',
    description: 'AI-first code editor forked from VS Code. Composer and agent mode make rewrites feel trivial.',
    category: 'devtools',
    url: 'https://cursor.com?utm_source=frankxai',
    tags: ['Editor', 'AI'],
  },
  {
    id: 'claude-code',
    title: 'Claude Code',
    description: 'Anthropic\u2019s CLI agent. Lives in your terminal, reads your repo, ships real PRs.',
    category: 'devtools',
    url: 'https://claude.com/claude-code?utm_source=frankxai',
    tags: ['Anthropic', 'Terminal'],
  },
  {
    id: 'continue',
    title: 'Continue.dev',
    description: 'Open-source Copilot alternative. Bring your own model, configure your own rules.',
    category: 'devtools',
    url: 'https://continue.dev?utm_source=frankxai',
    tags: ['Open source', 'Editor'],
  },
  {
    id: 'cline',
    title: 'Cline',
    description: 'Autonomous VS Code agent that reads, writes, and executes across your workspace.',
    category: 'devtools',
    url: 'https://github.com/cline/cline?utm_source=frankxai',
    tags: ['VS Code', 'Open source'],
  },
  {
    id: 'bolt-diy',
    title: 'Bolt.diy',
    description: 'Open-source Bolt with bring-your-own-model. Full-stack apps from a prompt, locally.',
    category: 'devtools',
    url: 'https://bolt.diy?utm_source=frankxai',
    tags: ['Open source', 'Web builder'],
  },

  // ── OSS and self-host ──
  {
    id: 'ollama',
    title: 'Ollama',
    description: 'Run LLMs locally with one command. Llama, Mistral, Qwen, and everything in between.',
    category: 'selfhost',
    url: 'https://ollama.com?utm_source=frankxai',
    tags: ['Local', 'Open source'],
  },
  {
    id: 'openwebui',
    title: 'OpenWebUI',
    description: 'ChatGPT alternative UI you can self-host. Multi-model, RAG, and function calling out of the box.',
    category: 'selfhost',
    url: 'https://openwebui.com?utm_source=frankxai',
    tags: ['Self-host', 'Open source'],
  },
  {
    id: 'librechat',
    title: 'LibreChat',
    description: 'Multi-model team chat with plugins, agents, and auth. Great for internal AI tooling.',
    category: 'selfhost',
    url: 'https://librechat.ai?utm_source=frankxai',
    tags: ['Self-host', 'Team'],
  },
  {
    id: 'dify',
    title: 'Dify',
    description: 'Visual LLM app builder. Design flows, prompts, and RAG pipelines without writing glue code.',
    category: 'selfhost',
    url: 'https://dify.ai?utm_source=frankxai',
    tags: ['Visual', 'Open source'],
  },
  {
    id: 'n8n',
    title: 'n8n',
    description: 'Workflow automation with AI nodes. Zapier with code, self-hostable, and agent-ready.',
    category: 'selfhost',
    url: 'https://n8n.io?utm_source=frankxai',
    tags: ['Workflow', 'Open source'],
  },
]

/* ── Layer card ── */

function LayerToolCard({ tool, layer }: { tool: FrontierTool; layer: FrontierLayer }) {
  const hop = tool.referral.kind === 'hop' ? tool.referral : null

  return (
    <article
      id={`stack-layer-${tool.id}`}
      className="group relative flex h-full scroll-mt-32 flex-col gap-5 rounded-2xl border border-white/[0.07] bg-[#0d1218]/80 p-6 transition-[border-color] duration-300 hover:border-white/[0.16] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.05)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-cyan-400/20 bg-cyan-500/[0.08] text-xs font-semibold text-cyan-300"
          >
            {layer.index}
          </span>
          <h3 className="text-base font-semibold tracking-tight text-white">{tool.name}</h3>
        </div>
        <ArrowUpRight
          aria-hidden="true"
          className="mt-1 h-4 w-4 shrink-0 text-white/50 transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
          strokeWidth={1.5}
        />
      </div>

      <dl className="flex flex-1 flex-col gap-3">
        <div>
          <dt className="text-xs font-semibold text-emerald-300/90">Why it earns the slot</dt>
          <dd className="mt-1 text-sm leading-relaxed text-white/75">{tool.why}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-cyan-300/90">Trade-off</dt>
          <dd className="mt-1 text-sm leading-relaxed text-white/75">{tool.tradeoff}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-white/45">In the Starlight estate</dt>
          <dd className="mt-1 text-sm leading-relaxed text-white/60">{tool.integration}</dd>
        </div>
      </dl>

      <div className="mt-auto flex flex-col gap-2">
        {hop ? (
          <>
            <a
              href={hop.route}
              target="_blank"
              rel="sponsored noopener"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-5 py-2 text-sm font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
            >
              Open {tool.name} (referral)
            </a>
            <p className="text-xs leading-relaxed text-white/55">{hop.note}</p>
          </>
        ) : (
          <a
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.04] px-5 py-2 text-sm font-semibold text-white/90 transition-colors hover:border-white/25 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
          >
            Official site
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </a>
        )}
      </div>
    </article>
  )
}

/* ── Main client ── */

export default function StackGalleryClient({
  children,
  register = [],
}: {
  children?: ReactNode
  register?: readonly PartnerRegisterEntry[]
}) {
  const [activeLayer, setActiveLayer] = useState<'all' | FrontierLayerId>('all')
  const reduceMotion = useReducedMotion() ?? false
  const registerIds = useMemo(() => new Set(register.map((entry) => entry.id)), [register])

  const visibleLayers = useMemo(
    () =>
      activeLayer === 'all'
        ? frontierStack
        : frontierStack.filter((layer) => layer.id === activeLayer),
    [activeLayer],
  )

  const gallery = (
    <div id="gallery" className="mx-auto max-w-6xl scroll-mt-24 px-6 pb-8 pt-16">
      {visibleLayers.map((layer) => (
        <section
          key={layer.id}
          aria-labelledby={`layer-${layer.id}-heading`}
          className="pb-20 last:pb-0"
        >
          <div className="mb-8 max-w-2xl">
            <p className="text-sm font-medium text-emerald-300/90">Layer {layer.index}</p>
            <h2
              id={`layer-${layer.id}-heading`}
              className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              {layer.name}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-white/70">{layer.summary}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {layer.tools.map((tool) => (
              <LayerToolCard key={tool.id} tool={tool} layer={layer} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#070a0d] text-white">
      {/* Ambient light + fine noise */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(16,185,129,0.06),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_72%,rgba(6,182,212,0.045),transparent_45%)]" />
        <div
          className="absolute inset-0 opacity-[0.035] mix-blend-overlay"
          style={{ backgroundImage: NOISE_BACKGROUND }}
        />
      </div>

      <div className="relative z-10">
        {/* ── Hero ── */}
        <section className="relative isolate flex min-h-[92svh] items-end overflow-hidden">
          <Image
            src={stackHero}
            alt="Dark macro photograph of an obsidian glass and anodized slate monolith in eight tiers, with emerald and cyan optical channels and one gold accent edge."
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070a0d] via-[#070a0d]/60 to-[#070a0d]/15"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070a0d]/75 via-transparent to-transparent"
          />
          <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-16 pt-40 sm:pb-20">
            <p className="text-sm font-medium text-emerald-300/90">
              Reference architecture · January 2027
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-6xl">
              The FrankX stack in eight layers
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
              {frontierStackTotals.layers} layers, {frontierStackTotals.tools} tools, and the
              trade-off written next to every entry. Each card links to the official page; the
              single referral route on this page is marked where it appears.
            </p>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/70">
              Looking for the instruments built here: calculators, canvases, decision atlases?{' '}
              <Link
                href="/tools"
                className="text-white/85 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white/60"
              >
                They live at /tools
              </Link>
              .
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#gallery"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-5 py-2 text-sm font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
              >
                Browse the layers
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </a>
              <Link
                href="/affiliates"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-5 py-2 text-sm font-medium text-white/85 transition-colors hover:border-white/40 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                Affiliate disclosure
              </Link>
            </div>
          </div>
        </section>

        {/* ── Layer filter tabs ── */}
        <div className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#070a0d]/90 backdrop-blur-md">
          <div
            role="group"
            aria-label="Filter the stack by layer"
            className="mx-auto flex max-w-6xl flex-wrap gap-2 px-6 py-3"
          >
            {[
              { id: 'all' as const, label: `All ${frontierStackTotals.tools}` },
              ...frontierStack.map((layer) => ({
                id: layer.id as FrontierLayerId,
                label: `${layer.index}. ${layer.name}`,
              })),
            ].map((tab) => {
              const isActive = activeLayer === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveLayer(tab.id)}
                  className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 ${
                    isActive
                      ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                      : 'border-white/[0.08] bg-white/[0.03] text-white/60 hover:border-white/[0.18] hover:text-white/90'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* ── Gallery (motion-gated by prefers-reduced-motion) ── */}
        {reduceMotion ? (
          gallery
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeLayer}
              initial={false}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              {gallery}
            </motion.div>
          </AnimatePresence>
        )}

        {/* ── Partner workflows ── */}
        <div className="border-t border-white/[0.06]">{children}</div>

        {/* ── Partner register ── */}
        {register.length > 0 && (
          <section
            aria-labelledby="partner-register-heading"
            className="mx-auto max-w-6xl border-t border-white/[0.06] px-6 py-16"
          >
            <h2
              id="partner-register-heading"
              className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              Partner register
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-white/70">
              These tools have a program on record, but no verified referral route is live. A
              /go/ link to any of them resolves to this register: the recommendation stands, the
              commission does not.
            </p>
            <ul className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              {register.map((entry) => (
                <li
                  key={entry.id}
                  id={entry.id}
                  className="scroll-mt-32 border-l border-white/[0.08] pl-4"
                >
                  <p className="text-sm font-semibold text-white/85">{entry.name}</p>
                  <p className="mt-1 text-sm leading-relaxed text-white/55">{entry.status}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ── Curated bench ── */}
        <section
          aria-labelledby="curated-bench-heading"
          className="mx-auto max-w-6xl border-t border-white/[0.06] px-6 py-16"
        >
          <div className="max-w-2xl">
            <h2
              id="curated-bench-heading"
              className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              Curated before the eight-layer map
            </h2>
            <p className="mt-3 text-base leading-relaxed text-white/70">
              These picks predate the layer architecture above. They stay listed so old links and
              /go/ fallbacks keep landing somewhere honest.
            </p>
          </div>
          <div className="mt-10 grid gap-x-10 lg:grid-cols-2">
            {benchCategories.map((category) => {
              const categoryItems = benchItems.filter((item) => item.category === category.id)
              if (categoryItems.length === 0) return null
              return (
                <section
                  key={category.id}
                  aria-labelledby={`bench-${category.id}-heading`}
                  className="border-t border-white/[0.06] py-8 first:border-t-0 lg:col-span-1 lg:first:border-t-0"
                >
                  <p className="text-sm font-medium text-cyan-300/80">{category.label}</p>
                  <h3
                    id={`bench-${category.id}-heading`}
                    className="mt-1.5 text-lg font-semibold tracking-tight text-white"
                  >
                    {category.title}
                  </h3>
                  <ul>
                    {categoryItems.map((item) => (
                      <li
                        key={item.id}
                        id={registerIds.has(item.id) ? `bench-${item.id}` : item.id}
                        className="scroll-mt-32 py-4"
                      >
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-baseline gap-1.5 text-base font-semibold text-white/90 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
                        >
                          {item.title}
                          <ArrowUpRight
                            aria-hidden="true"
                            className="h-4 w-4 self-center text-white/45 transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
                            strokeWidth={1.5}
                          />
                        </a>
                        <p className="mt-1 text-sm leading-relaxed text-white/60">
                          {item.description}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          {item.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-white/[0.06] bg-white/[0.03] px-2.5 py-0.5 text-[11px] font-medium text-white/50"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
        </section>

        {/* ── Workstation Lab ── */}
        <section aria-labelledby="workstation-lab-heading" className="mx-auto max-w-6xl px-6 pb-2">
          <div className="flex flex-col gap-6 border-t border-white/[0.06] py-7 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl">
              <h2 id="workstation-lab-heading" className="text-2xl font-semibold text-white">
                Workstation Lab
              </h2>
              <p className="mt-2 text-base leading-relaxed text-white/65">
                Compare the exact hardware, delivered cost and upgrade options for local AI and
                creative work.
              </p>
            </div>
            <Link
              href="/workstation-lab"
              className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-xl border border-white/20 px-4 py-2 text-sm font-medium text-white transition-colors hover:border-emerald-400/60 hover:text-emerald-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:self-auto"
            >
              Compare workstations <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* ── XR device guide ── */}
        <section aria-label="XR device guide" className="mx-auto max-w-6xl px-6 pb-2">
          <div className="flex flex-col gap-6 border-y border-white/[0.06] py-7 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-cyan-300/80">XR hardware guide</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">
                Choose glasses for the work you do.
              </h2>
              <p className="mt-2 text-base leading-relaxed text-white/65">
                Starlight compares VR headsets, display glasses and camera glasses by workflow.
                Each choice includes its source, setup and a reason to wait.
              </p>
            </div>
            <a
              href="https://starlight.technology/xr"
              className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-xl border border-white/20 px-4 py-2 text-sm font-medium text-white transition-colors hover:border-emerald-400/60 hover:text-emerald-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:self-auto"
            >
              Compare XR devices <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>
        </section>

        {/* ── Footer note ── */}
        <div className="mx-auto max-w-6xl px-6 pb-24 pt-10 text-center">
          <p className="text-sm text-white/60">
            Built by Frank. Referral links are marked where they exist; everything else links
            editorially. Full disclosure lives on{' '}
            <Link
              href="/affiliates"
              className="text-emerald-300 underline underline-offset-4 transition-colors hover:text-emerald-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
            >
              the affiliates page
            </Link>
            .
          </p>
        </div>
      </div>
    </main>
  )
}
