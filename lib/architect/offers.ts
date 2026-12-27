import { resolveGoDestination } from '../tools/go-destination.ts'
import { findRecord, sponsorDecision, type ToolRecord } from '../tools/record.ts'

/**
 * Everything the AI Architect may offer after a blueprint. The model chooses an id.
 * Titles, links and disclosures come from here, so it cannot invent a price or a URL.
 * Prices stay on the destination page, which is where Frank changes them.
 */
export type OfferKind = 'guide' | 'project' | 'tool' | 'frank'

type OfferEntry = {
  id: string
  kind: OfferKind
  title: string
  /** Shown to the visitor. */
  detail: string
  action: string
  /** Shown to the model: when this is the honest pick. */
  when: string
  href?: string
  /** Slug behind /go/, for partner tools only. */
  toolSlug?: string
}

export const OFFERS: readonly OfferEntry[] = [
  {
    id: 'guide-first-agent',
    kind: 'guide',
    title: 'First Agent Primer',
    detail: 'Build, deploy and test a first agent, with a working TypeScript example and three eval cases.',
    action: 'Read the free guide',
    when: 'They will write code and have not shipped an agent yet.',
    href: '/guides/first-agent-primer',
  },
  {
    id: 'guide-founder-stack',
    kind: 'guide',
    title: "Founder's AI Stack 2026",
    detail: 'Which AI tools a small company needs first, and which can wait.',
    action: 'Read the free guide',
    when: 'A founder is choosing tools across a whole business rather than building one workflow.',
    href: '/guides/founder-ai-stack-2026',
  },
  {
    id: 'guide-mcp-business',
    kind: 'guide',
    title: 'MCP servers for engineering, sales and marketing',
    detail: 'Which connectors to give an assistant, with configs and security scopes.',
    action: 'Read the free guide',
    when: 'The first build is mostly connecting an assistant to a CRM, analytics or publishing tools.',
    href: '/guides/mcp-servers-claude-code-business',
  },
  {
    id: 'guide-claude-code',
    kind: 'guide',
    title: 'Getting started with Claude Code',
    detail: 'A first session with a coding agent, from install to a finished change.',
    action: 'Read the free guide',
    when: 'They want to build software themselves and are new to coding agents.',
    href: '/guides/claude-code-getting-started',
  },
  {
    id: 'guide-writing-system',
    kind: 'guide',
    title: 'Building an AI writing system',
    detail: 'Draft with AI and keep your own voice, one step at a time.',
    action: 'Read the free guide',
    when: 'The work is newsletters, posts, articles or other writing.',
    href: '/guides/ai-writing-system',
  },
  {
    id: 'guide-second-brain',
    kind: 'guide',
    title: 'Obsidian second brain for AI agents',
    detail: 'Keep notes and research in files that you own and an agent can search.',
    action: 'Read the free guide',
    when: 'The problem is scattered notes, research or personal knowledge.',
    href: '/guides/agentic-obsidian-second-brain',
  },
  {
    id: 'guide-community',
    kind: 'guide',
    title: 'Circle or a custom community app',
    detail: 'Community platforms compared on ownership, price and what it takes to leave.',
    action: 'Read the free guide',
    when: 'They are building a community, membership or cohort.',
    href: '/guides/community-platform-for-creators',
  },
  {
    id: 'guide-music',
    kind: 'guide',
    title: 'Suno prompt playbook',
    detail: 'Prompt structure, style tags and production technique for AI music.',
    action: 'Read the free guide',
    when: 'The project is making music.',
    href: '/guides/suno-prompt-playbook',
  },
  {
    id: 'guide-product-video',
    kind: 'guide',
    title: 'Product videos with AI',
    detail: 'Plan a product video around one claim that you can verify.',
    action: 'Read the free guide',
    when: 'The project is product or marketing video.',
    href: '/guides/higgsfield-ugc-product-video-workflow',
  },
  {
    id: 'guide-enterprise',
    kind: 'guide',
    title: 'Enterprise AI architecture and MCP control planes',
    detail: 'A reference topology for trust zones, tool boundaries and evaluation gates.',
    action: 'Read the free guide',
    when: 'A technical lead is designing agents across teams, tenants or regulated data.',
    href: '/guides/enterprise-ai-architecture-and-mcp-control-planes',
  },
  {
    id: 'guide-agent-ready-site',
    kind: 'guide',
    title: 'Is a website ready for AI agents?',
    detail: 'Eight checks that you or your developer can run on a live site, with the commands.',
    action: 'Read the free guide',
    when: 'The project is their own website: being found, quoted or used by AI assistants.',
    href: '/guides/ai-agent-ready-website-checklist',
  },
  {
    id: 'project-acos',
    kind: 'project',
    title: 'ACOS',
    detail: "Frank's open-source setup of skills, commands and agents for Claude Code.",
    action: 'See the project',
    when: 'They already use Claude Code and want a ready structure of skills and agents.',
    href: '/acos',
  },
  {
    id: 'project-multi-agent',
    kind: 'project',
    title: 'Multi-agent Ops',
    detail: "Starlight Intelligence's playbook for having one agent check another's work. It is still being written, so the page has a waiting list and nothing to buy.",
    action: 'See the waiting list',
    when: 'They already run two or more agents and the hard part is coordinating them or checking their work.',
    href: 'https://starlightintelligence.ai/multi-agent-ops',
  },
  {
    id: 'tool-apify',
    kind: 'tool',
    title: 'Apify',
    detail: 'Runs web scrapers on a schedule and returns structured data.',
    action: 'Open Apify',
    when: 'The first build cannot work without collecting data from public websites on a schedule.',
    toolSlug: 'apify',
  },
  {
    id: 'tool-riverside',
    kind: 'tool',
    title: 'Riverside',
    detail: 'Records remote interviews with a separate local track for each person.',
    action: 'Open Riverside',
    when: 'The first build cannot work without recording remote interviews, a podcast or video calls.',
    toolSlug: 'riverside',
  },
  {
    id: 'tool-elevenlabs',
    kind: 'tool',
    title: 'ElevenLabs',
    detail: 'Turns text into spoken audio and runs voice agents.',
    action: 'Open ElevenLabs',
    when: 'The first build cannot work without generated speech or a voice agent.',
    toolSlug: 'elevenlabs',
  },
  {
    id: 'frank-question',
    kind: 'frank',
    title: 'Take the hard decision to Frank',
    detail: 'Email Frank from the contact page and attach this page. Nothing is booked or charged there.',
    action: 'Write to Frank',
    when: 'One decision is expensive to get wrong and this conversation cannot settle it: customer data, money, a live product, or a choice between architectures.',
    href: '/connect',
  },
  {
    id: 'frank-team',
    kind: 'frank',
    title: 'Work with Frank as a team',
    detail: 'Architecture reviews and design work for companies, with starting prices on the page.',
    action: 'See how it works',
    when: 'A company with a team and a budget wants someone to design or review the system with them.',
    href: '/work-with-me',
  },
]

export const OFFER_IDS = OFFERS.map(offer => offer.id) as [string, ...string[]]
export const DEFAULT_OFFER_ID = 'guide-founder-stack'

export type ResolvedOffer = {
  id: string
  kind: OfferKind
  title: string
  detail: string
  action: string
  href: string
  rel?: string
  external: boolean
  disclosure?: string
}

/** Same decision /go/ makes, so the disclosure describes the link that will open. */
export function resolveOffer(
  id: string,
  records: readonly ToolRecord[],
  outbound: (slug: string) => string | null | undefined,
  now = new Date(),
): ResolvedOffer | null {
  const offer = OFFERS.find(entry => entry.id === id)
  if (!offer) return null
  const { kind, title, detail, action } = offer
  if (!offer.toolSlug) {
    return offer.href ? { id, kind, title, detail, action, href: offer.href, external: offer.href.startsWith('https://') } : null
  }

  const destination = resolveGoDestination({
    slug: offer.toolSlug,
    records,
    outboundDestination: outbound(offer.toolSlug),
    now,
  })
  if (destination.action !== 'hop' && destination.action !== 'outbound') return null
  const record = findRecord(records, offer.toolSlug)
  const sponsored = Boolean(record && sponsorDecision(record, now).sponsored)
  return {
    id,
    kind,
    title,
    detail,
    action,
    href: `/go/${offer.toolSlug}`,
    external: true,
    rel: sponsored ? 'sponsored noopener' : 'noopener',
    disclosure: sponsored
      ? 'Partner link. Frank earns a commission if you buy through it.'
      : 'Frank earns nothing from this link.',
  }
}

/** The offers the model may pick right now, with the ones that cannot be opened left out. */
export function openOfferIds(
  records: readonly ToolRecord[],
  outbound: (slug: string) => string | null | undefined,
  now = new Date(),
) {
  return OFFER_IDS.filter(id => resolveOffer(id, records, outbound, now))
}
