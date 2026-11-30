'use client'

/**
 * Flagship Living Intelligence Preview (/flagship-preview)
 *
 * Refero design benchmarks studied prior to implementation:
 * - Doppler (screens 239d0e93, c06a4833): high-contrast two-column dark hero + filter pills & search.
 * - Arcade & JetBrains (screens c040107c, ab8c2b66, a3591fb1): tabbed catalog/pricing workbench with candid status badges.
 * - OpenAI, Parallel & Hark (screens 8181e585, 460a871f, dccf4ae1): AI assistant drawer with mode chips and grounded citation pills.
 *
 * Emil Kowalski interaction rules enforced:
 * - Zero `transition-all`: explicit GPU-friendly property lists only.
 * - Custom curves: cubic-bezier(0.23, 1, 0.32, 1) for controls (<=200ms) and cubic-bezier(0.32, 0.72, 0, 1) for drawer motion.
 * - Tactile `active:scale-[0.97]` press feedback on buttons, tabs, and pills.
 * - Never animate from scale(0); full prefers-reduced-motion parity.
 */

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  Compass,
  Cpu,
  ExternalLink,
  Layers,
  Mic,
  Music,
  Pause,
  Play,
  Search,
  Send,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react'

import { OrbitalGlass, type OrbitalSatellite } from '@/components/orbital-glass/OrbitalGlass'
import type { HomepageFeaturedRelease } from '@/data/homepage-featured-release'
import type { AskCitation, AskMode } from '@/app/api/flagship-ask/route'

const TACTILE_BTN =
  'transition-[transform,border-color,background-color,color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:transition-none motion-reduce:transform-none'

const TACTILE_LINK =
  'transition-[border-color,background-color,color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none'

type CrewMemberId = 'mini-frank' | 'ceramic-bot' | 'copper-bot' | 'crimson-lobster'
type WorkbenchTabId = 'free' | 'books' | 'tools' | 'prestage'

type CrewGuide = {
  id: CrewMemberId
  name: string
  role: string
  note: string
  destinationLabel: string
  destinationHref: string
}

type WorkbenchItem = {
  id: string
  category: WorkbenchTabId
  title: string
  badge: string
  summary: string
  meta: string
  href: string
  ctaLabel: string
  isAffiliate?: boolean
  disclosure?: string
}

type AskAnswerState = {
  question: string
  answer: string
  citations: AskCitation[]
  mode: 'workers-ai' | 'indexed-public-fallback'
  model: string
  focus: AskMode
}

const CREW_GUIDES: readonly CrewGuide[] = [
  {
    id: 'mini-frank',
    name: 'Mini-Frank',
    role: 'Architect & Composer',
    note: 'Systems, six books, and 845 tracks built around one test: does this leave you more capable and calmer than before?',
    destinationLabel: 'Open AI Architecture Hub',
    destinationHref: '/ai-architecture',
  },
  {
    id: 'ceramic-bot',
    name: 'Ceramic Bot',
    role: 'Visuals & Media DAM',
    note: 'Leica lens on standby. Keeps every editorial header, infographic, and visual asset hashed, crisp, and honest.',
    destinationLabel: 'Explore Visual & Design System',
    destinationHref: '/design',
  },
  {
    id: 'copper-bot',
    name: 'Copper Bot',
    role: 'Books & Research',
    note: 'Reads primary documentation, tracks Model Arena benchmarks, and bridges six published books with university workshops.',
    destinationLabel: 'Open Books & Research',
    destinationHref: '/books',
  },
  {
    id: 'crimson-lobster',
    name: 'Crimson Lobster',
    role: 'Automation & Shipping',
    note: 'Wires deterministic workflows, keeps checkout fail-closed until verified, and replaces bloated 34-item dropdowns with clear paths.',
    destinationLabel: 'Inspect ACOS & Tools',
    destinationHref: '/acos',
  },
]

const ORBIT_SATELLITES: readonly OrbitalSatellite[] = [
  {
    id: 'frontier',
    title: 'Frontier Intelligence',
    detail: 'Research & Model Arena',
    body: 'Source-checked research briefs and Model Arena notes at /research.',
    href: '/research',
    icon: <Cpu className="h-4 w-4" />,
  },
  {
    id: 'creative-half',
    title: 'The Creative Half',
    detail: '845-track music lab',
    body: 'Violin discipline and arrangement craft across /music and /music-lab.',
    href: '/music',
    icon: <Music className="h-4 w-4" />,
  },
  {
    id: 'open-builds',
    title: 'Built in the Open',
    detail: 'ACOS & Architecture',
    body: 'Inspectable system designs and Starlight patterns at /ai-architecture.',
    href: '/ai-architecture',
    icon: <Layers className="h-4 w-4" />,
  },
  {
    id: 'human-potential',
    title: 'Human Potential',
    detail: 'Soulbook & Focus',
    body: 'Reflection frameworks and quiet state practices at /soulbook.',
    href: '/soulbook',
    icon: <Compass className="h-4 w-4" />,
  },
  {
    id: 'field-guides',
    title: 'Field Guides',
    detail: 'Guides, Prompts & Tools',
    body: 'Tested tutorials, prompts, and honest tool comparisons at /guides.',
    href: '/guides',
    icon: <Wrench className="h-4 w-4" />,
  },
  {
    id: 'books-speaking',
    title: 'Books & Speaking',
    detail: '6 books · Universities',
    body: 'Published books, study guides, and workshop kits at /books.',
    href: '/books',
    icon: <BookOpen className="h-4 w-4" />,
  },
]

const HUB_JUMP_RAILS = [
  { label: 'AI Architecture', href: '/ai-architecture' },
  { label: 'ACOS', href: '/acos' },
  { label: 'Research Observatory', href: '/research' },
  { label: 'Model Arena', href: '/research/model-arena' },
  { label: 'Field Guides', href: '/guides' },
  { label: 'Prompt Library', href: '/prompt-library' },
  { label: 'Tools & Stack', href: '/tools' },
  { label: 'Affiliates', href: '/affiliates' },
  { label: 'Ecosystem Map', href: '/ecosystem' },
  { label: 'Workspace', href: '/workspace' },
]

const PILLAR_INDEX = [
  { name: 'Frontier Intelligence', href: '/research' },
  { name: 'The Creative Half', href: '/music' },
  { name: 'Built in the Open', href: '/ai-architecture' },
  { name: 'Human Potential', href: '/soulbook' },
  { name: 'Field Guides', href: '/guides' },
]

const PUBLISHED_BOOKS = [
  {
    title: 'The Golden Age of Creators',
    meta: '5 chapters · Creator thesis',
    cover: '/images/books/golden-age-cover.png',
    href: '/books/golden-age',
  },
  {
    title: 'The Architect’s Playbook',
    meta: 'Systems & AI CoE patterns',
    cover: '/images/books/architects-playbook-cover.png',
    href: '/books',
  },
  {
    title: 'Personal AI Center of Excellence',
    meta: '6-pillar governance',
    cover: '/images/books/personal-ai-coe-cover.png',
    href: '/books',
  },
  {
    title: 'Vibe OS',
    meta: 'Creative state management',
    cover: '/images/books/vibe-os-cover.png',
    href: '/products/vibe-os',
  },
  {
    title: 'Love & Poetry',
    meta: '8 chapters · Verse',
    cover: '/images/books/love-and-poetry-cover.png',
    href: '/books/love-and-poetry',
  },
  {
    title: 'Hoffnung / Hope',
    meta: '8 chapters · DE / EN',
    cover: '/images/books/hoffnung-cover-v2.png',
    href: '/books',
  },
]

const WORKBENCH_TABS: ReadonlyArray<{
  id: WorkbenchTabId
  label: string
  sceneSrc: string
  sceneAlt: string
  sceneTitle: string
  sceneCopy: string
}> = [
  {
    id: 'free',
    label: 'Free Kits (4)',
    sceneSrc: '/images/flagship-preview/brass-wireframe-studio.png',
    sceneAlt: 'Mini-Frank and bots assembling a brass geometric model in Amsterdam',
    sceneTitle: 'Start Free With Verified Delivery',
    sceneCopy: 'Downloadable PDFs and open-source operating kits checked against real delivery records before anything paid opens.',
  },
  {
    id: 'books',
    label: 'Books (6)',
    sceneSrc: '/images/flagship-preview/book-bridge.png',
    sceneAlt: 'Mini-Frank and crew building a bridge between monumental hardcover books',
    sceneTitle: 'Six Books Written to Compound',
    sceneCopy: 'Systems monographs, creative state guides, and poetry readable on-site alongside university study agendas.',
  },
  {
    id: 'tools',
    label: 'Verified Tools (6)',
    sceneSrc: '/images/flagship-preview/core-cast-sheet.png',
    sceneAlt: 'Ceramic Bot, Hammered Copper Bot, and Crimson Lobster studio turnaround',
    sceneTitle: 'Disclosed Affiliate & Merit Picks',
    sceneCopy: 'Partner links carry upfront terms; essential foundation tools with no referral program still sit side-by-side.',
  },
  {
    id: 'prestage',
    label: 'Pre-Stage SKUs (6)',
    sceneSrc: '/images/flagship-preview/fountain-pen-deadlift.png',
    sceneAlt: 'Mini-Frank lifting a fountain pen barbell watched by Crimson Lobster and Copper Bot',
    sceneTitle: 'Paid Kits Held Fail-Closed Until Proven',
    sceneCopy: 'Every paid SKU below remains marked Pre-Stage (Not For Sale) until end-to-end delivery bundles and human approval complete.',
  },
]

const WORKBENCH_ITEMS: readonly WorkbenchItem[] = [
  {
    id: 'wb-vibe-os',
    category: 'free',
    title: 'Vibe OS: Creative State Management',
    badge: 'Free · Delivery 95/100',
    summary: 'Music-assisted focus protocols and Suno creative state workflows packaged as a direct PDF download.',
    meta: 'products/vibe-os/Vibe-OS-Guide.pdf',
    href: '/products/vibe-os',
    ctaLabel: 'Open Free Guide',
  },
  {
    id: 'wb-gen-creator',
    category: 'free',
    title: 'Generative Creator OS',
    badge: 'Free · Delivery 65/100',
    summary: 'Multimodal image, audio, and publishing architecture patterns for independent studios.',
    meta: 'Direct download · Verified delivery route',
    href: '/products/generative-creator-os',
    ctaLabel: 'Open Creator OS',
  },
  {
    id: 'wb-soulbook',
    category: 'free',
    title: "The Creator's Soulbook",
    badge: 'Free · 7 Pillars PDF',
    summary: 'Energy, Mind, Soul, Craft, Capital, Circle, and Legacy structured as a calm reflective vault.',
    meta: 'products/soulbook/soulbook-7-pillars-framework.pdf',
    href: '/soulbook',
    ctaLabel: 'Enter Soulbook',
  },
  {
    id: 'wb-acos',
    category: 'free',
    title: 'Agentic Creator OS (ACOS)',
    badge: 'Open Source · 3 PDFs Verified',
    summary: 'Open-source skill packs, agent workflows, and strict verification contracts for coding agents.',
    meta: 'Open repository · Community MIT',
    href: '/acos',
    ctaLabel: 'Inspect ACOS',
  },
  {
    id: 'wb-book-golden',
    category: 'books',
    title: 'The Golden Age of Creators',
    badge: '5 Chapters',
    summary: 'Why small independent studios with sharp judgment outperform bloated content factories.',
    meta: 'Full chapters online',
    href: '/books/golden-age',
    ctaLabel: 'Read Book',
  },
  {
    id: 'wb-book-architect',
    category: 'books',
    title: "The Architect's Playbook",
    badge: 'Systems Monograph',
    summary: 'Production AI architecture, guardrails, and observability translated for everyday operators.',
    meta: 'Bookshelf & study companion',
    href: '/books',
    ctaLabel: 'Open Shelf',
  },
  {
    id: 'wb-book-coe',
    category: 'books',
    title: 'Personal AI Center of Excellence',
    badge: '6 Pillars',
    summary: 'Governance, budget discipline, and daily rituals without enterprise bloat.',
    meta: 'Companion essay live on blog',
    href: '/blog/personal-ai-coe-under-100-2026',
    ctaLabel: 'Read Companion',
  },
  {
    id: 'wb-book-poetry',
    category: 'books',
    title: 'Love & Poetry + Hoffnung / Hope',
    badge: 'Verse · EN / DE',
    summary: 'Eight-chapter verse volumes exploring human depth alongside technological velocity.',
    meta: 'Bilingual library editions',
    href: '/books/love-and-poetry',
    ctaLabel: 'Read Poetry',
  },
  {
    id: 'wb-tool-elevenlabs',
    category: 'tools',
    title: 'ElevenLabs (/go/elevenlabs)',
    badge: 'Active Affiliate · PartnerStack',
    summary: 'Low-latency voice synthesis and article audio narration used for FrankX voice workflows.',
    meta: 'Disclosed: 22% Starter/Creator/Pro/Scale 12mo (11% Business)',
    href: '/go/elevenlabs',
    ctaLabel: 'Open via /go/elevenlabs',
    isAffiliate: true,
    disclosure: 'PartnerStack referral link; earn commission at no extra cost to you.',
  },
  {
    id: 'wb-tool-higgsfield',
    category: 'tools',
    title: 'Higgsfield (/go/higgsfield)',
    badge: 'Active Affiliate · FirstPromoter',
    summary: 'Cinema-grade character motion and camera direction studio when campaign credits are budgeted.',
    meta: 'Verified referral URL · Checked 2026-10-10',
    href: '/go/higgsfield',
    ctaLabel: 'Open via /go/higgsfield',
    isAffiliate: true,
    disclosure: 'FirstPromoter referral link; rates subject to partner dashboard.',
  },
  {
    id: 'wb-tool-wispr',
    category: 'tools',
    title: 'Wispr Flow (/go/wispr)',
    badge: 'Active Referral',
    summary: 'Fast speech-to-text dictation layer for drafting memos, commits, and field notes without friction.',
    meta: 'Verified referral URL · Checked 2026-10-20',
    href: '/go/wispr',
    ctaLabel: 'Open via /go/wispr',
    isAffiliate: true,
    disclosure: 'Wispr referral link; independent evaluation alongside manual typing.',
  },
  {
    id: 'wb-tool-merit',
    category: 'tools',
    title: 'Anthropic, OpenAI & Google Cloud',
    badge: 'No Affiliate · Merit Pick',
    summary: 'Core foundation models used daily across code, writing, and Cloudflare Workers AI comparisons without any payout.',
    meta: '0% affiliate commission · Recommended solely on performance',
    href: '/affiliates',
    ctaLabel: 'View Full Matrix',
  },
  {
    id: 'wb-pre-blueprint',
    category: 'prestage',
    title: 'Income Architecture Blueprint',
    badge: 'Pre-Stage (Not For Sale)',
    summary: 'Scheduled $67 git-ready operating desk with comparison matrices and fail-closed launch checklists.',
    meta: 'STRIPE_PRICE_INCOME_ARCH · Held pre-stage until delivery test closes',
    href: '/products',
    ctaLabel: 'Inspect Catalog Spec',
  },
  {
    id: 'wb-pre-toolkit',
    category: 'prestage',
    title: 'Creative AI Toolkit & ACOS Kit',
    badge: 'Pre-Stage (Not For Sale)',
    summary: 'Scheduled $47 packaged bundles while free MIT skills and Vibe OS remain available today.',
    meta: 'Held pre-stage · Join newsletter for launch notice',
    href: '#newsletter',
    ctaLabel: 'Get Launch Notice',
  },
  {
    id: 'wb-pre-suno',
    category: 'prestage',
    title: 'Suno Prompt Pack & Visual Creation Loop',
    badge: 'Pre-Stage (Not For Sale)',
    summary: 'Scheduled $29 prompt pack and $147 visual production loop pending asset manifest packaging.',
    meta: 'Fail-closed checkout guard enforced in lib/checkout-products.ts',
    href: '/products',
    ctaLabel: 'View Product Roadmap',
  },
]

const ASK_MODES: ReadonlyArray<{ id: AskMode; label: string }> = [
  { id: 'learn', label: 'Learn' },
  { id: 'music', label: 'Music' },
  { id: 'build', label: 'Build' },
  { id: 'work', label: 'Work' },
]

const ASK_PROMPTS = [
  {
    id: 'free-start',
    mode: 'learn' as AskMode,
    question: 'What free kits can I start with today?',
  },
  {
    id: 'coe',
    mode: 'build' as AskMode,
    question: 'How should I organize my AI stack without wasting subscriptions?',
  },
  {
    id: 'educator',
    mode: 'work' as AskMode,
    question: 'What workshops or materials exist for universities and students?',
  },
  {
    id: 'music',
    mode: 'music' as AskMode,
    question: 'How does music fit alongside AI architecture work?',
  },
  {
    id: 'elevenlabs',
    mode: 'build' as AskMode,
    question: 'Which voice tool do you recommend and what affiliate terms apply?',
  },
]

const INITIAL_ASK_ANSWER: AskAnswerState = {
  question: 'How should I organize my AI stack without wasting subscriptions?',
  answer:
    'Organize your AI stack around Strategy, Governance, Talent, Technology, Data, and Ethics before adding another subscription. Four of the six pillars cost nothing, leaving budget for one primary reasoning model plus optional voice or research tools.',
  citations: [
    { label: 'Personal AI CoE Guide', href: '/blog/personal-ai-coe-under-100-2026', category: 'build' },
    { label: 'Vibe OS Free Guide', href: '/products/vibe-os', category: 'learn' },
  ],
  mode: 'indexed-public-fallback',
  model: 'public-index-v1',
  focus: 'build',
}

export default function FlagshipPreviewClient({
  featuredRelease,
}: {
  featuredRelease: HomepageFeaturedRelease
}) {
  const [activeCrew, setActiveCrew] = useState<CrewMemberId>('mini-frank')
  const [heroStageView, setHeroStageView] = useState<'crew' | 'photo'>('crew')
  const [audioPreviewActive, setAudioPreviewActive] = useState(false)
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState<WorkbenchTabId>('free')
  const [workbenchSearch, setWorkbenchSearch] = useState('')
  const [coachOpen, setCoachOpen] = useState(false)
  const [askMode, setAskMode] = useState<AskMode>('learn')
  const [askInput, setAskInput] = useState('')
  const [askLoading, setAskLoading] = useState(false)
  const [askError, setAskError] = useState('')
  const [askResult, setAskResult] = useState<AskAnswerState>(INITIAL_ASK_ANSWER)
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterMessage, setNewsletterMessage] = useState('')

  const currentCrew = CREW_GUIDES.find((c) => c.id === activeCrew) ?? CREW_GUIDES[0]
  const currentTabMeta =
    WORKBENCH_TABS.find((t) => t.id === activeWorkbenchTab) ?? WORKBENCH_TABS[0]

  const normalizedSearch = workbenchSearch.trim().toLowerCase()
  const filteredWorkbenchItems = WORKBENCH_ITEMS.filter((item) => {
    const matchesTab = normalizedSearch ? true : item.category === activeWorkbenchTab
    if (!matchesTab) return false
    if (!normalizedSearch) return true
    return (
      item.title.toLowerCase().includes(normalizedSearch) ||
      item.summary.toLowerCase().includes(normalizedSearch) ||
      item.badge.toLowerCase().includes(normalizedSearch)
    )
  })

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && coachOpen) {
        setCoachOpen(false)
        return
      }
      if (event.key === '/' && !coachOpen) {
        const target = event.target as HTMLElement | null
        const tag = target?.tagName
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
          return
        }
        event.preventDefault()
        setCoachOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [coachOpen])

  const submitAskQuery = async (queryText: string, modeOverride?: AskMode) => {
    const cleaned = queryText.trim()
    if (!cleaned || askLoading) return
    const activeMode = modeOverride ?? askMode
    setAskMode(activeMode)
    setAskLoading(true)
    setAskError('')
    try {
      const response = await fetch('/api/flagship-ask', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ query: cleaned, mode: activeMode }),
      })
      const data = (await response.json()) as Partial<AskAnswerState> & { error?: string }
      if (!response.ok || !data.answer) {
        setAskError(data.error ?? 'Could not reach the Ask FrankX index right now.')
        return
      }
      setAskResult({
        question: cleaned,
        answer: data.answer,
        citations: Array.isArray(data.citations) ? data.citations : [],
        mode: data.mode === 'workers-ai' ? 'workers-ai' : 'indexed-public-fallback',
        model: data.model ?? 'public-index-v1',
        focus: data.focus ?? activeMode,
      })
      setAskInput('')
    } catch {
      setAskError('Network request failed while querying /api/flagship-ask.')
    } finally {
      setAskLoading(false)
    }
  }

  const handleNewsletterPreview = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!newsletterEmail.trim()) return
    setNewsletterMessage(
      `Preview confirmed for ${newsletterEmail.trim()}. Production subscription submits to /api/newsletter with explicit consent.`
    )
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-[#0a0a0b] pt-20 text-white" data-spectrum="tech">
      {/* Unlisted Preview Banner + Proposed 5-Door Navigation */}
      <div className="border-b border-white/10 bg-[#111114] px-4 py-2 text-center text-xs text-white/75">
        <span className="font-mono uppercase tracking-[0.16em] text-emerald-300">
          Flagship Preview · Character &amp; Living World Edition (Noindex)
        </span>{' '}
        · Proposed 5-door navigation over your rich hub &amp; recovered Amsterdam crew scenes.
      </div>

      <div className="sticky top-20 z-30 mx-auto max-w-6xl px-4 pt-3">
        <nav
          aria-label="Proposed flagship navigation"
          className="liquid-glass flex flex-wrap items-center justify-between gap-4 rounded-full px-5 py-2.5"
        >
          <Link href="/" className="flex items-center gap-2.5 text-sm font-semibold tracking-tight">
            <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-400" />
            <span>FrankX</span>
          </Link>

          <div className="hidden items-center gap-6 text-sm text-white/75 md:flex">
            <a href="#explore" className={`${TACTILE_LINK} hover:text-white`}>
              Explore
            </a>
            <a href="#workbench" className={`${TACTILE_LINK} hover:text-white`}>
              Products
            </a>
            <a href="#learn" className={`${TACTILE_LINK} hover:text-white`}>
              Learn
            </a>
            <a href="#music" className={`${TACTILE_LINK} hover:text-white`}>
              Music
            </a>
            <a href="#work" className={`${TACTILE_LINK} hover:text-white`}>
              Work
            </a>
            <a href="#about" className={`${TACTILE_LINK} hover:text-white`}>
              About
            </a>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="#newsletter"
              className={`rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white hover:border-white/30 ${TACTILE_BTN}`}
            >
              Newsletter
            </a>
            <button
              type="button"
              onClick={() => setCoachOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 px-3.5 py-1.5 text-xs font-semibold text-[#041410] hover:brightness-105 ${TACTILE_BTN}`}
            >
              <span>Ask FrankX</span>
              <kbd className="hidden rounded bg-black/15 px-1.5 py-0.5 font-mono text-[10px] sm:inline-block">
                /
              </kbd>
            </button>
          </div>
        </nav>
      </div>

      {/* 1. Living Amsterdam Hero (Playful Crew Stage + Interactive Compass) */}
      <section className="relative overflow-hidden border-b border-white/10 px-4 pb-20 pt-10 md:px-8 md:pt-14">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(60% 55% at 18% 20%, rgba(16,185,129,0.14), transparent 60%), radial-gradient(50% 50% at 85% 24%, rgba(6,182,212,0.11), transparent 60%)',
          }}
        />
        <div className="relative mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:items-center">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-300">
              Frank Riemer · Founder · AI Architect · Musician
            </p>
            <h1 className="mt-4 text-balance text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Build intelligent systems.{' '}
              <span className="font-serif italic font-medium bg-gradient-to-r from-emerald-300 to-cyan-300 bg-clip-text text-transparent">
                Keep the human craft.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75 md:text-lg">
              An Amsterdam living studio of AI architectures, six published books, 845 original
              tracks, field guides, and collaborative tools, built with enterprise rigor, musical
              instinct, and a crew that actually ships.
            </p>

            {/* Interactive Crew Compass */}
            <div className="liquid-glass mt-7 rounded-[2rem] p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-emerald-300">
                  Choose Your Guide Around the Studio
                </span>
                <span className="text-xs text-white/55">{currentCrew.role}</span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4" role="tablist">
                {CREW_GUIDES.map((crew) => {
                  const selected = crew.id === activeCrew
                  return (
                    <button
                      key={crew.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveCrew(crew.id)}
                      className={`rounded-2xl border px-3 py-2 text-left text-xs font-semibold ${TACTILE_BTN} ${
                        selected
                          ? 'border-cyan-400/55 bg-emerald-500/15 text-white'
                          : 'border-white/10 bg-white/[0.03] text-white/70 hover:text-white'
                      }`}
                    >
                      {crew.name}
                    </button>
                  )
                })}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-white/85">{currentCrew.note}</p>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link
                  href={currentCrew.destinationHref}
                  className={`inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#0a0a0b] hover:bg-white/90 ${TACTILE_BTN}`}
                >
                  {currentCrew.destinationLabel} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setCoachOpen(true)}
                  className={`inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white hover:bg-white/10 ${TACTILE_BTN}`}
                >
                  <Sparkles className="h-3.5 w-3.5 text-cyan-300" /> Ask FrankX
                </button>
              </div>
            </div>
          </div>

          {/* Playful Character Visual Stage + Real Photo Toggle + Audio Pill */}
          <div className="space-y-4">
            <div className="liquid-glass relative overflow-hidden rounded-[2.25rem] p-3">
              <div className="relative aspect-[4/4.3] overflow-hidden rounded-[1.75rem]">
                <Image
                  src={
                    heroStageView === 'crew'
                      ? '/images/flagship-preview/rooftop-telescope.png'
                      : '/images/portraits/frank-presenting-oracle-2025.jpg'
                  }
                  alt={
                    heroStageView === 'crew'
                      ? 'Mini-Frank and crew looking across Amsterdam canal rooftops with a brass telescope'
                      : 'Frank Riemer speaking on stage'
                  }
                  fill
                  loading="eager" unoptimized
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 520px"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex rounded-full border border-white/20 bg-black/65 p-1 backdrop-blur-md">
                    <button
                      type="button"
                      onClick={() => setHeroStageView('crew')}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold ${TACTILE_BTN} ${
                        heroStageView === 'crew'
                          ? 'bg-emerald-400 text-[#05140f]'
                          : 'text-white/75 hover:text-white'
                      }`}
                    >
                      Studio Crew
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroStageView('photo')}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold ${TACTILE_BTN} ${
                        heroStageView === 'photo'
                          ? 'bg-emerald-400 text-[#05140f]'
                          : 'text-white/75 hover:text-white'
                      }`}
                    >
                      Real Stage Photo
                    </button>
                  </div>
                  <span className="rounded-full border border-white/15 bg-black/60 px-3 py-1 font-mono text-[11px] text-cyan-200 backdrop-blur-md">
                    Amsterdam · Living Hub
                  </span>
                </div>
              </div>
            </div>

            {/* Compact Studio Audio Pill */}
            <div className="liquid-glass flex flex-wrap items-center justify-between gap-3 rounded-full px-4 py-2.5">
              <div className="flex items-center gap-3 min-w-0">
                <Image
                  src={featuredRelease.imageUrl}
                  alt={featuredRelease.title}
                  width={40}
                  height={40}
                  loading="eager" unoptimized
                  className="h-10 w-10 rounded-full border border-white/20 object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-white">
                    {featuredRelease.title} · {featuredRelease.duration}
                  </p>
                  <p className="truncate font-mono text-[10px] text-white/60">
                    {featuredRelease.genre.join(' · ')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAudioPreviewActive((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-white hover:bg-white/15"
                >
                  {audioPreviewActive ? (
                    <>
                      <Pause className="h-3 w-3" /> Active
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" /> Preview
                    </>
                  )}
                </button>
                <a
                  href={featuredRelease.sunoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] text-cyan-300 hover:underline"
                >
                  Suno <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. OrbitalGlass Stage Over Brass Wireframe Studio + Rich Hub Jump Rail */}
      <section id="explore" className="border-b border-white/10 px-4 py-20 md:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-300">
                Orbital Glass · Rich Hub Navigation
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-white md:text-4xl">
                Hundreds of pages, guided by one clear ring.
              </h2>
            </div>
            <p className="max-w-md text-sm text-white/70">
              You do not have to shrink a rich library into empty minimalism. Orbital Glass keeps the
              full system one click away while holding visual calm.
            </p>
          </div>

          <OrbitalGlass
            label="FrankX orbital studio architecture"
            spectrum="tech"
            satellites={ORBIT_SATELLITES}
            backdrop={
              <Image
                src="/images/flagship-preview/brass-wireframe-studio.png"
                alt="Mini-Frank and bots assembling a brass geometric structure in Amsterdam"
                fill
                loading="eager" unoptimized
                className="object-cover"
                sizes="100vw"
              />
            }
            subject={
              <div className="text-center">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-emerald-300">
                  FrankX.ai
                </p>
                <p className="mt-1 text-lg font-semibold text-white">Studio Core</p>
                <p className="mt-1 text-xs text-white/75">
                  Architecture, research, books, music, guides, and verified tools.
                </p>
              </div>
            }
          />

          {/* Rich Hub Jump Rail */}
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <span className="mr-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/50">
              Direct Hub Doors:
            </span>
            {HUB_JUMP_RAILS.map((rail) => (
              <Link
                key={rail.href}
                href={rail.href}
                className={`rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-white/80 hover:border-cyan-400/50 hover:text-white ${TACTILE_BTN}`}
              >
                {rail.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 2.5 Refero-Grounded Digital Products, Books & Verified Stack Workbench */}
      <section id="workbench" className="border-b border-white/10 px-4 py-20 md:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-300">
                Catalog &amp; Stack Workbench · Fail-Closed Commerce
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-white md:text-4xl">
                Start with verified free kits. Inspect what ships next.
              </h2>
            </div>

            {/* Doppler-inspired filter search bar */}
            <div className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
              <input
                type="search"
                value={workbenchSearch}
                onChange={(event) => setWorkbenchSearch(event.target.value)}
                placeholder="Search kits, books, ElevenLabs..."
                aria-label="Filter kits, books, and tools"
                className="w-full rounded-full border border-white/15 bg-white/[0.04] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-white/40 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Arcade & JetBrains category tabs */}
          <div className="mt-7 flex flex-wrap gap-2" role="tablist" aria-label="Product and stack categories">
            {WORKBENCH_TABS.map((tab) => {
              const active = !normalizedSearch && activeWorkbenchTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setWorkbenchSearch('')
                    setActiveWorkbenchTab(tab.id)
                  }}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold ${TACTILE_BTN} ${
                    active
                      ? 'border-emerald-400/60 bg-emerald-400/15 text-emerald-200'
                      : 'border-white/12 bg-white/[0.03] text-white/70 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
            {/* Visual Amsterdam Crew Pairing Panel */}
            <div className="liquid-glass overflow-hidden rounded-[2rem] p-3">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-[#111114]">
                <Image
                  src={currentTabMeta.sceneSrc}
                  alt={currentTabMeta.sceneAlt}
                  fill
                  loading="eager"
                  unoptimized
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 440px"
                />
              </div>
              <div className="p-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-cyan-300">
                  {normalizedSearch ? `Filtered Results (${filteredWorkbenchItems.length})` : currentTabMeta.label}
                </p>
                <h3 className="mt-1.5 text-xl font-semibold text-white">{currentTabMeta.sceneTitle}</h3>
                <p className="mt-2 text-xs leading-relaxed text-white/75">{currentTabMeta.sceneCopy}</p>
              </div>
            </div>

            {/* Interactive Workbench Items */}
            <div className="space-y-3">
              {(activeWorkbenchTab === 'tools' || normalizedSearch) &&
              filteredWorkbenchItems.some((item) => item.isAffiliate) ? (
                <div className="rounded-2xl border border-amber-400/30 bg-amber-400/5 px-4 py-3 text-xs text-amber-100/90">
                  <strong>Affiliate Disclosure:</strong> Partner links marked with{' '}
                  <code className="rounded bg-black/40 px-1.5 py-0.5 text-[11px]">/go/*</code> may earn FrankX a referral commission at no extra cost to you. Merit recommendations remain clearly separated.
                </div>
              ) : null}

              {filteredWorkbenchItems.length === 0 ? (
                <div className="liquid-glass rounded-2xl p-6 text-sm text-white/75">
                  No matching kits or tools for &ldquo;{workbenchSearch.trim()}&rdquo;. Clear the filter or open{' '}
                  <Link href="/affiliates" className="text-cyan-300 underline">
                    /affiliates
                  </Link>{' '}
                  or{' '}
                  <Link href="/products" className="text-cyan-300 underline">
                    /products
                  </Link>
                  .
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {filteredWorkbenchItems.map((item) => (
                    <div
                      key={item.id}
                      className="liquid-glass flex flex-col justify-between rounded-2xl p-5"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${
                              item.category === 'prestage'
                                ? 'border border-amber-400/40 bg-amber-400/10 text-amber-200'
                                : item.isAffiliate
                                  ? 'border border-cyan-400/40 bg-cyan-400/10 text-cyan-200'
                                  : 'border border-emerald-400/40 bg-emerald-400/10 text-emerald-200'
                            }`}
                          >
                            {item.badge}
                          </span>
                        </div>
                        <h3 className="mt-3 text-base font-semibold text-white">{item.title}</h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-white/75">{item.summary}</p>
                        {item.disclosure ? (
                          <p className="mt-2 text-[11px] text-cyan-200/80">{item.disclosure}</p>
                        ) : null}
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-3">
                        <span className="truncate font-mono text-[10px] text-white/50">{item.meta}</span>
                        <Link
                          href={item.href}
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white hover:border-cyan-400/50 hover:bg-white/15 ${TACTILE_BTN}`}
                        >
                          {item.ctaLabel} <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Warm Archival Ivory Reading Room — Character Story Spread */}
      <section className="bg-[#f7f4ee] px-4 py-20 text-[#121214] md:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#7b5c34]">
                Editorial Reading Room · Human Stories First
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#121214] md:text-4xl">
                Five Pillars Where Character Meets Substance.
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {PILLAR_INDEX.map((pillar) => (
                <Link
                  key={pillar.name}
                  href={pillar.href}
                  className="rounded-full border border-black/15 bg-white px-3 py-1 text-xs font-medium text-[#2c2a25] hover:border-[#7b5c34]"
                >
                  {pillar.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
            {/* Lead Asymmetric Story Spread */}
            <Link
              href="/soulbook"
              className="group overflow-hidden rounded-[2rem] border border-black/10 bg-[#fffdf9] transition hover:border-[#7b5c34]/45"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src="/images/flagship-preview/phone-facedown.png"
                  alt="Mini-Frank and Ceramic Bot turning the smartphone face down while Lobster rests in headphones"
                  fill
                  loading="eager" unoptimized
                  className="object-cover transition duration-500 group-hover:scale-[1.02]"
                  sizes="(max-width: 1024px) 100vw, 620px"
                />
              </div>
              <div className="p-6 md:p-7">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7b5c34]">
                  Human Potential · The Creator’s Soulbook
                </span>
                <h3 className="mt-2 font-serif text-2xl font-semibold text-[#121214]">
                  Turn the screen down. Recover the attention that makes work worth shipping.
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4b473f]">
                  Energy, Mind, Soul, Craft, Capital, Circle, and Legacy organized as a free
                  Obsidian vault and calm weekly practice.
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#121214]">
                  Open Soulbook <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>

            {/* Two Visual Story Cards */}
            <div className="grid gap-6">
              <Link
                href="/blog/personal-ai-coe-under-100-2026"
                className="group grid overflow-hidden rounded-[2rem] border border-black/10 bg-[#fffdf9] sm:grid-cols-[0.46fr_0.54fr] hover:border-[#7b5c34]/45"
              >
                <div className="relative min-h-[180px]">
                  <Image
                    src="/images/flagship-preview/brass-wireframe-studio.png"
                    alt="Mini-Frank assembling brass geometric architecture"
                    fill
                    loading="eager" unoptimized
                    className="object-cover"
                    sizes="280px"
                  />
                </div>
                <div className="flex flex-col justify-between p-5">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7b5c34]">
                      Frontier Intelligence
                    </span>
                    <h3 className="mt-1.5 font-serif text-xl font-semibold text-[#121214]">
                      Personal AI Center of Excellence
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4b473f]">
                      Six enterprise pillars scaled down to one independent desk, with real budget
                      math and a 20-minute daily ritual.
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#121214]">
                    Read essay <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>

              <Link
                href="/hospitality-intelligence"
                className="group grid overflow-hidden rounded-[2rem] border border-black/10 bg-[#fffdf9] sm:grid-cols-[0.46fr_0.54fr] hover:border-[#7b5c34]/45"
              >
                <div className="relative min-h-[180px]">
                  <Image
                    src="/images/flagship-preview/amsterdam-table.png"
                    alt="Candlelit Amsterdam canal table with pop-up architectural model"
                    fill
                    loading="eager" unoptimized
                    className="object-cover"
                    sizes="280px"
                  />
                </div>
                <div className="flex flex-col justify-between p-5">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7b5c34]">
                      Built in the Open · Hospitality Pilot
                    </span>
                    <h3 className="mt-1.5 font-serif text-xl font-semibold text-[#121214]">
                      Jojo &amp; Harzfenster House Systems
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4b473f]">
                      Booking context, table briefings, and warm aftercare so guests feel hosted
                      rather than processed.
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#121214]">
                    Inspect pilot <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Books, Library OS & Universities (Book Bridge Centerpiece) */}
      <section id="learn" className="border-t border-b border-white/10 px-4 py-20 md:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="liquid-glass mb-10 grid overflow-hidden rounded-[2.25rem] lg:grid-cols-[0.95fr_1.05fr]">
            <div className="relative min-h-[280px]">
              <Image
                src="/images/flagship-preview/book-bridge.png"
                alt="Mini-Frank and crew building a wooden plank bridge between two monumental hardcover books"
                fill
                loading="eager" unoptimized
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 540px"
              />
            </div>
            <div className="flex flex-col justify-center p-7 md:p-10">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-300">
                Learn · Books, Library &amp; Universities
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-white md:text-4xl">
                Six published books, 49 chapters, and modular workshop kits.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/75">
                Read the monographs online, explore open-source study companions in the Library, or
                bring structured AI literacy agendas directly into university seminars.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link
                  href="/books"
                  className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#0a0a0b] hover:bg-white/90"
                >
                  Open Monograph Shelf
                </Link>
                <Link
                  href="/workshops/for-educators"
                  className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white hover:bg-white/10"
                >
                  For Educators &amp; Universities
                </Link>
                <Link
                  href="/library"
                  className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white hover:bg-white/10"
                >
                  Library OS
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {PUBLISHED_BOOKS.map((book) => (
              <Link
                key={book.title}
                href={book.href}
                className="liquid-glass liquid-glass--interactive rounded-2xl p-3"
              >
                <div className="relative aspect-[3/4.2] overflow-hidden rounded-xl">
                  <Image
                    src={book.cover}
                    alt={book.title}
                    fill
                    loading="eager" unoptimized
                    className="object-cover"
                    sizes="(max-width: 768px) 50vw, 180px"
                  />
                </div>
                <h3 className="mt-3 text-sm font-semibold leading-tight text-white">{book.title}</h3>
                <p className="mt-1 text-[11px] text-white/60">{book.meta}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Music & The Creative Half (Piano Conductor + Midnight Playback) */}
      <section
        id="music"
        data-spectrum="soul"
        className="border-b border-white/10 px-4 py-20 md:px-8"
        style={{
          background:
            'radial-gradient(55% 55% at 80% 25%, rgba(245,158,11,0.12), transparent 60%), #0a0a0b',
        }}
      >
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-300">
              Music · The Creative Half
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white md:text-4xl">
              An 845-track studio practice shaped by violin, piano, and rhythm.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/75 md:text-base">
              Music is primary work here, not background filler. Explore released Suno tracks,
              interactive Music Lab instruments, the Music School curriculum, and the free Vibe OS
              creative-state guide.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                href="/music"
                className="rounded-full bg-amber-400 px-5 py-2.5 text-xs font-semibold text-[#170f02] hover:bg-amber-300"
              >
                Open Music Catalog
              </Link>
              <Link
                href="/products/vibe-os"
                className="rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-white hover:bg-white/10"
              >
                Vibe OS Guide
              </Link>
              <Link
                href="/music-lab"
                className="rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-white hover:bg-white/10"
              >
                Music Lab
              </Link>
              <Link
                href="/music/learn"
                className="rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-white hover:bg-white/10"
              >
                Music School
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="liquid-glass overflow-hidden rounded-[2rem] p-2.5 sm:col-span-2">
              <div className="relative aspect-[16/10] overflow-hidden rounded-[1.5rem]">
                <Image
                  src="/images/flagship-preview/piano-conductor.png"
                  alt="Mini-Frank conducting glowing golden notes across piano keys with Copper Bot and Lobster"
                  fill
                  loading="eager" unoptimized
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 620px"
                />
              </div>
            </div>
            <div className="liquid-glass overflow-hidden rounded-2xl p-2">
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl">
                <Image
                  src="/images/flagship-preview/midnight-playback.png"
                  alt="Midnight vinyl listening session in Amsterdam"
                  fill
                  loading="eager" unoptimized
                  className="object-cover"
                  sizes="300px"
                />
              </div>
            </div>
            <div className="liquid-glass overflow-hidden rounded-2xl p-2">
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl">
                <Image
                  src="/images/home/music-lab-studio-v2.webp"
                  alt="FrankX Music Lab studio"
                  fill
                  loading="eager" unoptimized
                  className="object-cover"
                  sizes="300px"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Heavy Lifting With a Fountain Pen — Newsletter & Transparent Commerce */}
      <section id="newsletter" className="border-b border-white/10 px-4 py-20 md:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="liquid-glass grid overflow-hidden rounded-[2.25rem] lg:grid-cols-[0.88fr_1.12fr]">
            <div className="relative min-h-[320px]">
              <Image
                src="/images/flagship-preview/fountain-pen-deadlift.png"
                alt="Mini-Frank lifting a fountain pen barbell coached by Crimson Lobster and Copper Bot"
                fill
                loading="eager" unoptimized
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 520px"
              />
            </div>

            <div className="flex flex-col justify-center p-7 md:p-10">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-300">
                Newsletter &amp; Honest Commerce
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
                Good writing is heavy lifting. Join Creation Chronicles.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/75">
                Weekly field notes on systems, music, and tested tools. Free to read, unsubscribe
                anytime, paired with transparent affiliate disclosures and verified product delivery.
              </p>

              <form onSubmit={handleNewsletterPreview} className="mt-5 flex flex-wrap gap-2.5">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(event) => setNewsletterEmail(event.target.value)}
                  placeholder="you@domain.com"
                  aria-label="Email address"
                  className="min-w-[210px] flex-1 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className={`rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#0a0a0b] hover:bg-white/90 ${TACTILE_BTN}`}
                >
                  Subscribe Free
                </button>
              </form>
              {newsletterMessage ? (
                <p className="mt-3 text-xs text-emerald-300">{newsletterMessage}</p>
              ) : null}

              <div className="mt-6 grid gap-2 border-t border-white/10 pt-5 text-xs text-white/75 sm:grid-cols-2">
                <Link href="/products/vibe-os" className="hover:text-white">
                  • <strong>Vibe OS Guide</strong> (Free · Verified 95/100)
                </Link>
                <Link href="/go/elevenlabs" className="hover:text-white">
                  • <strong>ElevenLabs (/go/elevenlabs)</strong> · PartnerStack affiliate
                </Link>
                <Link href="/affiliates" className="hover:text-white">
                  • <strong>Full Tool Disclosures</strong> (/affiliates)
                </Link>
                <span>• Paid SKUs remain pre-stage until delivery test passes</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Founder Freedom, Collaborations & Core Crew Cast */}
      <section id="work" className="px-4 py-20 md:px-8">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-2">
          <div id="about" className="liquid-glass overflow-hidden rounded-[2.25rem]">
            <div className="relative aspect-[16/10]">
              <Image
                src="/images/flagship-preview/origami-boat.png"
                alt="Mini-Frank sailing a paper origami boat with laptop across Amsterdam sunset water"
                fill
                loading="eager" unoptimized
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 560px"
              />
            </div>
            <div className="p-7">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">
                Work, Speaking &amp; Ventures
              </p>
              <h3 className="mt-2 text-2xl font-semibold text-white">
                Built to protect freedom and compound useful work.
              </h3>
              <p className="mt-2 text-sm text-white/75">
                Explore collaborations across speaking, university education, hospitality
                intelligence, and the broader Starlight Intelligence ecosystem.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link
                  href="/media-kit"
                  className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white hover:border-cyan-400/50"
                >
                  Speaking &amp; Media Kit
                </Link>
                <Link
                  href="/hospitality-intelligence"
                  className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white hover:border-cyan-400/50"
                >
                  Hospitality Systems
                </Link>
                <Link
                  href="/workshops/for-educators"
                  className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white hover:border-cyan-400/50"
                >
                  Universities
                </Link>
                <Link
                  href="/contact"
                  className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white hover:border-cyan-400/50"
                >
                  Collaborate
                </Link>
              </div>
            </div>
          </div>

          <div className="liquid-glass overflow-hidden rounded-[2.25rem]">
            <div className="relative aspect-[16/10] bg-[#f7f4ee]">
              <Image
                src="/images/flagship-preview/core-cast-sheet.png"
                alt="Ceramic Bot, Hammered Copper Bot, and Crimson Lobster reference turnaround sheet"
                fill
                loading="eager" unoptimized
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 560px"
              />
            </div>
            <div className="p-7">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-300">
                Character System · Starlight DAM &amp; Hybrid Infographics
              </p>
              <h3 className="mt-2 text-2xl font-semibold text-white">
                Every character owns a clear engineering role.
              </h3>
              <p className="mt-2 text-sm text-white/75">
                <strong>Ceramic Bot</strong> handles visual DAM and editorial photography;{' '}
                <strong>Copper Bot</strong> owns books and primary-source R&amp;D;{' '}
                <strong>Crimson Lobster</strong> ships deterministic automations, paired strictly with
                crisp HTML typography.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 px-4 py-10 text-xs text-white/55 md:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <p>
            FrankX · Frank Riemer · Founder, AI Architect, Musician · Amsterdam. Independent
            project, not affiliated with or endorsed by Oracle.
          </p>
          <div className="flex gap-4">
            <Link href="/media-kit" className={`${TACTILE_LINK} hover:text-white`}>
              Media Kit
            </Link>
            <Link href="/affiliates" className={`${TACTILE_LINK} hover:text-white`}>
              Disclosures
            </Link>
            <Link href="/licensing" className={`${TACTILE_LINK} hover:text-white`}>
              Licensing
            </Link>
          </div>
        </div>
      </footer>

      {/* Ask FrankX — Clearly Labeled AI Companion Drawer (OpenAI/Parallel/Hark + Emil drawer curve) */}
      {coachOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ask-frankx-title"
          className="fixed inset-0 z-[70] flex justify-end bg-black/75 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) setCoachOpen(false)
          }}
        >
          <div className="flex h-full w-full max-w-md flex-col gap-4 overflow-y-auto border-l border-cyan-400/25 bg-[#0e1015] p-6 transition-[transform,opacity] duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <Image
                  src="/images/flagship-preview/mini-frank-likeness.png"
                  alt="Ask FrankX AI assistant avatar"
                  width={44}
                  height={44}
                  loading="eager"
                  unoptimized
                  className="h-11 w-11 rounded-full border border-cyan-400/40 object-cover"
                />
                <div>
                  <h2 id="ask-frankx-title" className="text-base font-semibold text-white">
                    Ask FrankX (AI Companion)
                  </h2>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-cyan-300">
                    Public knowledge only · Not Frank live · Esc to close
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCoachOpen(false)}
                aria-label="Close Ask FrankX"
                className={`rounded-full border border-white/15 p-1.5 text-white/75 hover:text-white ${TACTILE_BTN}`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-2xl border border-amber-400/25 bg-amber-400/5 p-3 text-xs text-white/75">
              <strong>Transparency &amp; Privacy Notice:</strong> Grounded strictly in approved public
              articles, books, and guides. Private notes, family pages, and personal conversations are
              excluded. Calls fail closed to the indexed public graph when Workers AI is offline.
            </div>

            {/* Mode Pills */}
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Companion focus mode">
              {ASK_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setAskMode(m.id)}
                  className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${TACTILE_BTN} ${
                    askMode === m.id
                      ? 'border-emerald-400/60 bg-emerald-400/15 text-emerald-200'
                      : 'border-white/12 bg-white/[0.03] text-white/70 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Prompt Composer */}
            <form
              onSubmit={(event) => {
                event.preventDefault()
                void submitAskQuery(askInput)
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={askInput}
                onChange={(event) => setAskInput(event.target.value)}
                placeholder="Ask about books, Vibe OS, stack, music..."
                aria-label="Ask FrankX question"
                maxLength={500}
                className="min-w-0 flex-1 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs text-white placeholder:text-white/40 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={askLoading || !askInput.trim()}
                aria-label="Send question"
                className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 px-4 py-2 text-xs font-semibold text-[#041410] disabled:opacity-50 ${TACTILE_BTN}`}
              >
                <Send className="h-3.5 w-3.5" />
                {askLoading ? '...' : 'Ask'}
              </button>
            </form>

            {/* Quick Prompt Chips */}
            <div className="grid gap-1.5">
              {ASK_PROMPTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={askLoading}
                  onClick={() => void submitAskQuery(item.question, item.mode)}
                  className={`rounded-2xl border px-3.5 py-2 text-left text-xs ${TACTILE_BTN} ${
                    askResult.question === item.question
                      ? 'border-cyan-400/50 bg-cyan-500/10 text-white'
                      : 'border-white/10 bg-white/[0.03] text-white/75 hover:text-white'
                  }`}
                >
                  {item.question}
                </button>
              ))}
            </div>

            {askError ? (
              <div className="rounded-2xl border border-red-400/35 bg-red-500/10 p-3 text-xs text-red-200">
                {askError}
              </div>
            ) : null}

            {/* AI-Labeled Answer + Citations */}
            <div className="liquid-glass rounded-2xl p-4 text-sm text-white/85">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-emerald-300">
                  AI-Generated · {askResult.mode === 'workers-ai' ? 'Cloudflare Workers AI' : 'Indexed Public Grounding'}
                </span>
                <span className="font-mono text-[10px] text-white/50">{askResult.focus}</span>
              </div>
              <p className="text-xs leading-relaxed text-white/90">{askResult.answer}</p>
              {askResult.citations.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                  {askResult.citations.map((c) => (
                    <Link
                      key={c.href}
                      href={c.href}
                      className={`inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:border-emerald-300 ${TACTILE_BTN}`}
                    >
                      <Mic className="h-3 w-3" /> {c.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
