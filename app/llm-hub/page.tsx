import Link from 'next/link'
import { ArrowRight, Compass, Zap, Code2, FileJson } from 'lucide-react'
import { CapabilityCategoryGrid } from '@/components/llm-hub/CapabilityCategoryGrid'
import { ProviderCard } from '@/components/llm-hub/ProviderCard'
import { AgenticPlatformPill } from '@/components/llm-hub/AgenticPlatformPill'
import { ModelExplorer } from '@/components/llm-hub/ModelExplorer'
import { DecisionMatrix } from '@/components/llm-hub/DecisionMatrix'
import { CreatorStackCard } from '@/components/llm-hub/CreatorStackCard'
import { TaskRoutingPlayground } from '@/components/research/TaskRoutingPlayground'
import { CostCalculator } from '@/components/llm-hub/CostCalculator'
import { getAllPlatforms, getProviders, registryLastUpdated } from '@/lib/llm-hub/registry'
import { buildModelRows } from '@/lib/llm-hub/rows'
import { fetchLivePricing } from '@/lib/llm-hub/openrouter'
import { ldJson } from '@/lib/seo/jsonld'
import { CREATOR_STACKS } from '@/lib/llm-hub/creator-stacks'

export const revalidate = 3600

const SOURCES = [
  { name: 'OpenRouter', role: 'Live per-token pricing & availability (300+ models)', url: 'https://openrouter.ai/models' },
  { name: 'Artificial Analysis', role: 'Independent Intelligence Index, speed, latency', url: 'https://artificialanalysis.ai/leaderboards/models' },
  { name: 'LMArena', role: 'Crowdsourced human-preference Elo', url: 'https://lmarena.ai/' },
  { name: 'ARC Prize Foundation', role: 'ARC-AGI abstract reasoning benchmark', url: 'https://arcprize.org/' },
  { name: 'SWE-bench', role: 'Real-world software engineering tasks', url: 'https://www.swebench.com/' },
  { name: 'Vendor model cards', role: 'Self-reported benchmarks (labelled as such)', url: 'https://www.frankx.ai/ai-ops/models-2026' },
]

const DECISION_APIS = [
  {
    name: 'Cloudflare Clef',
    description: 'Clef-flash for short inputs on Workers AI. Clef-omni adds audio and video alongside text and images.',
    href: 'https://developers.cloudflare.com/changelog/post/2026-10-09-clef-omni-workers-ai/',
  },
  {
    name: 'OpenAI Decisions',
    description: 'GPT-6 Luna evaluates predicates, choices and ordered scores over text, JSON and images.',
    href: 'https://developers.openai.com/api/docs/guides/decisions',
  },
  {
    name: 'Gemini Decision 1',
    description: 'Typed answers with a separate confidence field. Accepts text, JSON, images, PDFs, audio and video.',
    href: 'https://aistudio.google.com/docs/decisions-api',
  },
  {
    name: 'Microsoft Decision 1.1',
    description: 'Probability scores over supplied options for text and image tasks. Microsoft lists Foundry, OpenRouter and Vercel availability.',
    href: 'https://commandline.microsoft.com/microsoft-decision-model-ga/',
  },
]

const FAQ = [
  {
    q: 'What is the best LLM in 2026?',
    a: 'There is no measured universal winner in this hub. The decision matrix proposes candidates for coding, games, writing, content and operational tasks. Select a model using the same task set, tools, context and acceptance criteria, then compare cost per accepted result. Our dedicated twelve-case Astra suite is defined but has not run.',
  },
  {
    q: 'How is this different from OpenRouter or Artificial Analysis?',
    a: 'OpenRouter supplies catalog pricing and routing; benchmark publishers provide their own evaluations. This hub connects selected model entries to workload candidates, creator workflows and public evaluation receipts. Editorial recommendations and third-party measurements retain their own evidence status.',
  },
  {
    q: 'Which is the cheapest frontier reasoning model?',
    a: 'Use the priced models in the explorer and calculator for a dated comparison. Gemini 3.5 Flash and Flash-Lite are different products. Token price alone cannot establish the cheapest accepted result: include failed attempts, tools and human correction.',
  },
  {
    q: 'What is the best agentic LLM in 2026?',
    a: 'Agent performance depends on the model together with its tools, memory, permissions and recovery strategy. Test completed work, tool errors, escalation, latency and total spending in that environment. Published benchmark scores can shortlist candidates; they do not establish a production winner for your workload.',
  },
  {
    q: 'Is the pricing live?',
    a: 'Where a model maps to OpenRouter, pricing is fetched live (hourly) and marked with a ⚡ icon and "via OpenRouter." Otherwise it comes from our curated registry. Always verify against the provider before relying on it for billing.',
  },
  {
    q: 'Can AI agents consume this hub?',
    a: 'Yes. Model rows with pricing provenance and registry evaluation status are available at /llm-hub.json. The versioned /llm-hub/manifest.json links models, editorial comparisons, candidate policies and public receipts. Treat editorial recommendations as hypotheses until task evidence qualifies them.',
  },
]

/** ISO date from the registry -> the long form the hero uses. */
function formatUpdated(iso: string): string {
  if (!iso) return 'recently'
  const d = new Date(`${iso}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return 'recently'
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

export default async function LlmHubPage() {
  const providers = getProviders()
  const platforms = getAllPlatforms()
  const live = await fetchLivePricing()
  const rows = buildModelRows(live)
  const liveCount = rows.filter((r) => r.live).length

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'LLM Provider Hub 2026',
    description: 'Categorized directory of every major LLM provider — frontier models, agentic platforms, pricing, capabilities.',
    itemListElement: providers.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Organization',
        '@id': `https://www.frankx.ai/llm-hub#${p.org.slug}`,
        name: p.org.name,
        url: p.org.url,
        description: p.org.one_liner,
        foundingDate: p.org.founded?.toString(),
        address: p.org.headquarters,
      },
    })),
  }
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.frankx.ai/' },
      { '@type': 'ListItem', position: 2, name: 'LLM Hub', item: 'https://www.frankx.ai/llm-hub' },
    ],
  }

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(itemListJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(breadcrumbJsonLd) }} />

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[#0a0a0b]" />
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(6,182,212,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.3) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
        <div
          className="absolute left-0 top-0 h-[40%] w-[60%]"
          style={{ background: 'radial-gradient(ellipse at top left, rgba(16,185,129,0.07) 0%, transparent 70%)', filter: 'blur(80px)' }}
        />
      </div>

      <main className="relative z-10">
        {/* Hero */}
        <section className="px-6 pb-12 pt-16">
          <div className="mx-auto max-w-6xl">
            <p className="mb-4 font-mono text-sm uppercase tracking-wider text-emerald-400">
              Frontier Intelligence Directory · Latest registry change {formatUpdated(registryLastUpdated())}
            </p>
            <h1 className="mb-6 text-4xl font-bold leading-tight md:text-5xl">
              LLM Provider Hub <span className="text-white/40">2026</span>
            </h1>
            <p className="mb-4 max-w-3xl text-lg text-white/60">
              Explore selected providers and models by capability, inspect their sources, and compare candidate routes.
              Live pricing is available for mapped models; curated entries retain their source context.
            </p>
            <p className="mb-8 max-w-3xl text-sm text-white/40">
              Connect provider sources and catalog prices to task-specific candidates, creator workflows and public receipts.
              Each recommendation still needs acceptance evidence from your workload.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="#explorer"
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300 transition-colors hover:border-emerald-500/50"
              >
                <Compass className="h-4 w-4" /> Explore all models
              </Link>
              <Link
                href="#decision-models"
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-white/70 transition-colors hover:border-white/25"
              >
                Decision models
              </Link>
              <Link
                href="/blog/frontier-model-routing-without-fable-5"
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-white/70 transition-colors hover:border-white/25"
              >
                <Zap className="h-4 w-4" /> Frontier routing guide
              </Link>
              <Link
                href="/research/model-arena"
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-white/70 transition-colors hover:border-white/25"
              >
                <Code2 className="h-4 w-4" /> Model Arena receipts
              </Link>
              <Link
                href="/research/visual-catalog"
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-white/70 transition-colors hover:border-white/25"
              >
                <Compass className="h-4 w-4" /> Visual Catalog
              </Link>
              <a
                href="/llm-hub.json"
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-white/70 transition-colors hover:border-white/25"
              >
                <FileJson className="h-4 w-4" /> Agent JSON
              </a>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
              <Stat label="Providers tracked" value={providers.length.toString()} />
              <Stat label="Frontier models" value={rows.length.toString()} />
              <Stat label="Agentic platforms" value={platforms.length.toString()} />
              <Stat label="Live-priced" value={liveCount > 0 ? `${liveCount}` : 'registry'} />
            </div>
            <div className="mt-8 border-l border-emerald-400/40 pl-4">
              <h2 className="text-base font-semibold">Frontier candidates for November</h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/70">
                For coding and multi-tool work, compare{' '}
                <a href="https://developers.openai.com/api/docs/changelog" className="text-emerald-300 underline underline-offset-4">GPT-6.2 Sol and Astra</a>{' '}
                with{' '}
                <a href="https://www.anthropic.com/claude-fable-and-mythos-5-2" className="text-emerald-300 underline underline-offset-4">Claude Opus 5.5 and Fable 5.2</a>.
                For long-context research, include{' '}
                <a href="https://aistudio.google.com/docs/changelog" className="text-emerald-300 underline underline-offset-4">Gemini 4 Neon and Carbon</a>.
                These are candidates from current provider releases. The October receipt below covers Argon on its own test set.
              </p>
            </div>
            <section aria-labelledby="wave-1-playbooks" className="mt-8 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.05] p-6">
              <p className="mb-2 font-mono text-xs uppercase tracking-wider text-emerald-300">December 2026 · Wave 1 prompting playbooks</p>
              <h2 id="wave-1-playbooks" className="text-xl font-semibold text-white">Model playbooks, prompt sheets, and planned arena slots</h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/75">
                Verified official specifications paired with copyable configuration templates and cheat cards. Each model currently lists planned Model Arena receipt slots; no first-party measured run exists yet.
              </p>
              <div className="mt-5 grid gap-3 md:grid-cols-3">
                {[
                  {
                    name: 'Claude Opus 5.6',
                    detail: 'Effort calibration, streaming 128K output, and 1-hour caching',
                    hubHref: '/llm-hub/claude-opus-5-6',
                    guideHref: '/guides/claude-opus-5-6-prompting-guide',
                  },
                  {
                    name: 'Kimi K3.2 Flash',
                    detail: 'Pinned reasoning effort, schema caps, and AGENTS.md boundaries',
                    hubHref: '/llm-hub/kimi-k3-2-flash',
                    guideHref: '/guides/kimi-k3-2-flash-prompting-guide',
                  },
                  {
                    name: 'GLM-5.4',
                    detail: 'Loop Transformer sampling, preserved thinking, and Generalized Coding',
                    hubHref: '/llm-hub/glm-5-4',
                    guideHref: '/guides/glm-5-4-prompting-guide',
                  },
                ].map((item) => (
                  <div key={item.hubHref} className="rounded-xl border border-white/10 bg-black/30 p-4">
                    <h3 className="text-sm font-semibold text-white">{item.name}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-white/70">{item.detail}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Link
                        href={item.guideHref}
                        className="inline-flex min-h-11 items-center rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 text-xs font-medium text-emerald-200 transition-colors hover:border-emerald-300/60 hover:bg-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                      >
                        Playbook
                      </Link>
                      <Link
                        href={item.hubHref}
                        className="inline-flex min-h-11 items-center rounded-lg border border-white/20 bg-white/[0.04] px-3 text-xs font-medium text-white/85 transition-colors hover:border-white/35 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                      >
                        Model specs
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/research/model-arena#wave-1-model-playbooks"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-white/20 px-4 text-sm text-white/85 transition-colors hover:border-white/35 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  Planned receipt slots <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/x"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-white/20 px-4 text-sm text-white/85 transition-colors hover:border-white/35 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  Free prompt sheets (/x) <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </section>
            <section aria-labelledby="argon-update" className="mt-10 rounded-3xl border border-cyan-500/30 bg-cyan-500/[0.06] p-6 md:p-8">
              <p className="mb-3 text-xs text-cyan-300 font-mono uppercase tracking-wider">October release · First-party Round 6 receipt verified 14 October 2026</p>
              <h2 id="argon-update" className="text-2xl font-semibold">Gemini 4 Argon: 5/5 Proving Ground pass at $2 / $10 ($0.10 cached input)</h2>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/75">
                Measured in Starlight Model Arena Round 6 against Claude Fable 5.1, Claude Opus 5, Claude Sonnet 5, and GPT-5.5 across five production tasks: Next.js 16 RSC provenance normalization, WCAG AA dark-mode UI synthesis, 7-rule editorial constraint stack, governance contradiction pushback (requires <code>thinking=high</code>), and dual-schema Langfuse Cloud EU telemetry.
              </p>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm">
                <Link href="/llm-hub/gemini-4-argon" className="rounded-full bg-cyan-300 px-5 py-2 font-medium text-slate-950">Read the Argon dossier</Link>
                <Link href="/blog/gemini-4-argon-analysis-2026" className="py-2 text-cyan-200 underline underline-offset-4">Round 6 engineering analysis</Link>
                <Link href="/llm-hub/compare/claude-opus-5-vs-gemini-4-argon" className="py-2 text-cyan-200 underline underline-offset-4">Claude Opus 5 vs Argon</Link>
                <Link href="/llm-hub/compare/gemini-4-argon-vs-gpt-5-5" className="py-2 text-cyan-200 underline underline-offset-4">Argon vs GPT-5.5</Link>
                <a href="/research/arena-receipts/2026-10-14-r6-gemini-4-argon-proving-ground.json" className="py-2 text-cyan-200 underline underline-offset-4 font-mono text-xs">Raw Round 6 JSON receipt</a>
              </div>
            </section>
            <section aria-labelledby="astra-update" className="mt-6 rounded-3xl border border-emerald-500/25 bg-emerald-500/5 p-6 md:p-8">
              <p className="mb-3 text-xs text-emerald-300">September release · Sources checked 7 September 2026</p>
              <h2 id="astra-update" className="text-2xl font-semibold">GPT-6 Astra: model facts before accepted work</h2>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/70">The new entry connects model facts, pricing and three free practical guides. Twelve synthetic evaluation cases are defined and have not run; treat any capability claim below as vendor-reported until a scored evaluation run backs it.</p>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm">
                <Link href="/llm-hub/gpt-6-astra" className="rounded-full bg-emerald-300 px-5 py-2 font-medium text-slate-950">Read the Astra entry</Link>
                <Link href="/blog/gpt-6-astra-chatgpt-work-codex-founders" className="py-2 text-emerald-200 underline underline-offset-4">For founders</Link>
                <Link href="/blog/gpt-6-astra-for-content-creators" className="py-2 text-emerald-200 underline underline-offset-4">For creators</Link>
                <Link href="/blog/gpt-6-astra-ai-architecture-model-economics" className="py-2 text-emerald-200 underline underline-offset-4">For AI architects</Link>
              </div>
              <p className="mt-5 text-xs leading-relaxed text-white/60">This update covers Astra and the Sonnet 5 price correction. The candidate policies below have their own review date. Historical comparisons retain their original scope.</p>
            </section>
          </div>
        </section>

        <section id="decision-models" aria-labelledby="decision-models-title" className="scroll-mt-20 border-t border-white/5 px-6 py-14">
          <div className="mx-auto max-w-6xl">
            <p className="mb-3 font-mono text-xs text-emerald-300">Provider documentation checked 24 November 2026</p>
            <h2 id="decision-models-title" className="text-2xl font-bold">Decision models</h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/75">
              Use a predicate to check whether evidence supports a claim, a choice to assign a work queue, or a score to prioritize review against a rubric.
              Keep thresholds, permissions, fallback and approvals in the application.
            </p>
            <ul className="mt-6 max-w-4xl divide-y divide-white/10 border-y border-white/10">
              {DECISION_APIS.map((provider) => (
                <li key={provider.name} className="grid gap-1 py-4 text-sm leading-relaxed sm:grid-cols-[12rem_1fr] sm:gap-5">
                  <a href={provider.href} className="font-medium text-emerald-300 underline underline-offset-4">
                    {provider.name}
                  </a>
                  <p className="text-white/75">{provider.description}</p>
                </li>
              ))}
            </ul>
            <p className="mt-5 max-w-3xl text-sm leading-relaxed text-white/70">
              The entries describe documented capabilities. For a workload comparison, run the same labeled cases against rules, constrained JSON and the typed APIs.
              Track error at coverage, p95 latency and cost per accepted decision.
            </p>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link href="/agentic-ai-center" className="text-emerald-300 underline underline-offset-4">Agentic AI Center</Link>
              <Link href="/research/model-arena" className="text-emerald-300 underline underline-offset-4">Evaluation methods and receipts</Link>
            </div>
          </div>
        </section>

        {/* Decision matrix — start here */}
        <section className="border-t border-white/5 px-6 py-14">
          <div className="mx-auto max-w-6xl">
            <div className="mb-8 flex flex-col gap-1">
              <h2 className="text-2xl font-bold">Start here: pick your constraint</h2>
              <p className="text-sm text-white/40">
                Candidate policies reviewed 14 October 2026. Each names what must pass before adoption; none certifies a production route.
              </p>
            </div>
            <div className="grid gap-8">
              <TaskRoutingPlayground />
              <div className="mt-6">
                <h3 className="text-base font-semibold text-white/80 mb-3">Task candidates to evaluate</h3>
                <DecisionMatrix />
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Cost-to-Outcome Calculator */}
        <section id="cost-calculator" className="scroll-mt-20 border-t border-white/5 px-6 py-14">
          <div className="mx-auto max-w-6xl">
            <CostCalculator rows={rows} />
          </div>
        </section>

        {/* Capability category grid */}
        <section className="border-t border-white/5 px-6 py-14">
          <div className="mx-auto max-w-6xl">
            <div className="mb-8 flex flex-col gap-1">
              <h2 className="text-2xl font-bold">Browse by capability</h2>
              <p className="text-sm text-white/40">Pick the job, jump to the providers that lead.</p>
            </div>
            <CapabilityCategoryGrid />
          </div>
        </section>

        {/* Model explorer */}
        <section id="explorer" className="scroll-mt-20 border-t border-white/5 px-6 py-14">
          <div className="mx-auto max-w-6xl">
            <div className="mb-8 flex flex-col gap-1">
              <h2 className="text-2xl font-bold">Model explorer</h2>
              <p className="text-sm text-white/40">
                Sort and filter every tracked model. {liveCount > 0 ? 'Live pricing via OpenRouter where available.' : 'Pricing from the curated registry.'} Click a model for the full breakdown.
              </p>
            </div>
            <ModelExplorer rows={rows} />
          </div>
        </section>

        {/* Creator stacks */}
        <section className="border-t border-white/5 px-6 py-14">
          <div className="mx-auto max-w-6xl">
            <div className="mb-8 flex flex-col gap-1">
              <h2 className="flex items-center gap-2 text-2xl font-bold">
                <Code2 className="h-5 w-5 text-amber-400" /> Creator stacks
              </h2>
              <p className="text-sm text-white/40">
                Creators don’t pick a model — they assemble a stack. Here’s what to use across each modality, and the workflow.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {CREATOR_STACKS.map((s) => (
                <CreatorStackCard key={s.slug} stack={s} />
              ))}
            </div>
          </div>
        </section>

        {/* Provider directory */}
        <section className="border-t border-white/5 px-6 py-14">
          <div className="mx-auto max-w-6xl">
            <div className="mb-8 flex flex-col gap-1">
              <h2 className="text-2xl font-bold">Provider directory</h2>
              <p className="text-sm text-white/40">Flagship model, capability focus, agentic platforms, and notable tech for every tracked provider.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {providers.map((provider) => (
                <ProviderCard key={provider.org.slug} provider={provider} />
              ))}
            </div>
          </div>
        </section>

        {/* Agentic platforms */}
        <section className="border-t border-white/5 px-6 py-14" id="agentic-platforms">
          <div className="mx-auto max-w-6xl">
            <div className="mb-8 flex flex-col gap-1">
              <h2 className="text-2xl font-bold">Agentic platforms</h2>
              <p className="text-sm text-white/40">Where the models actually do work — IDEs, CLIs, desktops, agent platforms, managed runtimes. The layer the data sites skip.</p>
            </div>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {platforms.map((p) => {
                const accent =
                  providers.find((pr) => pr.org.slug === p.org || pr.org.slug.includes(p.org))?.org.accent_color || '#a855f7'
                return <AgenticPlatformPill key={p.id} platform={p} accent={accent} />
              })}
            </div>
          </div>
        </section>

        {/* Sources & methodology */}
        <section className="border-t border-white/5 px-6 py-14">
          <div className="mx-auto max-w-6xl">
            <div className="mb-8 flex flex-col gap-1">
              <h2 className="text-2xl font-bold">Sources & methodology</h2>
              <p className="text-sm text-white/40">
                We synthesize; we don’t fabricate. Live pricing is attributed; benchmarks are sourced; vendor-reported figures are
                labelled as such and flagged pending independent reproduction.
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {SOURCES.map((s) => (
                <a
                  key={s.name}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-white/10 bg-white/[0.02] p-4 transition-colors hover:border-white/25"
                >
                  <p className="text-sm font-medium text-white">{s.name}</p>
                  <p className="mt-1 text-xs text-white/45">{s.role}</p>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="border-t border-white/5 px-6 py-14">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-6 text-2xl font-bold">Frequently asked</h2>
            <div className="space-y-3">
              {FAQ.map((f) => (
                <details
                  key={f.q}
                  className="group rounded-xl border border-white/10 bg-white/[0.02] p-5 transition-colors open:border-white/20 hover:border-white/15"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-white">
                    {f.q}
                    <span className="text-white/30 transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-white/60">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Related */}
        <section className="border-t border-white/5 px-6 py-14">
          <div className="mx-auto max-w-6xl">
            <h2 className="mb-6 text-2xl font-bold">Related research & analysis</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <RelatedLink
                href="/blog/gemini-4-argon-analysis-2026"
                label="Round 6 Analysis"
                title="Gemini 4 Argon Architecture Brief"
                description="1M cached context ($0.10/M), Round 6 receipts, and thinking=high governance"
                accent="#22d3ee"
              />
              <RelatedLink
                href="/research/model-arena"
                label="Arena"
                title="Starlight Model Arena"
                description="Open JSON receipts for routing claims and model behavior"
                accent="#10b981"
              />
              <RelatedLink
                href="/blog/frontier-model-routing-without-fable-5"
                label="Research"
                title="Frontier Model Freedom Guide"
                description="Fable 5.1, Claude Opus 5, Grok 4.6, Gemini 4 Argon, and fallback routing"
                accent="#06b6d4"
              />
              <RelatedLink
                href="/blog/ai-model-routing-guide"
                label="Blog"
                title="AI Model Routing Guide"
                description="Which model to use by task, constraint, and evidence grade"
                accent="#a855f7"
              />
            </div>
          </div>
        </section>

        <footer className="border-t border-white/5 px-6 py-12">
          <div className="mx-auto max-w-6xl text-center">
            <p className="text-sm text-white/30">FrankX Intelligence Pipeline · Last refreshed {formatUpdated(registryLastUpdated())}</p>
            <p className="mt-2 text-xs text-white/15">
              Source of truth: <code>data/model-registry.json</code> · Agent surface: <a href="/llm-hub.json" className="underline">/llm-hub.json</a> · Add a model via <code>/new-model</code>
            </p>
          </div>
        </footer>
      </main>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
      <p className="font-mono text-2xl font-bold text-white">{value}</p>
      <p className="mt-1 text-xs uppercase tracking-wider text-white/40">{label}</p>
    </div>
  )
}

function RelatedLink({ href, label, title, description, accent }: { href: string; label: string; title: string; description: string; accent: string }) {
  return (
    <Link href={href} className="group block rounded-xl border border-white/10 bg-white/[0.02] p-5 transition-colors hover:border-white/25">
      <p className="mb-2 font-mono text-xs uppercase tracking-wider" style={{ color: accent }}>
        {label}
      </p>
      <h3 className="mb-1 text-sm font-semibold text-white">{title}</h3>
      <p className="text-xs text-white/45">{description}</p>
    </Link>
  )
}
