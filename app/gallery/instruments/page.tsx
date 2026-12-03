'use client'

import { MidjourneyGallery, type AIArtwork } from '@/components/embeds'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { StudioPicture } from '@/components/gallery/StudioPicture'
import edition from '@/data/studio-instrument-edition.json'
import styles from './edition.module.css'
import { ArrowLeft } from 'lucide-react'

// ── Bio-Tech Instrument Concepts ────────────────────────────────────────────
const instrumentArtworks: AIArtwork[] = [
  {
    id: 'inst-01',
    src: '/images/gallery/instruments/biotech-grand-piano.png',
    preview: <StudioPicture plate="grand-piano" sizes="(max-width: 680px) 92vw, 46vw" className="absolute inset-0 w-full h-full object-contain" />,
    alt: edition['grand-piano'].alt,
    title: 'Bio-Tech Grand Piano',
    prompt: 'Photorealistic cutaway view of a concert grand piano reimagined with biotechnology: transparent glass body revealing titanium skeletal frame, bioluminescent neural network strings that glow cyan when struck, mycelium-threaded soundboard with golden circuit traces, dark navy studio background with subtle volumetric lighting',
    model: 'nano-banana',
    category: 'Piano',
    tags: ['piano', 'glass', 'titanium', 'neural', 'bioluminescent'],
    featured: true,
    parameters: 'Gemini 3 Pro | High Resolution | Pro Tier',
    createdAt: '2026-02-13',
  },
  {
    id: 'inst-02',
    src: '/images/gallery/instruments/biotech-violin-blueprint.png',
    preview: <StudioPicture plate="violin-blueprint" sizes="(max-width: 680px) 92vw, 46vw" className="absolute inset-0 w-full h-full object-contain" />,
    alt: edition['violin-blueprint'].alt,
    title: 'Bio-Tech Violin Blueprint',
    prompt: 'Technical exploded-view blueprint of a bio-tech violin: carbon-fiber body with transparent amber resin panels, mycelium-grown acoustic chambers visible inside, fiber-optic strings that transmit light as sound, engineered bridge with micro-sensor array, dark background with precise measurement annotations in cyan',
    model: 'nano-banana',
    category: 'Strings',
    tags: ['violin', 'blueprint', 'carbon-fiber', 'mycelium', 'exploded-view'],
    featured: true,
    parameters: 'Gemini 3 Pro | High Resolution | Pro Tier',
    createdAt: '2026-02-13',
  },
  {
    id: 'inst-03',
    src: '/images/gallery/instruments/biotech-synthesis-controller.png',
    preview: <StudioPicture plate="synthesis-controller" sizes="(max-width: 680px) 92vw, 46vw" className="absolute inset-0 w-full h-full object-contain" />,
    alt: edition['synthesis-controller'].alt,
    title: 'Bio-Tech Synthesis Controller',
    prompt: 'Futuristic music production desk merging organic and technological: obsidian glass panels with living coral-like controller knobs that pulse with audio signal, bio-luminescent fader strips, transparent display showing waveforms rendered as bio-film organisms, dark studio environment with purple and cyan accent lighting',
    model: 'nano-banana',
    category: 'Electronic',
    tags: ['synthesizer', 'controller', 'coral', 'obsidian', 'studio'],
    parameters: 'Gemini 3 Pro | High Resolution | Pro Tier',
    createdAt: '2026-02-13',
  },
  {
    id: 'inst-04',
    src: '/images/gallery/instruments/biotech-soundboard-mycelium.png',
    preview: <StudioPicture plate="soundboard-mycelium" sizes="(max-width: 680px) 92vw, 46vw" className="absolute inset-0 w-full h-full object-contain" />,
    alt: edition['soundboard-mycelium'].alt,
    title: 'Mycelium Soundboard Cross-Section',
    prompt: 'Extreme close-up cross-section of a piano soundboard reimagined: traditional spruce grain replaced with engineered mycelium acoustic channels that branch like river deltas, embedded gold nano-wire pickups at each node, neural pressure sensors along the bridge, macro photography style with shallow depth of field, dark background',
    model: 'nano-banana',
    category: 'Piano',
    tags: ['soundboard', 'mycelium', 'cross-section', 'macro', 'nano-wire'],
    parameters: 'Gemini 3 Pro | High Resolution | Pro Tier',
    createdAt: '2026-02-13',
  },
  {
    id: 'inst-05',
    src: '/images/gallery/instruments/biotech-hex-drum-pads.png',
    preview: <StudioPicture plate="hex-drum-pads" sizes="(max-width: 680px) 92vw, 46vw" className="absolute inset-0 w-full h-full object-contain" />,
    alt: edition['hex-drum-pads'].alt,
    title: 'Bio-Tech Hex Drum Array',
    prompt: 'Array of hexagonal drum pads built from bio-tech materials: translucent silicone surfaces over bioluminescent cells that change color with strike intensity (blue→cyan→green→gold), titanium honeycomb housing, visible piezo-neural sensor mesh underneath each pad, arranged in ergonomic cluster, dark performance stage lighting',
    model: 'nano-banana',
    category: 'Percussion',
    tags: ['drums', 'hexagonal', 'bioluminescent', 'titanium', 'performance'],
    parameters: 'Gemini 3 Pro | High Resolution | Pro Tier',
    createdAt: '2026-02-13',
  },
  {
    id: 'inst-06',
    src: '/images/gallery/instruments/biotech-future-lab.png',
    preview: <StudioPicture plate="future-lab" sizes="(max-width: 680px) 92vw, 46vw" className="absolute inset-0 w-full h-full object-contain" />,
    alt: edition['future-lab'].alt,
    title: 'Future Music Laboratory',
    prompt: 'Wide establishing shot of a future music laboratory: bio-tech grand piano as centerpiece, walls of living acoustic panels that breathe and adjust, holographic sheet music floating above instruments, ceiling of engineered crystal stalactites for natural reverb, floor channels with flowing bioluminescent coolant, a single musician silhouetted working at dawn',
    model: 'nano-banana',
    category: 'Environment',
    tags: ['laboratory', 'studio', 'establishing-shot', 'holographic', 'dawn'],
    featured: true,
    parameters: 'Gemini 3 Pro | High Resolution | Pro Tier',
    createdAt: '2026-02-13',
  },
]

export default function InstrumentsGalleryPage() {
  return (
    <div className={styles.edition}>
      <section className={styles.opening} aria-labelledby="edition-title">
        <Link href="/gallery" className={styles.crumb}>Back to the gallery</Link>
        <div className={styles.intro}>
          <h1 id="edition-title" className={styles.title}>Instruments reimagined</h1>
          <p className={styles.deck}>Inside a speculative music laboratory, a glass grand piano gives its workings away. Follow the light from the room to the strings and into the soundboard.</p>
        </div>
        <figure>
          <StudioPicture plate="future-lab" className={styles.hero} sizes="(max-width: 1376px) 92vw, 1216px" priority />
          <figcaption className={styles.caption}><span>The music laboratory</span><span>FrankX · Six instrument concepts</span></figcaption>
        </figure>
      </section>
      <section className={styles.details} aria-label="Inside the instrument">
        <figure>
          <StudioPicture plate="grand-piano" className={styles.detailImage} sizes="(max-width: 680px) 92vw, 51vw" />
          <figcaption><h2>Under the lid</h2><p>A clear case exposes the frame. Across the keyboard, a cyan filament traces the path of a note.</p></figcaption>
        </figure>
        <figure>
          <StudioPicture plate="soundboard-mycelium" className={styles.detailImage} sizes="(max-width: 680px) 92vw, 38vw" />
          <figcaption><h2>Inside the grain</h2><p>A cutaway drawing imagines a branching pickup network laid between the layers of a wooden soundboard.</p></figcaption>
        </figure>
      </section>
      {/* Gallery Grid */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mb-8"
        >
          <h2 className="text-2xl font-bold text-white mb-2">The six studies</h2>
          <p className="text-white/45">Open a study to inspect the full image and its generation prompt.</p>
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
