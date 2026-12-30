import { siteConfig, defaultOpenGraphImages } from '@/lib/seo'
import Link from 'next/link'
import Script from 'next/script'
import type { Metadata } from 'next'
import { PILLARS } from '@/data/acos/agents'
import { EmailSignup } from '@/components/email-signup'
import { ArrowRight, Github } from 'lucide-react'
import { AgentConnect, type AgentAnswer } from '@/components/agents/AgentConnect'
import { InstallCommand } from '@/components/agents/install-command'
import { MCP_ENDPOINT } from '@/lib/mcp-server-card'
import { openOffers, recommend } from '@/lib/proposal/recommend'

// Offers close by date, so the example answers are rebuilt once a day.
export const revalidate = 86400

export const metadata: Metadata = {
  title: 'Agents and skills for Claude Code',
  description: 'Set up the agents, skills and commands I publish in Claude Code with one command, or connect your own agent to this site over MCP.',
  alternates: { canonical: `${siteConfig.url}/agents` },
  openGraph: {
    images: defaultOpenGraphImages,
    title: 'Agents and skills for Claude Code',
    description: 'Public source, one setup command, and an MCP server your own agent can ask.',
    url: `${siteConfig.url}/agents`,
    siteName: 'FrankX',
    type: 'website',
  },
}

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]'
const WRAP = 'mx-auto max-w-[1320px] px-5 sm:px-8'
const H2 = 'font-display text-3xl font-semibold tracking-[-0.03em] text-white [text-wrap:balance] sm:text-[2.75rem] sm:leading-[1.08]'
const TEXT_LINK = `inline-flex min-h-11 items-center gap-2 rounded font-medium text-emerald-300 underline-offset-4 hover:underline ${FOCUS}`

/** The infrastructure pack is planned as a free one. No pack can be downloaded yet. */
const FREE_PACK = 'meta'

const BEFORE = [
  ['It copies into your Claude profile', 'Agents, skills, commands and hooks. A file of yours with the same name can be replaced, so back up your profile first.'],
  ['Other tools get less', 'For Cursor, Antigravity and Grok it writes project files that explain the setup. It does not install the agents there.'],
  ['You run it', 'Nothing runs on my side. You use your own AI account and pay your provider.'],
  ['You can read it first', 'The source, its tests and the brand rules are public on GitHub.'],
] as const

/** Built from the same data and rules the MCP tools use, so the page cannot show an answer the tools would not give. */
function exampleAnswers(): AgentAnswer[] {
  const team = recommend('new')
  return [
    {
      ask: 'My team wants to build an assistant for our documents. What would Frank suggest?',
      tool: 'frankx_recommend_offer',
      heading: team.title,
      lines: [team.because, `${team.offer.name}, ${team.offer.price.charAt(0).toLowerCase()}${team.offer.price.slice(1)}`, team.offer.gets],
    },
    {
      ask: 'What does it cost to work with Frank, and what is free?',
      tool: 'frankx_list_offers',
      heading: `${openOffers().length} offers, each with its price`,
      lines: openOffers().map((offer) => `${offer.name}: ${offer.price}`),
    },
    {
      ask: 'Write to Frank about this for me.',
      tool: 'frankx_prepare_enquiry',
      heading: 'A message for you to read and send',
      lines: ['The page to open, with the right engagement chosen.', 'The text to paste, in your words.', 'Your agent cannot send it, book it or pay. You do that.'],
    },
  ]
}

export default function AgentsPage() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${siteConfig.url}/agents#page`,
        name: 'Agents and skills for Claude Code',
        description: 'The public ACOS source with its installer, the role catalog and an MCP server. Standalone packs are pre-launch.',
        url: `${siteConfig.url}/agents`,
        isPartOf: { '@type': 'WebSite', name: 'FrankX', url: siteConfig.url },
        hasPart: PILLARS.map((p) => ({
          '@type': 'Collection',
          name: `${p.title} Pack`,
          description: p.tagline,
          url: `${siteConfig.url}/agents/packs/${p.id}`,
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'FrankX', item: siteConfig.url },
          { '@type': 'ListItem', position: 2, name: 'Agents', item: `${siteConfig.url}/agents` },
        ],
      },
    ],
  }

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white">
      <Script id="agents-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />

      <section className="border-b border-white/[0.08] bg-[radial-gradient(70%_60%_at_80%_0%,rgba(16,185,129,0.12),transparent_70%)]">
        <div className={`${WRAP} grid items-center gap-14 pb-20 pt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16 lg:pb-28 lg:pt-36`}>
          <div>
            <h1 className="font-display text-[2.6rem] font-bold leading-[1.02] tracking-[-0.045em] [text-wrap:balance] sm:text-6xl xl:text-[4.25rem]">
              Put my agents and skills to work in Claude Code
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-white/75">
              One command sets up the agents, skills and commands I publish. They cover writing, research, images and music. The
              source is public and free.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
              <a href="https://github.com/frankxai/agentic-creator-os" target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
                <Github className="h-4 w-4" aria-hidden="true" />
                Read the source
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              <a href="#connect" className={TEXT_LINK}>
                Connect your own agent instead
              </a>
            </div>
          </div>
          <div className="min-w-0">
            <InstallCommand />
          </div>
        </div>
      </section>

      <section className="border-b border-white/[0.08] py-20 lg:py-28" aria-labelledby="before-title">
        <div className={`${WRAP} grid gap-10 lg:grid-cols-[minmax(0,0.6fr)_minmax(0,1.4fr)] lg:gap-16`}>
          <h2 id="before-title" className={H2}>Before you run it</h2>
          <dl className="divide-y divide-white/10 border-y border-white/10">
            {BEFORE.map(([term, text]) => (
              <div key={term} className="grid gap-x-10 gap-y-2 py-6 sm:grid-cols-[15rem_1fr]">
                <dt className="text-lg font-semibold text-white">{term}</dt>
                <dd className="text-base leading-7 text-white/75">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="connect" className="scroll-mt-20 border-b border-white/[0.08] py-20 lg:py-28" aria-labelledby="connect-title">
        <div className={WRAP}>
          <h2 id="connect-title" className={H2}>Let your agent ask this site</h2>
          <p className="mb-12 mt-4 max-w-2xl text-lg leading-8 text-white/75">
            The site answers over MCP. Your agent can search it, read an article, get a proposal with a price, and prepare a message for
            you to send.
          </p>
          <AgentConnect command={`claude mcp add --transport http frankx ${MCP_ENDPOINT}`} endpoint={MCP_ENDPOINT} answers={exampleAnswers()} />
        </div>
      </section>

      <section className="border-b border-white/[0.08] py-20 lg:py-28" aria-labelledby="packs-title">
        <div className={WRAP}>
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <div>
              <h2 id="packs-title" className={H2}>Eleven packs are planned</h2>
              <p className="mt-4 max-w-2xl text-lg leading-8 text-white/75">
                Each one is a smaller set for one kind of work. None can be downloaded yet. The setup command above is what works today.
              </p>
            </div>
            <Link href="/acos/agents" className={TEXT_LINK}>
              See every role in the catalog
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="mt-12 grid border-t border-white/10 lg:grid-cols-2 lg:gap-x-16">
            {PILLARS.map((p) => (
              <li key={p.id} className="border-b border-white/10">
                <Link href={`/agents/packs/${p.id}`} className={`group flex min-h-20 items-center justify-between gap-6 rounded py-5 ${FOCUS}`}>
                  <span>
                    <span className="text-lg font-semibold text-white group-hover:text-emerald-200">{p.title}</span>
                    {p.id === FREE_PACK ? <span className="ml-3 text-base text-emerald-300">Will be free</span> : null}
                    <span className="mt-1 block text-base leading-7 text-white/70">{p.tagline}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-white/50 transition-transform group-hover:translate-x-1 group-hover:text-emerald-300 motion-reduce:transform-none" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-20 lg:py-28" aria-labelledby="wait-title">
        <div className={`${WRAP} grid gap-10 lg:grid-cols-2 lg:gap-16`}>
          <div>
            <h2 id="wait-title" className={H2}>Hear when a pack is ready</h2>
            <p className="mt-4 max-w-xl text-lg leading-8 text-white/75">
              You get an email when one is released, and build notes along the way.
            </p>
          </div>
          <EmailSignup listType="premium-packs" compact placeholder="you@example.com" buttonText="Join the waitlist" className="self-center" />
        </div>
      </section>
    </div>
  )
}
