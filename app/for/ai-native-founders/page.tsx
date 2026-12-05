import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  Compass,
  Layers,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react'
import { EmailSignup } from '@/components/email-signup'
import { DynamicFunnelBanner } from '@/components/funnel/DynamicFunnelBanner'
import { LivingArchitectureEmbed } from '@/components/embeds/LivingArchitectureEmbed'
import { N8nWorkflowEmbed } from '@/components/embeds/N8nWorkflowEmbed'
import contentPipelineWorkflow from '@/data/template-configs/ai-content-pipeline/n8n-workflow.json'
import JsonLd, { buildFAQPageData } from '@/components/seo/JsonLd'
import { siteConfig } from '@/lib/seo'

const operatingPlanes = [
  {
    icon: Compass,
    title: 'Demand engine and open-source gravity',
    description:
      'Publish open skills, reproducible benchmarks, and role-specific field guides that pull qualified engineers and founders into owned capture loops.',
    href: '/guides/billion-dollar-ai-native-company-architecture',
    label: 'Demand plane',
  },
  {
    icon: Layers,
    title: 'Multi-agent delivery with zero margin leakage',
    description:
      'Buyers run local open-source kits on their own keys today; planned hosted workflows target isolated Cloudflare Workers tenants with hard spend caps.',
    href: '/playbooks',
    label: 'Execution plane',
  },
  {
    icon: ShieldCheck,
    title: 'Cross-harness gates and memory',
    description:
      'Replace manual founder QA with typed schemas, eval suites, and independent verifier reviews bound to exact git commit hashes.',
    href: '/acos',
    label: 'Verification plane',
  },
  {
    icon: TrendingUp,
    title: 'Human-gated commerce and media IP',
    description:
      'Agents stage product releases, books, and social packs; founders hold the keys on spend, pricing, and public sends.',
    href: '/founders-circle',
    label: 'Capital plane',
  },
] as const

const ladderRungs = [
  {
    tier: 'Free',
    offer: 'Starlight Kernel, claude-skills-library & field guides',
    who: 'Engineers and founders validating agentic patterns in their own repo.',
    href: '/guides/billion-dollar-ai-native-company-architecture',
    cta: 'Read the blueprint',
  },
  {
    tier: 'DIY Playbooks',
    offer: 'Multi-Agent Ops & Founder Operating Kits',
    who: 'Teams implementing full production pipelines, eval suites, and content engines in-house.',
    href: '/playbooks',
    cta: 'Inspect playbooks',
  },
  {
    tier: 'Managed Teams (Planned · Waitlist)',
    offer: 'Isolated Cloudflare tenant agent fleets with Kernel receipts (roadmap)',
    who: 'Staged for founders scaling fixed-scope operational workflows without hiring a large ops department.',
    href: '/foundry',
    cta: 'Explore Foundry',
  },
  {
    tier: 'Collaborator Circle',
    offer: 'Application-only partner tier (capped at 3 founder-led companies)',
    who: 'Category-ambitious founders pairing fixed fee plus upside with reusable product artifacts.',
    href: '/founders-circle',
    cta: 'Review criteria',
  },
] as const

const faqs = [
  {
    q: 'Why can small teams now pursue category-scale revenue without 100-person ops orgs?',
    a: 'Software, media production, and QA can run inside deterministic agent loops while fixed cloud billing rails (BYOK and spend-capped edge tenants) prevent compute costs from eroding gross margin.',
  },
  {
    q: 'How do you avoid burning customer trust when scaling AI content and outreach?',
    a: 'Publish original measured data, disclose AI authorship and affiliate relationships plainly, route outbound sends through human approval batches, and enforce strict editorial linting.',
  },
  {
    q: 'When should a founder choose BYOK versus hosted multi-tenant SaaS?',
    a: 'Start with install-first BYOK for developer and creator tools so marginal compute cost stays zero. Add hosted multi-tenant execution on isolated edge workers only after unit pricing and hard spend caps are tested.',
  },
  {
    q: 'What is the Founder Collaborator Circle?',
    a: 'An ultra-selective collaboration tier limited to at most three founder-led companies at a time, structured around a fixed monthly decision cadence, quarterly deep sessions, and shared product artifacts.',
  },
] as const

export default function AiNativeFoundersPage() {
  const collectionSchema = {
    name: 'FrankX for AI-Native Founders',
    description:
      'Lean company architecture, product ladders, media atomization, and edge unit economics for AI-native founders.',
    url: `${siteConfig.url}/for/ai-native-founders`,
  }

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white">
      <JsonLd type="CollectionPage" data={collectionSchema} id="founders-collection" />
      <JsonLd
        type="FAQPage"
        data={buildFAQPageData(faqs.map((f) => ({ question: f.q, answer: f.a })))}
        id="founders-faq"
      />

      <section className="relative border-b border-white/[0.08] pt-28 pb-16">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
            <TrendingUp className="h-3.5 w-3.5" />
            For AI-Native Founders
          </div>

          <DynamicFunnelBanner route="/for/ai-native-founders" />

          <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Build category-scale leverage with a small human core.
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70">
            Headcount stopped predicting output. What separates durable AI-native companies from
            short-lived wrappers is operating architecture: owned organic distribution, zero-margin-leak
            execution, and strict human gates over money and brand decisions.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/guides/billion-dollar-ai-native-company-architecture"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-black transition-colors hover:bg-white/90"
            >
              <BookOpen className="h-4 w-4" />
              Read the company architecture guide
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/books/golden-age"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 font-medium text-white/80 transition-colors hover:border-white/30 hover:text-white"
            >
              Read The Golden Age online
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-12">
            <h2 className="text-3xl font-bold text-white">The four planes of a lean AI-native company</h2>
            <p className="mt-3 max-w-2xl text-white/60">
              Every repeatable operation fits cleanly into one of four governed planes.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {operatingPlanes.map((plane) => (
              <Link
                key={plane.title}
                href={plane.href}
                className="group block rounded-2xl border border-white/10 bg-white/[0.03] p-7 transition-colors hover:border-amber-400/40 hover:bg-white/[0.05]"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
                    <plane.icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-medium text-amber-300">{plane.label}</span>
                </div>
                <h3 className="text-xl font-semibold text-white">{plane.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">{plane.description}</p>
                <div className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-white/70 group-hover:text-white">
                  <span>Open blueprint</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-white/[0.08] bg-white/[0.02] py-20">
        <div className="mx-auto max-w-5xl px-6">
          <h2 className="text-3xl font-bold text-white">How founders work with Starlight Intelligence</h2>
          <p className="mt-3 max-w-2xl text-white/60">
            Start with open artifacts. Move up only when a concrete operational constraint warrants it.
          </p>

          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {ladderRungs.map((rung) => (
              <div key={rung.tier} className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0d0d10] p-6">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                    {rung.tier}
                  </span>
                  <h3 className="mt-2 text-lg font-semibold text-white">{rung.offer}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/65">{rung.who}</p>
                </div>
                <div className="mt-5">
                  <Link
                    href={rung.href}
                    className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-amber-300"
                  >
                    {rung.cta}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-white/[0.08] py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Company Operating Blueprint &amp; Content Pipeline Template
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-white/65">
              Canonical architecture connecting open-source authority to verifiable starter kits and human-gated commercial checkout, paired with the importable daily n8n pipeline.
            </p>
          </div>
          <LivingArchitectureEmbed specId="ai-native-company" />
          <N8nWorkflowEmbed
            workflow={contentPipelineWorkflow}
            guideHref="/guides/billion-dollar-ai-native-company-architecture"
          />
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="mb-8 text-center text-2xl font-bold text-white">Questions founders ask</h2>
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
            <h2 className="text-2xl font-bold text-white">Subscribe to AI Systems &amp; Founder Dispatch</h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-white/65">
              Weekly Tuesday notes on lean company unit economics, agent delivery planes, and
              compounding media engines.
            </p>
            <div className="mx-auto mt-6 max-w-sm">
              <EmailSignup
                listType="ai-architect"
                source="/for/ai-native-founders"
                placeholder="founder@company.com"
                buttonText="Subscribe"
                compact
              />
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-4 text-xs text-white/50">
              <Link href="/for/forward-deployed-engineers" className="hover:text-white">
                For forward deployed engineers
              </Link>
              <span>·</span>
              <Link href="/for/architects" className="hover:text-white">
                For AI architects
              </Link>
              <span>·</span>
              <Link href="/for/creators" className="hover:text-white">
                For creators
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
