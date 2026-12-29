import { TrackedLink } from '@/components/analytics/TrackedLink'

type Item = {
  name: string
  description: string
  href: string
  external?: boolean
}

const productItems = [
  {
    name: 'All products',
    description: 'Every FrankX kit, system and course on one page.',
    href: '/products',
  },
  {
    name: 'Vibe OS',
    description: 'AI music creation system with prompts, workflows, and production tips.',
    href: '/products/vibe-os',
  },
  {
    name: 'Creative AI Toolkit',
    description: 'Prompts, templates, and rituals for creators shipping consistently.',
    href: '/products/creative-ai-toolkit',
  },
  {
    name: 'Generative Creator OS',
    description: 'A multi-modal studio for music, visuals, and writing.',
    href: '/products/generative-creator-os',
  },
  {
    name: 'Agentic Creator OS',
    description: 'Build autonomous agents and developer-grade workflows.',
    href: '/products/agentic-creator-os',
  },
]

const foundationItems = [
  {
    name: 'Alchemy field kit',
    description: 'A viewing worksheet, twelve source records and twelve prompts for Gemini Deep Research.',
    href: '/alchemy#field-register',
  },
  {
    name: 'Free Playbooks',
    description: 'Downloadable AI playbooks to get started fast.',
    href: '/free-playbook',
  },
  {
    name: 'AI Assessment',
    description: 'Find your next step with a quick assessment.',
    href: '/ai-assessment',
  },
  {
    name: 'Prompt Library',
    description: 'Curated prompts for creators and operators.',
    href: '/prompt-library',
  },
  {
    name: 'Templates',
    description: 'Ready-to-use workflows and checklists.',
    href: '/templates',
  },
]

const toolItems = [
  {
    name: 'All Interactive Tools',
    description: 'The full instrument room — live tools plus what is in build.',
    href: '/tools',
  },
  {
    name: 'AI ROI Calculator',
    description: 'Model costs, payback months, and break-even for an AI initiative.',
    href: '/tools/roi-calculator',
  },
  {
    name: 'AI Strategy Canvas',
    description: 'Six-section planning canvas with guided questions and templates.',
    href: '/tools/strategy-canvas',
  },
  {
    name: 'Social Tool Decision Atlas',
    description: 'Evidence-checked comparison of social tools by role and price.',
    href: '/tools/social-media',
  },
]

const intelligenceItems = [
  {
    name: 'Intelligence Atlas',
    description: 'Flagship research and frameworks.',
    href: '/intelligence-atlas',
  },
  {
    name: 'Agentic AI Center',
    description: 'Agent systems, playbooks, and updates.',
    href: '/agentic-ai-center',
  },
  {
    name: 'Creation Chronicles',
    description: 'Strategic storytelling OS and narratives.',
    href: '/products/creation-chronicles',
  },
  {
    name: 'Vibe OS Sessions',
    description: 'AI music experiments and studio notes.',
    href: '/music',
  },
]

const affiliateProgramItems = [
  {
    name: 'Builder Stack',
    description: 'Verified design, publishing, and voice tools with freshness checks and inline disclosure.',
    href: '/resources/builder-stack',
  },
  {
    name: 'ElevenLabs Voice Architecture',
    description: 'Consent-first voice synthesis, founder journal audio briefings, and PartnerStack disclosure.',
    href: '/guides/elevenlabs-voice-guide',
  },
  {
    name: 'The FrankX Stack',
    description: 'Third-party tools I actually use and recommend, by category.',
    href: '/stack',
  },
  {
    name: 'Affiliate Resource Hub',
    description: 'See the full, transparent policy and all active partner recommendations.',
    href: '/affiliates',
  },
  {
    name: 'Partners & Policy',
    description: 'Plan-tier commission boundaries, 45-day freshness rules, and editorial standards.',
    href: '/partners',
  },
  {
    name: 'Vercel Partner Path',
    description: 'Strong fit for Next.js teams shipping production AI apps.',
    href: 'https://vercel.com',
    external: true,
  },
  {
    name: 'n8n Program',
    description: 'Top no-code automation path for agent workflows and ops.',
    href: 'https://n8n.io',
    external: true,
  },
]

const githubRepoItems = [
  {
    name: 'GitHub Universe Map',
    description: 'Live ecosystem map of active FrankX repositories and priorities.',
    href: '/map',
  },
  {
    name: 'frankxai Organization',
    description: 'Browse public repositories across websites, products, and research.',
    href: 'https://github.com/frankxai',
    external: true,
  },
  {
    name: 'Agent Input Loop',
    description: 'Route decisions through the agent stack before major implementation.',
    href: '/agents',
  },
]

const arcaneaItems = [
  {
    name: 'Arcanea',
    description: 'The 100-year future mythology and worldbuilding academy.',
    href: 'https://arcanea.ai',
    external: true,
  },
  {
    name: 'Arcanea Academy',
    description: 'Guided learning paths for AI worldbuilders.',
    href: 'https://arcanea.ai',
    external: true,
  },
  {
    name: 'The Luminors',
    description: 'AI companions for creation and evolution.',
    href: 'https://arcanea.ai',
    external: true,
  },
  {
    name: 'Arcanea Platform',
    description: 'The full Arcanea experience.',
    href: 'https://arcanea.ai',
    external: true,
  },
]

const learningItems = [
  {
    name: 'Agent Collective OS',
    description: 'Operating system for orchestrating multi-agent collaboration.',
    href: '/guides/agent-collective-operating-system',
  },
  {
    name: 'Skills Library Playbook',
    description: 'How to activate the FrankX skill stack with precision.',
    href: '/guides/skills-library-playbook',
  },
  {
    name: 'Guides',
    description: 'In-depth tutorials and frameworks.',
    href: '/guides',
  },
  {
    name: 'Blog',
    description: 'Essays, experiments, and launch notes.',
    href: '/blog',
  },
  {
    name: 'Music Lab',
    description: 'Learn to create AI music with Suno.',
    href: '/music-lab',
  },
  {
    name: 'Students',
    description: 'Learning paths and community.',
    href: '/students',
  },
  {
    name: 'Developers',
    description: 'Agentic workflows for builders.',
    href: '/developers',
  },
]

const seoItems: Item[] = [
  {
    name: 'SEO and AEO playbooks',
    description: 'Research a page decision, prepare a brief, and keep the supporting evidence.',
    href: '/resources/seo-aeo',
  },
]

const DIRECTORY: ReadonlyArray<{
  title: string
  section: string
  items: Item[]
}> = [
  {
    title: 'Free resources',
    section: 'free_resources',
    items: [...seoItems, ...foundationItems],
  },
  { title: 'Interactive tools', section: 'built_by_frankx', items: toolItems },
  { title: 'Products', section: 'systems', items: productItems },
  {
    title: 'Research and hubs',
    section: 'research_hubs',
    items: intelligenceItems,
  },
  {
    title: 'Partner programs',
    section: 'partner_links',
    items: affiliateProgramItems,
  },
  {
    title: 'Public repositories',
    section: 'build_in_public',
    items: githubRepoItems,
  },
  { title: 'Guides', section: 'guides', items: learningItems },
  { title: 'Arcanea', section: 'worldbuilding', items: arcaneaItems },
]
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_')

/** Every link the current /resources page carries, so the new page loses none of them. */
export function ResourcesDirectory() {
  return DIRECTORY.map((d) => (
    <section key={d.section} className="rs-directory" aria-labelledby={`dir-${d.section}`}>
      <h2 id={`dir-${d.section}`}>{d.title}</h2>
      <ul>
        {d.items.map((i) => (
          <li key={i.name}>
            <TrackedLink
              href={i.href}
              {...(i.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              eventName="resource_hub_card_clicked"
              eventProperties={{ section: d.section, card: slug(i.name) }}
            >
              {i.name}
            </TrackedLink>
            <p>{i.description}</p>
          </li>
        ))}
      </ul>
    </section>
  ))
}
