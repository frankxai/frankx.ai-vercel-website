'use client'

import { MidjourneyGallery } from '@/components/embeds'
import { instrumentArtworks } from '@/lib/gallery/instruments'
import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, Sparkles, Music, Cpu } from 'lucide-react'


// ── Design Principles ───────────────────────────────────────────────────────
const principles = [
  {
    icon: Cpu,
    title: 'Engineering Precision',
    description: 'Every component is designed with real acoustic engineering principles — soundboard grain patterns, string tension calculations, resonance chamber geometry.',
  },
  {
    icon: Sparkles,
    title: 'Living Intelligence',
    description: 'Mycelium networks, bioluminescent cells, and neural sensors transform passive instruments into responsive, adaptive organisms.',
  },
  {
    icon: Music,
    title: 'Performance Heritage',
    description: 'Bio-tech augments tradition rather than replacing it. A grand piano is still a grand piano — just one that can feel what you play.',
  },
]

// ── Page ─────────────────────────────────────────────────────────────────────
export default function InstrumentsGalleryPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0b]">
      {/* Hero */}
      <section className="relative overflow-hidden pt-24 pb-16">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-purple-500/5" />
        <div className="absolute top-1/3 left-1/3 w-[600px] h-[400px] bg-cyan-500/8 rounded-full blur-[150px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-purple-500/8 rounded-full blur-[128px]" />

        <div className="relative max-w-7xl mx-auto px-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-white/40 text-sm mb-10">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <Link href="/gallery" className="hover:text-white transition-colors">Gallery</Link>
            <span>/</span>
            <span className="text-white/70">Instruments</span>
          </div>

          {/* Hero content */}
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm font-medium mb-6">
                <Music className="w-4 h-4" />
                Bio-Tech Design Concepts
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 tracking-tight leading-[1.1]">
                Instruments{' '}
                <span className="bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent">
                  Reimagined
                </span>
              </h1>

              <p className="text-lg text-white/50 leading-relaxed mb-8 max-w-lg">
                Where engineering precision meets living intelligence.
                Concert grand pianos with neural network strings. Violins with mycelium acoustics.
                Synthesis controllers grown from coral. Every concept pushes beyond what
                instruments could be in 2026 and beyond.
              </p>

              <div className="flex items-center gap-6 text-white/40 text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  {instrumentArtworks.length} Concepts
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  Gemini 3 Pro
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-400" />
                  High Resolution
                </div>
              </div>
            </motion.div>

            {/* Featured image */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-white/10"
            >
              <Image
                src="/images/gallery/instruments/biotech-grand-piano.png"
                alt="Bio-Tech Grand Piano — glass body, titanium frame, bioluminescent neural network strings"
                fill
                className="object-cover"
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0b]/60 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 text-white/70 text-sm font-medium">
                Bio-Tech Grand Piano — Glass + Titanium + Neural Networks
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Design Principles */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-3 gap-6">
          {principles.map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-6 rounded-xl border border-white/[0.06] bg-white/[0.02]"
            >
              <p.icon className="w-6 h-6 text-cyan-400 mb-4" />
              <h3 className="text-white font-semibold mb-2">{p.title}</h3>
              <p className="text-white/45 text-sm leading-relaxed">{p.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mb-8"
        >
          <h2 className="text-2xl font-bold text-white mb-2">All Concepts</h2>
          <p className="text-white/45">Click any image to view full resolution with generation prompt.</p>
        </motion.div>

        <MidjourneyGallery
          artworks={instrumentArtworks}
          layout="masonry"
          columns={2}
          showPrompts={true}
          showFilters={false}
          theme="tech"
        />
      </section>

      {/* Back to Gallery CTA */}
      <section className="max-w-4xl mx-auto px-6 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 px-6 py-3 bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-white font-medium rounded-xl transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Gallery
          </Link>
        </motion.div>
      </section>
    </div>
  )
}
