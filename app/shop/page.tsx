'use client'

import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, ArrowRight, ShoppingBag, Sparkles, Gavel, Layers } from 'lucide-react'
import auctions from '@/data/auctions.json'
import { auctionShopLabel } from '@/lib/auctions'

const sections = [
  {
    id: 'templates',
    station: '01',
    title: 'Templates & Skills',
    description: 'Claude Code skill packs, n8n workflows, Next.js starters, MCP configs, and AI architecture blueprints.',
    image: '/images/ai-architecture/seven-plane-stack-hero.webp',
    imageAlt: 'Seven-layer smoked glass architectural stack representing FrankX skill packs and system blueprints',
    href: '/shop/templates',
    accent: 'from-white/[0.04] to-transparent',
    border: 'border-white/[0.10] hover:border-emerald-400/35',
    icon: Layers,
    badge: 'New',
  },
  {
    id: 'auctions',
    station: '02',
    title: 'Auctions',
    description: 'Limited edition prints, custom ACOS builds, and collector drops.',
    image: '/images/gallery/instruments/biotech-grand-piano.png',
    imageAlt: 'Bio-tech grand piano design print from the limited-edition auction drops',
    href: '/auctions',
    count: auctions.length,
    accent: 'from-white/[0.04] to-transparent',
    border: 'border-white/[0.10] hover:border-emerald-400/35',
    icon: Gavel,
    // Neutral until the client clock runs: the prerendered HTML must claim neither live nor closed.
    badge: 'See drop schedule',
    priceRange: '',
  },
  {
    id: 'collectibles',
    station: '03',
    title: 'Collectibles',
    description: 'ACOS trading cards, bio-tech instrument prints, and mixed drop packs.',
    image: '/images/gallery/instruments/biotech-hex-drum-pads.png',
    imageAlt: 'Bio-tech hexagonal drum pads design print from the collectible instrument series',
    href: '/collectibles',
    accent: 'from-white/[0.04] to-transparent',
    border: 'border-white/[0.10] hover:border-emerald-400/35',
    icon: Sparkles,
    badge: 'Genesis Set',
  },
  {
    id: 'products',
    station: '04',
    title: 'Digital Products',
    description: 'Full courses, toolkits, and operating systems. Soulbook, Vibe OS, ACOS.',
    image: '/images/ai-architecture/agent-engine-v1.webp',
    imageAlt: 'Obsidian optical engine module representing FrankX digital operating systems and toolkits',
    href: '/products',
    accent: 'from-white/[0.04] to-transparent',
    border: 'border-white/[0.10] hover:border-emerald-400/35',
    icon: ShoppingBag,
  },
]

export default function ShopPage() {
  const shouldReduceMotion = useReducedMotion()
  // The clock starts after mount so the prerendered HTML and the first client render agree; until then
  // the card shows a neutral schedule label rather than a stale build-time "Live".
  const [nowTs, setNowTs] = useState<number | null>(null)
  useEffect(() => {
    setNowTs(Date.now())
    const timer = setInterval(() => setNowTs(Date.now()), 60_000)
    return () => clearInterval(timer)
  }, [])
  const visibleSections = sections.map((section) =>
    section.id === 'auctions' && nowTs !== null
      ? { ...section, ...auctionShopLabel(auctions, nowTs) }
      : section
  )

  return (
    <div className="min-h-screen bg-[#0a0a0b]">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/[0.06] pt-24 pb-16">
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/[0.04] via-transparent to-transparent" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px),
                             linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)`,
            backgroundSize: '80px 80px',
          }}
        />

        <div className="relative max-w-7xl mx-auto px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-white/55 hover:text-white transition-colors mb-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/50 rounded-md"
          >
            <ArrowLeft className="w-4 h-4" />
            Home
          </Link>

          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.36 }}
            className="max-w-3xl"
          >
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#121317] border border-white/[0.12] text-emerald-300 text-xs font-mono tracking-[0.08em]">
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>[01] FRANKX STOREFRONT</span>
              </div>
              <span className="text-xs font-mono text-white/45">
                Inspect files and scope before you commit
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-5 tracking-[-0.03em] leading-[1.06]">
              Ship systems you can{' '}
              <span className="font-serif italic font-normal text-emerald-300">
                inspect first.
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-white/65 max-w-2xl leading-relaxed">
              Templates, blueprints, and collectible studio editions built for production.
              Every release lists its exact deliverables and availability status up front.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Sections Grid — Nocturnal Display Cases */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-24">
        <div className="mb-8 flex items-center gap-3">
          <span className="font-mono text-[11px] tracking-[0.08em] text-emerald-300/75">[02]</span>
          <span className="text-xs font-medium uppercase tracking-[0.12em] text-white/55">
            Four storefront lanes
          </span>
          <span className="h-px flex-1 bg-white/[0.08]" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {visibleSections.map((section, index) => (
            <motion.div
              key={section.id}
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.32,
                delay: shouldReduceMotion ? 0 : index * 0.06,
              }}
              whileHover={shouldReduceMotion ? undefined : { y: -2 }}
            >
              <Link
                href={section.href}
                className={`group relative block overflow-hidden rounded-2xl border ${section.border} bg-[#111216]/90 backdrop-blur-sm hover:bg-[#15171c] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60`}
              >
                {/* Top-lit Slash display-case rim highlight */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
                />

                {/* Image */}
                <div className="relative aspect-[2/1] overflow-hidden bg-[#0a0a0b]">
                  <Image
                    src={section.image}
                    alt={section.imageAlt}
                    fill
                    className="object-cover transition-transform duration-700 motion-reduce:transition-none group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111216] via-[#0a0a0b]/45 to-transparent" />

                  <div className="absolute top-4 left-4 px-2.5 py-1 rounded-md bg-[#0a0a0b]/80 border border-white/15 text-white/75 text-[11px] font-mono backdrop-blur-sm">
                    {section.station}
                  </div>

                  {section.badge && (
                    <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-[#0a0a0b]/80 border border-white/20 text-white/85 text-xs font-medium backdrop-blur-sm">
                      {section.badge}
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <section.icon className="w-5 h-5 text-white/55 group-hover:text-emerald-400 transition-colors" />
                    <h2 className="text-2xl font-bold text-white group-hover:text-emerald-400 transition-colors">
                      {section.title}
                    </h2>
                    <ArrowRight className="w-5 h-5 text-white/35 group-hover:text-emerald-400 group-hover:translate-x-1 transition-[color,transform] motion-reduce:transition-none ml-auto" />
                  </div>
                  <p className="text-white/60 text-sm leading-relaxed mb-4">
                    {section.description}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-white/45 pt-3 border-t border-white/[0.06]">
                    {typeof section.count === 'number' && <span>{section.count} items</span>}
                    {section.priceRange && <span>{section.priceRange}</span>}
                    <span className="ml-auto font-medium text-emerald-400/85 group-hover:text-emerald-300 transition-colors">
                      Explore collection
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  )
}
