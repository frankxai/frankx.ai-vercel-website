'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Gavel,
  Layers,
  ShoppingBag,
  Sparkles,
} from 'lucide-react'
import auctions from '@/data/auctions.json'
import rawProducts from '@/data/products.json'
import { auctionShopLabel } from '@/lib/auctions'
import AudienceTrackSelector from './components/AudienceTrackSelector'
import BooksShowcaseBand from './components/BooksShowcaseBand'
import FlagshipKitCard from './components/FlagshipKitCard'
import TierHierarchyBand from './components/TierHierarchyBand'
import {
  getFlagshipKits,
  getShowcaseBooks,
  type AudienceTrackId,
} from './components/storefront-data'

const productsCatalogCount = (rawProducts as Array<{ id: string }>).filter(
  (p) => p.id !== 'arcanea-mythic-codex',
).length

const collections = [
  {
    id: 'templates',
    station: '01',
    title: 'Templates & Skills',
    description:
      'Claude Code skill packs, n8n workflows, Next.js starters, MCP configs, and architecture blueprints.',
    image: '/images/ai-architecture/seven-plane-stack-hero.webp',
    imageAlt:
      'Seven-layer smoked glass architectural stack representing FrankX skill packs and blueprints',
    href: '/shop/templates',
    icon: Layers,
    badge: '15 planned',
  },
  {
    id: 'auctions',
    station: '02',
    title: 'Auctions',
    description:
      'Limited-edition prints, custom ACOS builds, and silent proposal drops.',
    image: '/images/gallery/instruments/biotech-grand-piano.png',
    imageAlt:
      'Bio-tech grand piano design print from the limited-edition auction drops',
    href: '/auctions',
    count: auctions.length,
    icon: Gavel,
    // Neutral until the client clock runs: the prerendered HTML must claim neither live nor closed.
    badge: 'See drop schedule',
    priceRange: '',
  },
  {
    id: 'collectibles',
    station: '03',
    title: 'Collectibles',
    description:
      'ACOS trading cards, bio-tech instrument prints, and numbered visual editions.',
    image: '/images/gallery/instruments/biotech-hex-drum-pads.png',
    imageAlt:
      'Bio-tech hexagonal drum pads design print from the collectible instrument series',
    href: '/collectibles',
    icon: Sparkles,
    badge: 'Genesis set',
  },
  {
    id: 'products',
    station: '04',
    title: 'Full Product Catalog',
    description:
      `Inspect all ${productsCatalogCount} catalog records, file manifests, and direct public downloads at /products.`,
    image: '/images/ai-architecture/agent-engine-v1.webp',
    imageAlt:
      'Obsidian optical engine module representing FrankX digital operating systems and toolkits',
    href: '/products',
    icon: ShoppingBag,
    badge: `${productsCatalogCount} entries`,
  },
]

export default function ShopPage() {
  const shouldReduceMotion = useReducedMotion()
  const [selectedTrack, setSelectedTrack] = useState<AudienceTrackId | 'all'>('all')

  // The clock starts after mount so the prerendered HTML and the first client render agree; until then
  // the auction card shows a neutral schedule label rather than a stale build-time state.
  const [nowTs, setNowTs] = useState<number | null>(null)
  useEffect(() => {
    setNowTs(Date.now())
    const timer = setInterval(() => setNowTs(Date.now()), 60_000)
    return () => clearInterval(timer)
  }, [])

  const visibleCollections = collections.map((section) =>
    section.id === 'auctions' && nowTs !== null
      ? { ...section, ...auctionShopLabel(auctions, nowTs) }
      : section,
  )

  const flagshipKits = useMemo(() => getFlagshipKits(), [])
  const showcaseBooks = useMemo(() => getShowcaseBooks(), [])

  const visibleKits = useMemo(() => {
    if (selectedTrack === 'all') return flagshipKits
    const matched = flagshipKits.filter((kit) =>
      kit.audienceTracks.includes(selectedTrack),
    )
    return matched.length > 0 ? matched : flagshipKits
  }, [flagshipKits, selectedTrack])

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white">
      {/* Editorial Hero — SSR-visible on first paint (initial={false}) */}
      <section className="relative overflow-hidden border-b border-white/[0.07] pt-24 pb-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-emerald-500/[0.04] via-transparent to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px),
                             linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)`,
            backgroundSize: '80px 80px',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-6">
          <Link
            href="/"
            className="mb-10 inline-flex min-h-[44px] items-center gap-2 rounded-md text-sm text-white/60 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span>Home</span>
          </Link>

          <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.3 }}
              className="lg:col-span-8"
            >
              <div className="mb-6 flex items-center gap-3">
                <Image
                  src="/images/team/draconia-tiger.png"
                  alt="Draconia — Product Forge emblem"
                  width={44}
                  height={44}
                  className="rounded-xl border border-white/[0.1]"
                />
                <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-emerald-300">
                  <ShoppingBag aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>FrankX Storefront</span>
                </div>
              </div>

              <h1 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Working kits, open books, and systems built to inspect before you buy.
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">
                Everything in this storefront comes out of work shipped by an AI Architect: local toolkits with file manifests, free-to-read books, and templates you can test in your own repo today. Pick your track below, read a chapter first, or join a kit waitlist.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#audience-tracks"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#0a0a0b] transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>Explore 6 tracks</span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </a>
                <a
                  href="#flagship-kits"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/[0.14] bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-white/[0.25] hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
                >
                  <span>Inspect 4 flagship kits</span>
                </a>
                <Link
                  href="/books"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#e8dcc5]/25 bg-[#e8dcc5]/[0.06] px-5 py-2.5 text-sm font-medium text-[#e8dcc5] transition-colors hover:bg-[#e8dcc5]/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8dcc5]"
                >
                  <BookOpen aria-hidden="true" className="h-4 w-4" />
                  <span>Browse books</span>
                </Link>
              </div>
            </motion.div>

            {/* Right-hand factual store ledger summary */}
            <aside className="rounded-2xl border border-white/[0.09] bg-[#111216] p-6 lg:col-span-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-white/45">
                Current release status
              </p>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-baseline justify-between border-b border-white/[0.06] pb-2.5">
                  <dt className="text-white/60">Audience tracks</dt>
                  <dd className="font-mono text-white">6 dedicated lanes</dd>
                </div>
                <div className="flex items-baseline justify-between border-b border-white/[0.06] pb-2.5">
                  <dt className="text-white/60">Flagship kits</dt>
                  <dd className="font-mono text-emerald-300">4 staged · Waitlist</dd>
                </div>
                <div className="flex items-baseline justify-between border-b border-white/[0.06] pb-2.5">
                  <dt className="text-white/60">Published books</dt>
                  <dd className="font-mono text-[#e8dcc5]">Free online + Family</dd>
                </div>
                <div className="flex items-baseline justify-between">
                  <dt className="text-white/60">Checkout gate</dt>
                  <dd className="font-mono text-white/75">Human-reviewed</dd>
                </div>
              </dl>
            </aside>
          </div>
        </div>
      </section>

      {/* Free / Kit / System / Books Hierarchy */}
      <TierHierarchyBand />

      {/* 6 Audience Tracks */}
      <AudienceTrackSelector
        selectedTrack={selectedTrack}
        onSelectTrack={setSelectedTrack}
      />

      {/* 4 Flagship Commercial Kits */}
      <section
        id="flagship-kits"
        aria-labelledby="flagship-kits-heading"
        className="mx-auto max-w-7xl px-6 pb-16"
      >
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-cyan-300/85">
              Flagship commercial kits
            </p>
            <h2
              id="flagship-kits-heading"
              className="mt-1 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl"
            >
              Four packaged kits and systems
            </h2>
          </div>

          <div className="flex items-center gap-3 text-xs text-white/60">
            <span>
              Showing <strong className="text-white">{visibleKits.length}</strong> of{' '}
              {flagshipKits.length} kits
            </span>
            {selectedTrack !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedTrack('all')}
                className="min-h-[44px] rounded-lg px-3 text-emerald-300 underline underline-offset-4 hover:text-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
              >
                Show all 4 kits
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {visibleKits.map((kit) => (
            <FlagshipKitCard
              key={kit.slug}
              kit={kit}
              highlighted={
                selectedTrack !== 'all' &&
                kit.audienceTracks.includes(selectedTrack)
              }
            />
          ))}
        </div>
      </section>

      {/* Books & Family Library Showcase */}
      <BooksShowcaseBand books={showcaseBooks} />

      {/* Supporting Storefront Collections */}
      <section
        aria-labelledby="collections-heading"
        className="mx-auto max-w-7xl px-6 py-16"
      >
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-white/50">
              More collections
            </p>
            <h2
              id="collections-heading"
              className="mt-1 font-display text-2xl font-semibold tracking-tight text-white"
            >
              Templates, drops, and the full catalog
            </h2>
          </div>
          <p className="text-sm text-white/55">
            Direct routes across skills, limited editions, and individual manifests.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {visibleCollections.map((section) => (
            <Link
              key={section.id}
              href={section.href}
              className="group relative block overflow-hidden rounded-2xl border border-white/[0.09] bg-[#111216] transition-[border-color,background-color] duration-200 hover:border-emerald-400/35 hover:bg-[#15171d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 motion-reduce:transition-none"
            >
              <div className="relative aspect-[2/1] overflow-hidden">
                <Image
                  src={section.image}
                  alt={section.imageAlt}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0b] via-[#0a0a0b]/55 to-transparent" />

                <span className="absolute top-4 left-4 rounded-full border border-white/15 bg-[#0a0a0b]/80 px-2.5 py-1 font-mono text-[11px] text-white/70 backdrop-blur-sm">
                  {section.station}
                </span>

                {section.badge && (
                  <div className="absolute top-4 right-4 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white/85 backdrop-blur-sm">
                    {section.badge}
                  </div>
                )}
              </div>

              <div className="p-6">
                <div className="mb-3 flex items-center gap-3">
                  <section.icon
                    aria-hidden="true"
                    className="h-5 w-5 text-white/50 transition-colors group-hover:text-emerald-400 motion-reduce:transition-none"
                  />
                  <h3 className="font-display text-xl font-semibold text-white transition-colors group-hover:text-emerald-300 motion-reduce:transition-none">
                    {section.title}
                  </h3>
                  <ArrowRight
                    aria-hidden="true"
                    className="ml-auto h-5 w-5 text-white/35 transition-[color,transform] group-hover:translate-x-1 group-hover:text-emerald-400 motion-reduce:transition-none"
                  />
                </div>
                <p className="mb-4 text-sm leading-relaxed text-white/60">
                  {section.description}
                </p>
                <div className="flex items-center gap-4 border-t border-white/[0.06] pt-3 text-xs text-white/45">
                  {typeof section.count === 'number' && (
                    <span>{section.count} items</span>
                  )}
                  {section.priceRange && <span>{section.priceRange}</span>}
                  <span className="ml-auto font-medium text-emerald-400/85 group-hover:text-emerald-300">
                    Explore collection
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
