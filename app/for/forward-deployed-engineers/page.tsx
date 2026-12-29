import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  Boxes,
  CheckCircle2,
  Cpu,
  Shield,
  Terminal,
} from 'lucide-react'
import { EmailSignup } from '@/components/email-signup'
import { DynamicFunnelBanner } from '@/components/funnel/DynamicFunnelBanner'
import { LivingArchitectureEmbed } from '@/components/embeds/LivingArchitectureEmbed'
import { N8nWorkflowEmbed } from '@/components/embeds/N8nWorkflowEmbed'
import automationWorkflow from '@/data/template-configs/intelligent-automation/n8n-workflow.json'
import JsonLd, { buildFAQPageData } from '@/components/seo/JsonLd'
import { siteConfig } from '@/lib/seo'

const fieldSystems = [
  {
    icon: Terminal,
    title: 'Modular agent skills and MCP contracts',
    description:
      'Package customer workflows as versioned SKILL.md modules and Streamable HTTP MCP endpoints so every tool call carries an explicit schema and permission boundary.',
    href: '/guides/anatomy-of-a-production-skill',
    badge: 'Installable pattern',
  },
  {
    icon: CheckCircle2,
    title: 'Golden eval harnesses before live cutover',
    description:
      'Run 20 to 50 real customer edge cases against deterministic assertions and an independent judge model before letting an agent touch live records.',
    href: '/guides/forward-deployed-ai-engineering',
    badge: '5-day protocol',
  },
  {
    icon: Shield,
    title: 'Isolated tenant runtimes and spend caps',
    description:
      'Keep customer keys, data custody, and token ceilings inside per-tenant Cloudflare Workers sandboxes with verifiable execution receipts.',
    href: '/ai-architecture',
    badge: 'Zero shared blast radius',
  },
  {
    icon: Boxes,
    title: 'Cross-harness verification gates',
    description:
      'Separate the model that writes a change from the model that reviews the exact commit SHA, preventing silent regressions during rapid client sprints.',
    href: '/acos',
    badge: 'Open-source kernel',
  },
] as const

const fiveDayProtocol = [
  {
    day: 'Day 1',
    stage: 'Scope and failure budget',
    deliverable: 'Written spec naming allowed tools, human-approval actions, and hard dollar ceilings.',
  },
  {
    day: 'Day 2',
    stage: 'Golden dataset and eval runner',
    deliverable: 'Reproducible CLI check scoring accuracy, latency, and refusal behaviour on real inputs.',
  },
  {
    day: 'Day 3',
    stage: 'Scoped MCP and skill packaging',
    deliverable: 'Progressive-disclosure SKILL.md + typed MCP tools tested with @frankxai/mcp-doctor.',
  },
  {
    day: 'Day 4',
    stage: 'Tenant sandbox and rollback path',
    deliverable: 'Isolated deployment on Cloudflare Workers or BYOK local harness with circuit breakers.',
  },
  {
    day: 'Day 5',
    stage: 'Run receipts and operator handover',
    deliverable: 'Structured telemetry logs, incident runbook, and zero-dependency customer ownership.',
  },
] as const

const readingList = [
  {
    title: 'Forward deployed AI engineering: shipping production agents in 5 days',
    href: '/guides/forward-deployed-ai-engineering',
    tag: 'Field Guide',
  },
  {
    title: 'Anatomy of a production skill: schemas, gates, and evals',
    href: '/guides/anatomy-of-a-production-skill',
    tag: 'Skills',
  },
  {
    title: 'Production agentic AI systems: architecture patterns',
    href: '/blog/production-agentic-ai-systems',
    tag: 'Architecture',
  },
  {
    title: 'Swarm intelligence and multi-agent orchestration',
    href: '/blog/swarm-intelligence-multi-agent-orchestration',
    tag: 'Orchestration',
  },
] as const

const faqs = [
  {
    q: 'What makes forward deployed AI engineering different from standard SaaS development?',
    a: 'You build directly inside messy customer data, permissions, and legacy APIs under tight timelines. Reliability depends on bounded tool permissions, reproducible evals, and isolated rollbacks rather than prompt tuning alone.',
  },
  {
    q: 'How do you keep MCP tool schemas from blowing up the context window?',
    a: 'Load compact tool indexes up front and retrieve full schemas or skill bodies on demand through progressive disclosure or code-execution wrappers instead of dumping every definition into turn zero.',
  },
  {
    q: 'Where should a customer agent runtime execute?',
    a: 'Run lightweight developer tools directly in the customer harness using their own API keys, or isolate multi-tenant production workflows inside per-customer Cloudflare Workers with strict spend limits.',
  },
  {
    q: 'How do I start using these patterns in my own client deployments?',
    a: 'Read the 5-day field guide, clone the open claude-skills-library repository on GitHub, and run @frankxai/mcp-doctor against your current MCP config.',
  },
] as const

export default function ForwardDeployedEngineersPage() {
  const collectionSchema = {
    name: 'FrankX for Forward Deployed Engineers',
    description:
      'Production field guides, skill contracts, eval harnesses, and isolated edge patterns for forward deployed engineers.',
    url: `${siteConfig.url}/for/forward-deployed-engineers`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: readingList.map((item, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: item.title,
        url: `${siteConfig.url}${item.href}`,
      })),
    },
  }

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white">
      <JsonLd type="CollectionPage" data={collectionSchema} id="fde-collection" />
      <JsonLd
        type="FAQPage"
        data={buildFAQPageData(faqs.map((f) => ({ question: f.q, answer: f.a })))}
        id="fde-faq"
      />

      <section className="relative border-b border-white/[0.08] pt-28 pb-16">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
            <Cpu className="h-3.5 w-3.5" />
            For Forward Deployed Engineers
          </div>

          <DynamicFunnelBanner route="/for/forward-deployed-engineers" />

          <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Ship customer agent systems that survive contact with production.
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70">
            Demos take an afternoon. Getting an agent workflow trusted inside a customer repository,
            finance ledger, or ops queue takes eval gates, bounded permissions, and clean handovers.
            Every pattern on this page comes from running multi-agent fleets across live codebases
            and verified in public tests.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/guides/forward-deployed-ai-engineering"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-black transition-colors hover:bg-white/90"
            >
              <BookOpen className="h-4 w-4" />
              Read the 5-day field guide
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="https://github.com/frankxai/claude-skills-library"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 font-medium text-white/80 transition-colors hover:border-white/30 hover:text-white"
            >
              <Terminal className="h-4 w-4" />
              Inspect claude-skills-library
            </a>
          </div>
          <p className="mt-5 text-white/70">
            Moving into this work?{' '}
            <Link href="/resources/career-navigator?to=forward-deployed-engineer" className="rounded text-white underline decoration-white/40 underline-offset-4 hover:decoration-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
              Build your 30-day plan
            </Link>
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-12">
            <h2 className="text-3xl font-bold text-white">Four layers that hold up in the field</h2>
            <p className="mt-3 max-w-2xl text-white/60">
              Skip fragile prompt chains. Build around typed skills, eval gates, and isolated execution.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {fieldSystems.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="group block rounded-2xl border border-white/10 bg-white/[0.03] p-7 transition-colors hover:border-cyan-400/40 hover:bg-white/[0.05]"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-medium text-cyan-300">{item.badge}</span>
                </div>
                <h3 className="text-xl font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">{item.description}</p>
                <div className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-white/70 group-hover:text-white">
                  <span>Inspect pattern</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-white/[0.08] bg-white/[0.02] py-20">
        <div className="mx-auto max-w-5xl px-6">
          <h2 className="text-3xl font-bold text-white">The 5-day deployment cadence</h2>
          <p className="mt-3 max-w-2xl text-white/60">
            A concrete cutover sequence from initial customer constraint to audited production handover.
          </p>

          <div className="mt-10 divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#0d0d10]">
            {fiveDayProtocol.map((row) => (
              <div key={row.day} className="grid gap-3 p-5 sm:grid-cols-[90px_220px_1fr] sm:items-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                  {row.day}
                </span>
                <span className="font-semibold text-white">{row.stage}</span>
                <span className="text-sm text-white/70">{row.deliverable}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white sm:text-3xl">Recommended guides</h2>
              <p className="mt-2 text-white/60">Source-grounded architecture notes and step-by-step blueprints.</p>
            </div>
            <Link href="/guides" className="text-sm font-medium text-cyan-300 hover:text-cyan-200">
              All guides
            </Link>
          </div>

          <div className="space-y-3">
            {readingList.map((post) => (
              <Link
                key={post.href}
                href={post.href}
                className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-5 transition-colors hover:border-white/25"
              >
                <div className="flex items-center gap-4">
                  <span className="rounded-full bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-cyan-300">
                    {post.tag}
                  </span>
                  <span className="text-sm font-medium text-white group-hover:text-cyan-300 sm:text-base">
                    {post.title}
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 flex-shrink-0 text-white/40 group-hover:text-white" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-white/[0.08] py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Reference Architecture &amp; Safe Automation Preview
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-white/65">
              Inspect security boundaries, approval gates, and sanitized n8n workflow topology before deploying into a customer environment.
            </p>
          </div>
          <LivingArchitectureEmbed specId="forward-deployed-engineering" />
          <N8nWorkflowEmbed
            workflow={automationWorkflow}
            guideHref="/guides/forward-deployed-ai-engineering"
          />
        </div>
      </section>

      <section className="border-t border-white/[0.08] py-16">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="mb-8 text-center text-2xl font-bold text-white">Questions engineers ask</h2>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <div key={faq.q} className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
                <h3 className="text-base font-semibold text-white">{faq.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-white/[0.08] py-16 pb-24">
        <div className="mx-auto max-w-2xl px-6">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center sm:p-10">
            <h2 className="text-2xl font-bold text-white">Get the Tuesday engineering dispatch</h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-white/65">
              One architectural breakdown per week covering multi-agent evals, MCP security, and
              production edge deployments.
            </p>
            <div className="mx-auto mt-6 max-w-sm">
              <EmailSignup
                listType="ai-architect"
                source="/for/forward-deployed-engineers"
                placeholder="you@company.com"
                buttonText="Join dispatch"
                compact
              />
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-4 text-xs text-white/50">
              <Link href="/for/ai-native-founders" className="hover:text-white">
                For AI-native founders
              </Link>
              <span>·</span>
              <Link href="/for/architects" className="hover:text-white">
                For AI architects
              </Link>
              <span>·</span>
              <Link href="/playbooks" className="hover:text-white">
                Browse playbooks
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
