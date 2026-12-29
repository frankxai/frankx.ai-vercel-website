import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  Boxes,
  Cpu,
  Database,
  GitBranch,
  Layers,
  Shield,
  Terminal,
} from 'lucide-react'
import { EmailSignup } from '@/components/email-signup'
import { DynamicFunnelBanner } from '@/components/funnel/DynamicFunnelBanner'
import { LivingArchitectureEmbed } from '@/components/embeds/LivingArchitectureEmbed'
import JsonLd, { buildFAQPageData } from '@/components/seo/JsonLd'
import { siteConfig } from '@/lib/seo'

const architectureAreas = [
  {
    icon: Boxes,
    title: 'Multi-agent orchestration',
    description:
      'Role-separated planner, maker, and independent verifier loops bound to exact commit hashes and deterministic CI checks.',
    href: '/blog/swarm-intelligence-multi-agent-orchestration',
    stat: 'Production topology',
    badgeClass: 'bg-cyan-500/20 text-cyan-400',
    cardClass: 'border-cyan-500/20 bg-cyan-500/10 hover:border-cyan-500/40',
    statClass: 'text-cyan-400',
  },
  {
    icon: Terminal,
    title: 'Modular skills and MCP contracts',
    description:
      'Open-source SKILL.md modules and Streamable HTTP MCP endpoints verified with @frankxai/mcp-doctor.',
    href: '/acos',
    stat: 'Open source',
    badgeClass: 'bg-purple-500/20 text-purple-400',
    cardClass: 'border-purple-500/20 bg-purple-500/10 hover:border-purple-500/40',
    statClass: 'text-purple-400',
  },
  {
    icon: Database,
    title: 'Progressive disclosure and retrieval',
    description:
      'Single-level index-to-passage routing over large corpora alongside structured semantic vaults and evaluation benchmarks.',
    href: '/research/rag-production-patterns',
    stat: 'Measured retrieval',
    badgeClass: 'bg-emerald-500/20 text-emerald-400',
    cardClass: 'border-emerald-500/20 bg-emerald-500/10 hover:border-emerald-500/40',
    statClass: 'text-emerald-400',
  },
  {
    icon: Shield,
    title: 'Isolated edge tenant runtimes',
    description:
      'Split public web delivery on Vercel from per-tenant Cloudflare Workers sandboxes carrying hard spend caps and audit receipts.',
    href: '/ai-architecture',
    stat: 'Multi-cloud edge',
    badgeClass: 'bg-amber-500/20 text-amber-400',
    cardClass: 'border-amber-500/20 bg-amber-500/10 hover:border-amber-500/40',
    statClass: 'text-amber-400',
  },
] as const

const technicalPosts = [
  {
    title: 'Enterprise AI architecture & MCP control planes',
    href: '/guides/enterprise-ai-architecture-and-mcp-control-planes',
    tag: 'Control Planes',
  },
  {
    title: 'Forward deployed AI engineering: shipping production agents in 5 days',
    href: '/guides/forward-deployed-ai-engineering',
    tag: 'Field Guide',
  },
  {
    title: 'Production Agentic AI Systems: Architecture Patterns',
    href: '/blog/production-agentic-ai-systems',
    tag: 'Architecture',
  },
  {
    title: 'Swarm Intelligence & Multi-Agent Orchestration',
    href: '/blog/swarm-intelligence-multi-agent-orchestration',
    tag: 'Agents',
  },
  {
    title: 'The AI-native company architecture: how small teams build category-scale companies',
    href: '/guides/billion-dollar-ai-native-company-architecture',
    tag: 'Founder Systems',
  },
] as const

const faqs = [
  {
    q: 'What production stack does FrankX run?',
    a: 'Next.js and TypeScript on Vercel for public web surfaces, Cloudflare Workers, R2, and KV for edge endpoints and isolated tenant sandboxes, and cross-provider model routing across Anthropic, Google, and OpenAI.',
  },
  {
    q: 'How do you keep multi-agent systems from breaking each other in production?',
    a: 'Separate write lanes with isolated git worktrees, enforce deterministic local and CI checks, and require an independent verifier harness to sign off the exact commit SHA before merge.',
  },
  {
    q: 'Where do the open-source skills and diagnostic tools live?',
    a: 'Explore the skill catalog on /skills, inspect claude-skills-library on GitHub, and run @frankxai/mcp-doctor to validate MCP server configurations.',
  },
  {
    q: 'How do teams adopt these architectures beyond free guides?',
    a: 'Start with the open kernel and guides, move into structured multi-agent playbooks for in-house builds, or apply through Foundry and Founder Collaborator Circle when you need scoped production delivery.',
  },
] as const

export default function ArchitectsLandingPage() {
  const collectionSchema = {
    name: 'FrankX for AI Architects',
    description:
      'Production AI architecture patterns for multi-agent systems, MCP boundaries, retrieval, and isolated edge runtimes.',
    url: `${siteConfig.url}/for/architects`,
  }

  return (
    <main className="min-h-screen bg-[#0a0a0b] text-white">
      <JsonLd type="CollectionPage" data={collectionSchema} id="architects-collection" />
      <JsonLd
        type="FAQPage"
        data={buildFAQPageData(faqs.map((f) => ({ question: f.q, answer: f.a })))}
        id="architects-faq"
      />

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute -right-40 top-20 h-[500px] w-[500px] rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.4) 0%, transparent 70%)' }}
        />
        <div
          className="absolute -left-40 bottom-20 h-[600px] w-[600px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.35) 0%, transparent 70%)' }}
        />
      </div>

      <section className="relative pt-28 pb-16">
        <div className="pointer-events-none absolute right-6 top-20 hidden w-48 opacity-[0.12] lg:block xl:w-56">
          <Image
            src="/images/team/codex-falcon.png"
            alt=""
            width={224}
            height={224}
            className="object-contain"
            aria-hidden="true"
          />
        </div>

        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-8">
            <DynamicFunnelBanner route="/for/architects" />
          </div>

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-cyan-300">
            <Cpu className="h-3.5 w-3.5" />
            For AI Architects &amp; Principal Engineers
          </div>

          <h1 className="text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            <span className="text-white">Production AI architecture </span>
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400 bg-clip-text text-transparent">
              built to verify
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/65">
            Reference topologies for multi-agent orchestration, MCP permission boundaries,
            progressive disclosure retrieval, and isolated Cloudflare tenant execution. Documented
            from live production builds and paired with runnable tests.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/ai-architecture"
              className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-black transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[0_0_40px_rgba(255,255,255,0.15)]"
            >
              <Layers className="h-4 w-4" />
              Architecture Hub
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/for/forward-deployed-engineers"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 font-medium text-white/80 transition-colors hover:border-white/30 hover:text-white"
            >
              <BookOpen className="h-4 w-4" />
              Forward deployed track
            </Link>
          </div>
          <p className="mt-5 text-white/70">
            Reviewing an agent design?{' '}
            <Link href="/resources/architecture-review" className="rounded text-white underline decoration-white/40 underline-offset-4 hover:decoration-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
              Find the gaps in nine areas
            </Link>
          </p>
        </div>
      </section>

      <section className="relative py-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-12">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">Architecture patterns</h2>
            <p className="mt-3 text-lg text-white/55">
              Four core layers shared across FrankX and Starlight Intelligence deployments.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {architectureAreas.map((area) => (
              <Link key={area.title} href={area.href} className="group block h-full">
                <div
                  className={`h-full rounded-2xl border p-6 backdrop-blur-sm transition-[border-color,transform] duration-300 group-hover:-translate-y-0.5 sm:p-8 ${area.cardClass}`}
                >
                  <div className="mb-4 flex items-start justify-between">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${area.badgeClass}`}>
                      <area.icon className="h-6 w-6" />
                    </div>
                    <span className={`text-xs font-medium ${area.statClass}`}>{area.stat}</span>
                  </div>
                  <h3 className="mb-2 text-xl font-bold text-white group-hover:text-white/90">
                    {area.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-white/60">{area.description}</p>
                  <div className="mt-4 flex items-center gap-2 text-sm text-white/40 transition-colors group-hover:text-white/75">
                    <span>Explore</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="relative border-t border-white/5 py-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white sm:text-3xl">Technical deep dives</h2>
              <p className="mt-2 text-white/55">Architecture patterns and implementation guides.</p>
            </div>
            <Link
              href="/blog"
              className="hidden items-center gap-2 text-sm text-white/65 transition-colors hover:text-white sm:inline-flex"
            >
              All articles <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="space-y-3">
            {technicalPosts.map((post) => (
              <Link
                key={post.href}
                href={post.href}
                className="group flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] p-5 transition-colors hover:border-white/20 hover:bg-white/[0.05]"
              >
                <div className="flex items-center gap-4">
                  <span className="rounded-full bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-cyan-400">
                    {post.tag}
                  </span>
                  <span className="text-sm font-medium text-white transition-colors group-hover:text-cyan-400 sm:text-base">
                    {post.title}
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 flex-shrink-0 text-white/30 transition-[transform,color] group-hover:translate-x-0.5 group-hover:text-white/75" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="relative border-t border-white/5 py-16">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white sm:text-3xl">
                Interactive living architectures
              </h2>
              <p className="mt-2 text-white/55">
                Inspect deterministic SSR SVG trust zones and compare visual pipeline split campaigns.
              </p>
            </div>
            <Link
              href="/for/funnel-studio"
              className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-300 transition-colors hover:border-cyan-400/60"
            >
              Open Funnel &amp; Preview Studio <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-8">
            <LivingArchitectureEmbed specId="personal-ai-os" defaultDepth="principal" />
            <LivingArchitectureEmbed specId="forward-deployed-engineering" defaultDepth="executive" />
          </div>
        </div>
      </section>

      <section className="relative py-16">
        <div className="mx-auto max-w-2xl px-6">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center backdrop-blur-sm sm:p-10">
            <GitBranch className="mx-auto mb-4 h-8 w-8 text-cyan-400" />
            <h2 className="mb-3 text-xl font-bold text-white sm:text-2xl">
              Weekly architecture dispatch
            </h2>
            <p className="mx-auto mb-6 max-w-md text-sm text-white/60">
              Production AI patterns, multi-agent verification gates, and edge deployment blueprints
              sent every Tuesday.
            </p>
            <div className="mx-auto max-w-sm">
              <EmailSignup
                listType="ai-architect"
                source="/for/architects"
                placeholder="your@email.com"
                buttonText="Subscribe"
                compact
              />
            </div>
          </div>
        </div>
      </section>

      <section className="relative border-t border-white/5 py-20">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="mb-10 text-center text-2xl font-bold text-white sm:text-3xl">
            Questions architects ask
          </h2>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <div key={faq.q} className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
                <h3 className="text-sm font-semibold text-white sm:text-base">{faq.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative py-20 pb-24">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl">
            Inspect the stack in the open.
          </h2>
          <p className="mb-8 text-lg text-white/55">
            Reference architectures, open-source skills, and role-specific field guides.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/ai-architecture"
              className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-black transition-[box-shadow] hover:shadow-[0_0_40px_rgba(255,255,255,0.15)]"
            >
              Architecture Hub
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/for/ai-native-founders"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-6 py-3 font-medium text-white/75 transition-colors hover:border-white/25 hover:text-white"
            >
              For AI-native founders
            </Link>
            <Link
              href="/playbooks"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-6 py-3 font-medium text-white/75 transition-colors hover:border-white/25 hover:text-white"
            >
              Playbooks
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
