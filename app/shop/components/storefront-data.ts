import rawProducts from '@/data/products.json'
import { getPublishedBooks } from '@/app/books/lib/books-registry'
import type { BookConfig } from '@/app/books/types'

export type StorefrontTierKey = 'free' | 'kit' | 'system' | 'books'

export interface StorefrontTier {
  key: StorefrontTierKey
  label: string
  priceBand: string
  headline: string
  description: string
  ctaLabel: string
  ctaHref: string
}

export const STOREFRONT_TIERS: StorefrontTier[] = [
  {
    key: 'free',
    label: 'Free',
    priceBand: '$0 · Open today',
    headline: 'Open skills, vaults, and public guides',
    description:
      'Start without a card: clone Agentic Creator OS, open the Soulbook vault, or read research notes and templates.',
    ctaLabel: 'Browse open work',
    ctaHref: '/acos',
  },
  {
    key: 'kit',
    label: 'Kit',
    priceBand: '$67 – $129 · Waitlist',
    headline: 'Focused, checksummed toolkits',
    description:
      'Self-contained HTML atlases, local verification CLIs, OOXML workbooks, and replayable test suites built to run offline.',
    ctaLabel: 'Inspect kits',
    ctaHref: '#flagship-kits',
  },
  {
    key: 'system',
    label: 'System',
    priceBand: '€149+ · Staged',
    headline: 'Private stack and operator systems',
    description:
      'Hardened Coolify, Tailscale, Langfuse, and LiteLLM infrastructure packs plus full architecture templates.',
    ctaLabel: 'Inspect Sovereign Box Pro',
    ctaHref: '/products/sovereign-box-pro',
  },
  {
    key: 'books',
    label: 'Books',
    priceBand: 'Free online · EN & DE',
    headline: 'Long-form essays, fables, and family stories',
    description:
      'Read complete chapters in the browser, explore the 6-book showcase, or open the bilingual Family Library.',
    ctaLabel: 'Enter the reading room',
    ctaHref: '/books',
  },
]

export type AudienceTrackId =
  | 'students'
  | 'researchers'
  | 'ai-architects'
  | 'worldbuilders'
  | 'founders'
  | 'creators'

export interface AudienceTrack {
  id: AudienceTrackId
  index: string
  label: string
  summary: string
  primaryOutcome: string
  hubHref: string
  hubLabel: string
  freeStartHref: string
  freeStartLabel: string
  kitSlug: string
  kitLabel: string
  bookSlug: string
  bookLabel: string
  recommendedTier: StorefrontTierKey
}

export const AUDIENCE_TRACKS: AudienceTrack[] = [
  {
    id: 'students',
    index: '01',
    label: 'Students',
    summary:
      'Build real projects with clear mental models instead of drowning in tool hype. Start with the graduate AI briefing and free books.',
    primaryOutcome: 'Move from prompt dabbling to portfolio-grade repositories and calm study habits.',
    hubHref: '/students',
    hubLabel: 'Open student hub',
    freeStartHref: '/students/ai-briefing',
    freeStartLabel: 'Read AI briefing (Free)',
    kitSlug: 'gencreator-income-kit',
    kitLabel: 'GenCreator Studio & Income Kit',
    bookSlug: 'golden-age-of-intelligence',
    bookLabel: 'The Golden Age of Intelligence',
    recommendedTier: 'free',
  },
  {
    id: 'researchers',
    index: '02',
    label: 'Researchers',
    summary:
      'Inspect reproducible evaluation suites, provenance ledgers, and primary-source research methods with zero invented metrics.',
    primaryOutcome: 'Verify agent behavior, track claims against evidence, and keep sources auditable.',
    hubHref: '/research',
    hubLabel: 'Open research observatory',
    freeStartHref: '/research/methodology',
    freeStartLabel: 'Read methodology (Free)',
    kitSlug: 'multi-agent-ops',
    kitLabel: 'Multi-Agent Ops + Engineering OS',
    bookSlug: 'wonderproof',
    bookLabel: 'Wonderproof',
    recommendedTier: 'kit',
  },
  {
    id: 'ai-architects',
    index: '03',
    label: 'AI Architects',
    summary:
      'Production patterns, deterministic multi-agent routing, worktree isolation, and private deployment topologies built by an AI Architect.',
    primaryOutcome: 'Prevent silent lockfile drift, forged gates, and unverified patches across CLI harnesses.',
    hubHref: '/ai-architect',
    hubLabel: 'Open AI Architect hub',
    freeStartHref: '/ai-architecture',
    freeStartLabel: 'Inspect blueprints (Free)',
    kitSlug: 'multi-agent-ops',
    kitLabel: 'Multi-Agent Ops + Engineering OS',
    bookSlug: 'fable',
    bookLabel: 'Fable',
    recommendedTier: 'kit',
  },
  {
    id: 'worldbuilders',
    index: '04',
    label: 'Worldbuilders',
    summary:
      'Canon-checked lore systems, Obsidian relationship maps, SHA-256 provenance, and storefront AI-disclosure exports for story universes.',
    primaryOutcome: 'Keep original IPs and Arcanea editions internally consistent from draft to publication.',
    hubHref: '/magic',
    hubLabel: 'Open worldbuilding realm',
    freeStartHref: '/books/arcanea-chronicles',
    freeStartLabel: 'Read Chronicles (Free)',
    kitSlug: 'arcanea-worldkeeper-kit',
    kitLabel: 'Arcanea Worldkeeper Kit',
    bookSlug: 'arcanea-chronicles',
    bookLabel: 'The Chronicles of Arcanea',
    recommendedTier: 'kit',
  },
  {
    id: 'founders',
    index: '05',
    label: 'Founders',
    summary:
      'Lean company architecture, self-hosted inference boxes, 21-program startup credit readiness, and human-gated commercial rails.',
    primaryOutcome: 'Run a private stack on your own keys and credits with explicit spend caps.',
    hubHref: '/for/ai-native-founders',
    hubLabel: 'Open founder planes',
    freeStartHref: '/for/ai-native-founders',
    freeStartLabel: 'Read 4-plane guide (Free)',
    kitSlug: 'sovereign-box-pro',
    kitLabel: 'Sovereign Box Pro',
    bookSlug: 'great-transition',
    bookLabel: 'The Great Transition',
    recommendedTier: 'system',
  },
  {
    id: 'creators',
    index: '06',
    label: 'Creators',
    summary:
      'Packaging workflows, 19-row verified partner math, OOXML scenario workbooks, and creative-state habits for people who ship.',
    primaryOutcome: 'Turn scattered drafts and scripts into clean, checksummed digital releases.',
    hubHref: '/for/creators',
    hubLabel: 'Open creator track',
    freeStartHref: '/soulbook',
    freeStartLabel: 'Open Soulbook (Free)',
    kitSlug: 'gencreator-income-kit',
    kitLabel: 'GenCreator Studio & Income Kit',
    bookSlug: 'the-book-of-secrets',
    bookLabel: 'The Work Behind the Work',
    recommendedTier: 'kit',
  },
]

export const FLAGSHIP_KIT_SLUGS = [
  'gencreator-income-kit',
  'multi-agent-ops',
  'arcanea-worldkeeper-kit',
  'sovereign-box-pro',
] as const

export type FlagshipKitSlug = (typeof FLAGSHIP_KIT_SLUGS)[number]

export interface FlagshipKitItem {
  id: string
  slug: FlagshipKitSlug
  name: string
  tier: 'Kit' | 'System'
  railNote: string
  audienceTracks: AudienceTrackId[]
  badge: string
  priceDisplay: string
  headline: string
  summary: string
  plateSvg: string
  buyIf: string[]
  skipIf: string[]
  deliverables: string[]
  waitlistHref: string
  inspectHref: string
}

const KIT_META: Record<
  FlagshipKitSlug,
  {
    tier: 'Kit' | 'System'
    railNote: string
    audienceTracks: AudienceTrackId[]
  }
> = {
  'gencreator-income-kit': {
    tier: 'Kit',
    railNote: 'Whop bridge staged · Waitlist open',
    audienceTracks: ['creators', 'students'],
  },
  'multi-agent-ops': {
    tier: 'Kit',
    railNote: 'Polar.sh staged · Waitlist open',
    audienceTracks: ['ai-architects', 'researchers'],
  },
  'arcanea-worldkeeper-kit': {
    tier: 'Kit',
    railNote: 'Whop bridge staged · Waitlist open',
    audienceTracks: ['worldbuilders', 'creators'],
  },
  'sovereign-box-pro': {
    tier: 'System',
    railNote: 'Polar.sh staged · Private repo',
    audienceTracks: ['founders', 'ai-architects'],
  },
}

interface RawProductShape {
  id: string
  slug: string
  name: string
  badge?: string
  headline: string
  summary?: string
  buyIf?: string[]
  skipIf?: string[]
  modules?: Array<{ title: string; description: string }>
  offer?: {
    primaryPriceDisplay?: string
    ctaPrimaryHref?: string
  }
}

export function getFlagshipKits(): FlagshipKitItem[] {
  const bySlug = new Map(
    (rawProducts as RawProductShape[]).map((item) => [item.slug, item]),
  )

  return FLAGSHIP_KIT_SLUGS.map((slug) => {
    const record = bySlug.get(slug)
    const meta = KIT_META[slug]
    if (!record) {
      throw new Error(`Missing flagship kit "${slug}" in data/products.json`)
    }
    return {
      id: record.id,
      slug,
      name: record.name,
      tier: meta.tier,
      railNote: meta.railNote,
      audienceTracks: meta.audienceTracks,
      badge: record.badge ?? meta.tier,
      priceDisplay: record.offer?.primaryPriceDisplay ?? 'Waitlist',
      headline: record.headline,
      summary: record.summary ?? record.headline,
      plateSvg: `/images/products/plates/${slug}.svg`,
      buyIf: record.buyIf ?? [],
      skipIf: record.skipIf ?? [],
      deliverables: (record.modules ?? []).map((m) => m.title).slice(0, 4),
      waitlistHref: record.offer?.ctaPrimaryHref ?? `/waitlist?intent=${slug}`,
      inspectHref: `/products/${slug}`,
    }
  })
}

export const SHOWCASE_BOOK_SLUGS = [
  'fable',
  'golden-age-of-intelligence',
  'the-wordless-laws-book-two',
  'arcanea-chronicles',
  'great-transition',
  'hope',
] as const

export function getShowcaseBooks(): BookConfig[] {
  const published = getPublishedBooks()
  const bySlug = new Map(published.map((book) => [book.slug, book]))
  return SHOWCASE_BOOK_SLUGS.flatMap((slug) => {
    const book = bySlug.get(slug)
    return book ? [book] : []
  })
}
