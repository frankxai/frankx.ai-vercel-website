'use client'

import type { ComponentType } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { trackEvent } from '@/lib/analytics'
import {
  ArrowRight,
  BookOpen,
  Bot,
  ExternalLink,
  Github,
  GraduationCap,
  Heart,
  Layers,
  Music,
  Sparkles,
  Star,
  Wand2,
  Wrench,
} from 'lucide-react'

function ResourcesBackground() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[#0a0a0b]" />

      <motion.div
        className="absolute -right-52 top-32 h-[640px] w-[640px] rounded-full opacity-25"
        style={{
          background: 'radial-gradient(circle, rgba(16,185,129,0.35) 0%, transparent 70%)',
        }}
        animate={
          shouldReduceMotion
            ? undefined
            : {
                scale: [1, 1.1, 1],
                opacity: [0.25, 0.35, 0.25],
              }
        }
        transition={shouldReduceMotion ? undefined : { duration: 11, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -left-64 top-24 h-[560px] w-[560px] rounded-full opacity-20"
        style={{
          background: 'radial-gradient(circle, rgba(59,130,246,0.3) 0%, transparent 70%)',
        }}
        animate={
          shouldReduceMotion
            ? undefined
            : {
                scale: [1.1, 1, 1.1],
                opacity: [0.2, 0.3, 0.2],
              }
        }
        transition={shouldReduceMotion ? undefined : { duration: 13, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-0 right-1/4 h-[420px] w-[420px] rounded-full opacity-15"
        style={{
          background: 'radial-gradient(circle, rgba(236,72,153,0.3) 0%, transparent 70%)',
        }}
        animate={
          shouldReduceMotion
            ? undefined
            : {
                scale: [1, 1.15, 1],
                opacity: [0.15, 0.25, 0.15],
              }
        }
        transition={shouldReduceMotion ? undefined : { duration: 15, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />
    </div>
  )
}

const featuredTools = [
  {
    id: 'career_navigator',
    name: 'Applied AI career navigator',
    description: 'Seven questions, then a 30-day plan with one portfolio project to finish.',
    href: '/resources/career-navigator',
    cover: '/images/resources/career-navigator-cover.png',
  },
  {
    id: 'architecture_review',
    name: 'Agentic architecture review kit',
    description: 'Check nine areas of an agent design and get the gaps in the order to close them.',
    href: '/resources/architecture-review',
    cover: '/images/resources/architecture-review-cover.png',
  },
]

const productItems = [
  {
    name: 'Vibe OS',
    description: 'AI music creation system with prompts, workflows, and production tips.',
    href: '/products/vibe-os',
    icon: Music,
  },
  {
    name: 'Creative AI Toolkit',
    description: 'Prompts, templates, and rituals for creators shipping consistently.',
    href: '/products/creative-ai-toolkit',
    icon: Sparkles,
  },
  {
    name: 'Generative Creator OS',
    description: 'A multi-modal studio for music, visuals, and writing.',
    href: '/products/generative-creator-os',
    icon: Layers,
  },
  {
    name: 'Agentic Creator OS',
    description: 'Build autonomous agents and developer-grade workflows.',
    href: '/products/agentic-creator-os',
    icon: Bot,
  },
]

const foundationItems = [
  {
    name: 'Alchemy field kit',
    description: 'A viewing worksheet, twelve source records and twelve prompts for Gemini Deep Research.',
    href: '/alchemy#field-register',
    icon: BookOpen,
  },
  {
    name: 'Free Playbooks',
    description: 'Downloadable AI playbooks to get started fast.',
    href: '/free-playbook',
    icon: Sparkles,
  },
  {
    name: 'AI Assessment',
    description: 'Find your next step with a quick assessment.',
    href: '/ai-assessment',
    icon: Wand2,
  },
  {
    name: 'Prompt Library',
    description: 'Curated prompts for creators and operators.',
    href: '/prompt-library',
    icon: BookOpen,
  },
  {
    name: 'Templates',
    description: 'Ready-to-use workflows and checklists.',
    href: '/templates',
    icon: Layers,
  },
]

const toolItems = [
  {
    name: 'All Interactive Tools',
    description: 'The full instrument room — live tools plus what is in build.',
    href: '/tools',
    icon: Wrench,
  },
  {
    name: 'AI ROI Calculator',
    description: 'Model costs, payback months, and break-even for an AI initiative.',
    href: '/tools/roi-calculator',
    icon: Sparkles,
  },
  {
    name: 'AI Strategy Canvas',
    description: 'Six-section planning canvas with guided questions and templates.',
    href: '/tools/strategy-canvas',
    icon: Layers,
  },
  {
    name: 'Compare social media tools',
    description: 'Evidence-checked comparison of social tools by role and price.',
    href: '/tools/social-media',
    icon: Star,
  },
]

const intelligenceItems = [
  {
    name: 'Intelligence Atlas',
    description: 'Flagship research and frameworks.',
    href: '/intelligence-atlas',
    icon: Star,
  },
  {
    name: 'Agentic AI Center',
    description: 'Agent systems, playbooks, and updates.',
    href: '/agentic-ai-center',
    icon: Bot,
  },
  {
    name: 'Creation Chronicles',
    description: 'Strategic storytelling OS and narratives.',
    href: '/products/creation-chronicles',
    icon: BookOpen,
  },
  {
    name: 'Vibe OS Sessions',
    description: 'AI music experiments and studio notes.',
    href: '/music',
    icon: Music,
  },
]

const affiliateProgramItems = [
  {
    name: 'Builder Stack',
    description: 'Verified design, publishing, and voice tools with freshness checks and inline disclosure.',
    href: '/resources/builder-stack',
    icon: Wrench,
  },
  {
    name: 'ElevenLabs Voice Architecture',
    description: 'Consent-first voice synthesis, founder journal audio briefings, and PartnerStack disclosure.',
    href: '/guides/elevenlabs-voice-guide',
    icon: Music,
  },
  {
    name: 'The FrankX Stack',
    description: 'Third-party tools I actually use and recommend, by category.',
    href: '/stack',
    icon: Wrench,
  },
  {
    name: 'Affiliate Resource Hub',
    description: 'See the full, transparent policy and all active partner recommendations.',
    href: '/affiliates',
    icon: Sparkles,
  },
  {
    name: 'Partners & Policy',
    description: 'Plan-tier commission boundaries, 45-day freshness rules, and editorial standards.',
    href: '/partners',
    icon: Star,
  },
  {
    name: 'Vercel Partner Path',
    description: 'Strong fit for Next.js teams shipping production AI apps.',
    href: 'https://vercel.com',
    icon: Layers,
    external: true,
  },
  {
    name: 'n8n Program',
    description: 'Top no-code automation path for agent workflows and ops.',
    href: 'https://n8n.io',
    icon: Bot,
    external: true,
  },
]

const githubRepoItems = [
  {
    name: 'GitHub Universe Map',
    description: 'Live ecosystem map of active FrankX repositories and priorities.',
    href: '/map',
    icon: Github,
  },
  {
    name: 'frankxai Organization',
    description: 'Browse public repositories across websites, products, and research.',
    href: 'https://github.com/frankxai',
    icon: Github,
    external: true,
  },
  {
    name: 'Agent Input Loop',
    description: 'Route decisions through the agent stack before major implementation.',
    href: '/agents',
    icon: Bot,
  },
]

const arcaneaItems = [
  {
    name: 'Arcanea',
    description: 'The 100-year future mythology and worldbuilding academy.',
    href: 'https://arcanea.ai',
    icon: Wand2,
    external: true,
  },
  {
    name: 'Arcanea Academy',
    description: 'Guided learning paths for AI worldbuilders.',
    href: 'https://arcanea.ai',
    icon: GraduationCap,
    external: true,
  },
  {
    name: 'The Luminors',
    description: 'AI companions for creation and evolution.',
    href: 'https://arcanea.ai',
    icon: Star,
    external: true,
  },
  {
    name: 'Arcanea Platform',
    description: 'The full Arcanea experience.',
    href: 'https://arcanea.ai',
    icon: Heart,
    external: true,
  },
]

const learningItems = [
  {
    name: 'Agent Collective OS',
    description: 'Operating system for orchestrating multi-agent collaboration.',
    href: '/guides/agent-collective-operating-system',
    icon: Bot,
  },
  {
    name: 'Skills Library Playbook',
    description: 'How to activate the FrankX skill stack with precision.',
    href: '/guides/skills-library-playbook',
    icon: Sparkles,
  },
  {
    name: 'Guides',
    description: 'In-depth tutorials and frameworks.',
    href: '/guides',
    icon: BookOpen,
  },
  {
    name: 'Blog',
    description: 'Essays, experiments, and launch notes.',
    href: '/blog',
    icon: BookOpen,
  },
  {
    name: 'Music Lab',
    description: 'Learn to create AI music with Suno.',
    href: '/music-lab',
    icon: Music,
  },
  {
    name: 'Students',
    description: 'Learning paths and community.',
    href: '/students',
    icon: GraduationCap,
  },
  {
    name: 'Developers',
    description: 'Agentic workflows for builders.',
    href: '/developers',
    icon: Bot,
  },
]

function ResourceGrid({
  title,
  subtitle,
  items,
}: {
  title: string
  subtitle: string
  items: Array<{
    name: string
    description: string
    href: string
    icon: ComponentType<{ className?: string }>
    external?: boolean
  }>
}) {
  return (
    <section className="py-12">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-400/70">
            {subtitle}
          </p>
          <h2 className="mt-3 text-2xl sm:text-3xl font-semibold text-white">{title}</h2>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => {
            const Icon = item.icon
            const isExternal = item.external
            const LinkComponent = isExternal ? 'a' : Link
            const linkProps = isExternal
              ? { href: item.href, target: '_blank', rel: 'noopener noreferrer' }
              : { href: item.href }

            return (
              <LinkComponent
                key={item.name}
                {...linkProps}
                onClick={() =>
                  trackEvent('resource_hub_card_clicked', {
                    section: subtitle.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
                    card: item.name.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
                  })
                }
                className="group rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 transition-all hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.04]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-emerald-300">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="mt-4 flex items-center gap-2 text-base font-semibold text-white">
                  {item.name}
                  {isExternal && <ExternalLink className="h-4 w-4 text-white/40" />}
                </div>
                <p className="mt-2 text-sm text-slate-400">{item.description}</p>
                <div className="mt-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-emerald-300">
                  Explore
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </LinkComponent>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/** The live /resources page. It stays until the resource studio is switched on. */
export function ResourcesHub() {
  return (
    <>
      <ResourcesBackground />
      <main id="main" className="relative min-h-screen pb-16">
        <section className="pt-28 pb-12">
          <div className="mx-auto max-w-6xl px-6">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="grid items-center gap-10 lg:grid-cols-[1.1fr,0.9fr]"
            >
              <div className="max-w-3xl">
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-400/70">
                  Resource Hub
                </p>
                <h1 className="mt-4 text-4xl sm:text-5xl font-bold text-white">
                  Everything you need to build with AI
                </h1>
              <p className="mt-5 text-lg text-slate-400">
                Intelligence systems, free resources, and creative worlds in one place.
                Pick your track and start creating.
              </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="https://arcanea.ai"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-gradient-to-r from-violet-600 to-pink-600 px-6 py-3 text-sm font-semibold text-white transition-all hover:shadow-lg hover:shadow-violet-500/25"
                  >
                    Enter Arcanea
                  </Link>
                  <Link
                    href="/products"
                    className="rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    Browse Products
                  </Link>
                </div>
              </div>

              <div className="relative">
                <div className="absolute -inset-8 rounded-full bg-gradient-to-br from-emerald-500/20 via-cyan-500/10 to-violet-500/20 blur-3xl opacity-70" />
                <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-6">
                  <Image
                    src="/images/blog/frankx-intelligence-ecosystem-complete-guide-hero-premium.png"
                    alt="FrankX intelligence ecosystem — intelligence hub, playbooks, prompt library, agents, visuals, and tools"
                    width={640}
                    height={640}
                    className="h-auto w-full"
                    priority
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <section aria-labelledby="featured-tools-title" className="mx-auto max-w-6xl px-6 pb-6">
          <h2 id="featured-tools-title" className="text-2xl font-semibold text-white sm:text-3xl">Use these today</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {featuredTools.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                onClick={() => trackEvent('resource_hub_card_clicked', { section: 'featured', card: tool.id })}
                className="group overflow-hidden rounded-3xl border border-white/10 bg-[#111113] transition-colors hover:border-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e9d8b4] motion-reduce:transition-none"
              >
                <Image src={tool.cover} alt="" width={1600} height={1000} sizes="(min-width: 768px) 540px, 100vw" className="h-auto w-full" />
                <div className="p-6">
                  <h3 className="flex items-center gap-2 text-xl font-semibold text-white">
                    {tool.name}
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </h3>
                  <p className="mt-2 leading-7 text-slate-300">{tool.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="search-resources-title" className="mx-auto max-w-7xl px-6 py-8">
          <div className="flex flex-col gap-5 rounded-3xl border border-emerald-300/25 bg-[#111113] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <h2 id="search-resources-title" className="text-2xl font-semibold text-white">SEO and AEO playbooks</h2>
              <p className="mt-3 max-w-2xl leading-7 text-slate-300">Research a page decision, prepare a brief, and keep the supporting evidence.</p>
            </div>
            <Link href="/resources/seo-aeo" className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-emerald-300/50 px-5 py-3 text-sm font-semibold text-emerald-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300 sm:self-auto">Explore the workflow<ArrowRight aria-hidden="true" size={16} /></Link>
          </div>
        </section>
        <ResourceGrid title="Start Here" subtitle="Free Resources" items={foundationItems} />
        <ResourceGrid title="Interactive Tools" subtitle="Built By FrankX" items={toolItems} />
        <ResourceGrid title="Products" subtitle="Systems" items={productItems} />
        <ResourceGrid title="Intelligence" subtitle="Research + Hubs" items={intelligenceItems} />
        <ResourceGrid title="Affiliate Programs" subtitle="Partner links" items={affiliateProgramItems} />
        <ResourceGrid title="GitHub Repos" subtitle="Build In Public" items={githubRepoItems} />
        <ResourceGrid title="Learning" subtitle="Guides" items={learningItems} />
        <ResourceGrid title="Arcanea" subtitle="Worldbuilding" items={arcaneaItems} />
      </main>
    </>
  )
}
