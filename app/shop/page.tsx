'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, ArrowRight, ArrowUpRight, ShoppingBag, Sparkles, Gavel, Layers, Terminal } from 'lucide-react'
import auctions from '@/data/auctions.json'
import { auctionShopLabel } from '@/lib/auctions'

const sections = [
  {
    id: 'templates',
    title: 'Templates & Skills',
    description: 'Claude Code skill packs, n8n workflows, Next.js starters, MCP configs, and AI architecture blueprints.',
    image: '/images/downloads/acos-skills-pack.png',
    imageAlt: 'ACOS Skills Pack cover art — agent council ring with skill definition blocks and a terminal command',
    href: '/shop/templates',
    accent: 'from-white/[0.04] to-transparent',
    border: 'border-white/[0.10] hover:border-emerald-400/35',
    icon: Layers,
    badge: 'New',
  },
  {
    id: 'auctions',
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
    title: 'Digital Products',
    description: 'Full courses, toolkits, and operating systems. Soulbook, Vibe OS, ACOS.',
    image: '/images/ecosystem/01-frankx-ecosystem-overview.png',
    imageAlt: 'FrankX product ecosystem diagram — Vibe OS, ACOS, and GenCreator OS with the Starlight layer above',
    href: '/products',
    accent: 'from-white/[0.04] to-transparent',
    border: 'border-white/[0.10] hover:border-emerald-400/35',
    icon: ShoppingBag,
  },
]

export default function ShopPage() {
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

        <div className="relative max-w-7xl mx-auto px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors mb-10"
          >
            <ArrowLeft className="w-4 h-4" />
            Home
          </Link>

          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <div className="flex flex-col items-center gap-4 mb-8">
              <Image
                src="/images/team/draconia-tiger.png"
                alt="Draconia — Product Forge"
                width={72}
                height={72}
                className="rounded-2xl border border-white/[0.08]"
              />
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.04] border border-white/[0.12] text-emerald-300 text-sm font-medium">
                <ShoppingBag className="w-4 h-4" />
                FrankX Shop
              </div>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight">
              Build{' '}
              <span className="text-emerald-400">
                Faster
              </span>
            </h1>

            <p className="text-xl text-white/60 max-w-2xl mx-auto mb-10">
              Templates, blueprints, and tools built by an AI architect who ships in production.
              No theory. Just working code and tested workflows.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Sections Grid */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {visibleSections.map((section, index) => (
            <motion.div
              key={section.id}
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Link
                href={section.href}
                className={`group relative block overflow-hidden rounded-2xl border ${section.border} bg-[#111216]/90 backdrop-blur-sm hover:bg-[#15171c] transition-colors duration-300`}
              >
                {/* Image */}
                <div className="relative aspect-[2/1] overflow-hidden">
                  <Image
                    src={section.image}
                    alt={section.imageAlt}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0b] via-[#0a0a0b]/50 to-transparent" />

                  {section.badge && (
                    <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white/80 text-xs font-medium backdrop-blur-sm">
                      {section.badge}
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <section.icon className="w-5 h-5 text-white/50 group-hover:text-emerald-400 transition-colors" />
                    <h2 className="text-2xl font-bold text-white group-hover:text-emerald-400 transition-colors">
                      {section.title}
                    </h2>
                    <ArrowRight className="w-5 h-5 text-white/30 group-hover:text-emerald-400 group-hover:translate-x-1 transition-[color,transform] ml-auto" />
                  </div>
                  <p className="text-white/55 text-sm leading-relaxed mb-4">
                    {section.description}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-white/40 pt-3 border-t border-white/[0.06]">
                    {typeof section.count === 'number' && <span>{section.count} items</span>}
                    {section.priceRange && <span>{section.priceRange}</span>}
                    <span className="ml-auto font-medium text-emerald-400/80 group-hover:text-emerald-300 transition-colors">
                      Explore collection
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Direct Bridge to Flagship Self-Serve Operating Desk */}
        <div className="mt-10 rounded-2xl border border-emerald-500/30 bg-[#111216]/90 p-6 sm:p-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-300">
              <Terminal className="w-4 h-4" />
              <span>Runnable self-serve operating desk · Candidate bundle (checkout staged)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold text-white">
              Agentic Income Blueprint (v4.1)
            </h2>
            <p className="text-sm text-white/65 leading-relaxed">
              12-file git-ready system with a 19-row verified creator and cloud/GPU partner ledger, FTC/EU claims linter, break-even offer economics CLI, and fail-closed Polar.sh checkout checklist.
            </p>
          </div>
          <a
            href="https://www.agenticincome.ai/offers/blueprint"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-5 py-3 text-sm font-medium text-emerald-200 hover:bg-emerald-500/25 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400"
          >
            Inspect Blueprint offer
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </section>
    </div>
  )
}
