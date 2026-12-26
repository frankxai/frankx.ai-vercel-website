/// <reference types="next/image-types/global" />

'use client'

import { motion, useReducedMotion, AnimatePresence } from 'framer-motion'
import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'
import Link from 'next/link'
import Image, { type StaticImageData } from 'next/image'
import architectureArtwork from '@/public/images/home/ai-architecture-atelier-v2.webp'
import musicArtwork from '@/public/images/home/music-lab-studio-v2.webp'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ArrowRight, ChevronDown, Pause, Play, Sparkles } from 'lucide-react'

import { trackEvent } from '@/lib/analytics'
import { EmailSignup } from '@/components/email-signup'
import { GlowCard } from '@/components/ui/glow-card'
import { FrankOmegaAvatar } from '@/components/FrankOmega'
import TrustedByBlock from '@/components/social-proof/TrustedByBlock'
import { FounderStory } from '@/components/home/FounderStory'
import { MindPalaceAtlas } from '@/components/home/MindPalaceAtlas'
import { SignalRouteSelector } from '@/components/home/SignalRouteSelector'
import { FeaturedTrackPlayer } from '@/components/home/FeaturedTrackPlayer'
import { homepageFeaturedRelease } from '@/data/homepage-featured-release'

// ============================================================================
// TYPES
// ============================================================================

interface LatestPost {
  slug: string
  title: string
  description: string
  category: string
  readingTime: string
  date: string
  image?: string
}

interface FAQItem {
  question: string
  answer: string
}

interface FeaturedTrackData {
  id: string
  title: string
  sunoId: string
  sunoUrl: string
  audioUrl: string
  imageUrl: string
  genre: string[]
  duration: string
  kicker: string
  studioNote: string
  reviewedAt: string
}

interface BookData {
  slug: string
  title: string
  subtitle: string
  coverImage: string
}

interface LibraryBookData {
  slug: string
  title: string
  author: string
  coverImage: string
  quoteCount: number
  chapterCount: number
}

interface HomePageEliteProps {
  latestPosts?: LatestPost[]
  faqs?: FAQItem[]
  featuredTrack?: FeaturedTrackData
  books?: BookData[]
  libraryBooks?: LibraryBookData[]
}

// ============================================================================
// AURORA BACKGROUND
// ============================================================================

function AuroraBackground() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      <div className="absolute inset-0" style={{ backgroundColor: '#0a0a0b' }} />

      {/* Primary emerald blob */}
      <motion.div
        className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.06) 0%, transparent 70%)',
          willChange: 'transform',
        }}
        animate={
          shouldReduceMotion
            ? undefined
            : { x: [0, 50, 0], y: [0, 30, 0], scale: [1, 1.05, 1] }
        }
        transition={shouldReduceMotion ? undefined : { duration: 30, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Secondary cyan blob */}
      <motion.div
        className="absolute top-1/4 right-1/4 w-[500px] h-[500px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(6, 182, 212, 0.04) 0%, transparent 70%)',
          willChange: 'transform',
        }}
        animate={
          shouldReduceMotion
            ? undefined
            : { x: [0, -40, 0], y: [0, -20, 0], scale: [1, 1.08, 1] }
        }
        transition={shouldReduceMotion ? undefined : { duration: 25, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Subtle graphite atmospheric sheen */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[480px] h-[480px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(148, 163, 184, 0.03) 0%, transparent 70%)',
          filter: 'blur(128px)',
        }}
      />

      {/* Noise texture */}
      <div
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px',
        }}
      />
    </div>
  )
}

// ============================================================================
// FEATURED TRACK (inline player for hero)
// ============================================================================

function FeaturedTrack({ track }: { track: FeaturedTrackData }) {
  return <FeaturedTrackPlayer track={track} />
}

// ============================================================================
// HERO
// ============================================================================

// The H1 never moves. Under it, one line rotates through the ambitions people
// arrive with, as explicit verb + phrase pairs so every line reads as written.
// Pair 0 is the server-rendered anchor. The first four come from the site's own
// earlier rotating heroes. No full stops: Frank wants display text without them.
const heroHeadline = 'Get extraordinary with AI'
const heroAmbitions = [
  ['Build', 'your AI OS'],
  ['Design', 'your AI Center of Excellence'],
  ['Architect', 'intelligence that compounds'],
  ['Build', 'your Agentic Creator OS'],
  ['Build', 'your AI workforce'],
  ['Become', 'an AI Architect'],
  ['Become', 'an exceptional FDE'],
  ['Get', 'your business agent ready'],
] as const

const heroOutcome = 'Master the technology, architect intelligent systems, build extraordinary things'

// Serif italic on a two-stop emerald→cyan wash is the premium tell.
const heroVerbClassName =
  'bg-gradient-to-r from-emerald-200 to-cyan-200 bg-clip-text font-serif italic font-normal tracking-[-0.02em] text-transparent'

// pb/-mb extends the clip box below the 1.02 line box without shifting layout —
// every verb ends in "g" and the Playfair descender would otherwise be cut. This
// wrapper is the mask, not SplitText's own `mask` option, whose per-char box is
// exactly the tight line box and would reintroduce that clipping.
const heroLineMaskClassName =
  'relative inline-block -mb-[0.15em] overflow-hidden pb-[0.15em] align-bottom'

const subscribeToHydration = () => () => undefined

let splitTextRegistered = false

// Phrases of similar character count can still wrap to different line counts —
// "your AI Operating System." takes three lines in a 588px column where the
// longer "your AI Center of Excellence." takes two, because its words are
// longer. Left alone, that pushes everything below the H1 down 72px mid-
// rotation. So reserve the tallest candidate's height up front.
//
// Measured rather than hard-coded, because which phrase is tallest depends on
// the column width and the loaded font, and because the lists are meant to grow
// weekly — a hard-coded min-height would silently go stale on the first
// addition. Candidates are measured in a detached probe instead of being
// rendered invisibly in the H1, which would put every candidate into the
// heading's text content for crawlers.
function useReservedLineHeight(
  ref: React.RefObject<HTMLSpanElement | null>,
  candidates: readonly string[] | undefined,
) {
  const [reservedHeight, setReservedHeight] = useState<number>()

  useEffect(() => {
    const el = ref.current
    if (!el || !candidates?.length) return

    // The heading is the wrapping context: the mask span is inline-block, so it
    // shrinks to fit but still breaks at the heading's width.
    const heading = el.closest('h1, [data-rotating-line]')
    if (!heading) return

    const probe = document.createElement('span')
    probe.className = el.className
    probe.setAttribute('aria-hidden', 'true')

    const measure = () => {
      probe.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;width:${heading.clientWidth}px`
      heading.appendChild(probe)
      let tallest = 0
      for (const candidate of candidates) {
        probe.textContent = candidate
        tallest = Math.max(tallest, probe.getBoundingClientRect().height)
      }
      probe.remove()
      // minHeight lands on the padded mask wrapper under border-box, while the
      // probe is styled like the inner span — without this the reservation is
      // short by exactly the descender padding.
      const wrapper = el.parentElement
      const padding = wrapper
        ? parseFloat(getComputedStyle(wrapper).paddingTop) +
          parseFloat(getComputedStyle(wrapper).paddingBottom)
        : 0
      setReservedHeight(tallest ? tallest + padding : undefined)
    }

    measure()
    // Fonts change the wrap points, and Playfair is not there on first paint.
    void document.fonts?.ready.then(measure)

    // Only width can change the wrap points. Gating on it also stops the
    // observer from re-triggering on the height change this hook itself causes.
    let lastWidth = heading.clientWidth
    const remeasureIfResized = () => {
      if (heading.clientWidth === lastWidth) return
      lastWidth = heading.clientWidth
      measure()
    }

    // Both instruments on purpose. The observer catches column changes no
    // resize event fires for; the window listener still runs when observer
    // delivery is starved, since callbacks are tied to the rendering lifecycle
    // and a backgrounded tab stops driving it.
    const observer = new ResizeObserver(remeasureIfResized)
    observer.observe(heading)
    window.addEventListener('resize', remeasureIfResized)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', remeasureIfResized)
      probe.remove()
    }
  }, [ref, candidates])

  return reservedHeight
}

// The rotating line is two inline-block masks (verb, then tail) side by side.
// At narrow widths a long tail wraps inside its own mask and drops below the
// verb, so one pair can take three lines while another takes one. Measuring
// each half alone misses that, so measure every full pair in a clone of the
// paragraph at its real width and reserve the tallest.
function useReservedPairHeight(
  ref: React.RefObject<HTMLParagraphElement | null>,
  pairs: readonly (readonly [string, string])[],
) {
  const [reservedHeight, setReservedHeight] = useState<number>()

  useEffect(() => {
    const line = ref.current
    if (!line?.parentElement) return
    const host = line.parentElement

    const measure = () => {
      const probe = line.cloneNode(true) as HTMLParagraphElement
      probe.setAttribute('aria-hidden', 'true')
      probe.removeAttribute('data-rotating-line')
      probe.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;min-height:0;width:${line.clientWidth}px`
      const halves = probe.querySelectorAll<HTMLElement>('[data-flip-text]')
      probe.querySelectorAll<HTMLElement>('[data-flip-mask]').forEach((mask) => {
        mask.style.minHeight = '0'
      })
      host.appendChild(probe)
      let tallest = 0
      if (halves.length === 2) {
        for (const [verb, tail] of pairs) {
          halves[0].textContent = verb
          halves[1].textContent = tail
          tallest = Math.max(tallest, probe.getBoundingClientRect().height)
        }
      }
      probe.remove()
      setReservedHeight(tallest || undefined)
    }

    measure()
    void document.fonts?.ready.then(measure)

    let lastWidth = line.clientWidth
    const remeasureIfResized = () => {
      if (line.clientWidth === lastWidth) return
      lastWidth = line.clientWidth
      measure()
    }
    const observer = new ResizeObserver(remeasureIfResized)
    observer.observe(line)
    window.addEventListener('resize', remeasureIfResized)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', remeasureIfResized)
    }
  }, [ref, pairs])

  return reservedHeight
}

// SplitText replaces the whole-word crossfade with a per-character wipe: the old
// line leaves upward on a stagger while the new one arrives from below, so the
// eye reads a rolling shutter instead of two words dissolving into each other.
function SplitFlipLine({
  text,
  className,
  animate,
  delay = 0,
  reserveFor,
}: {
  text: string
  className: string
  animate: boolean
  delay?: number
  reserveFor?: readonly string[]
}) {
  const ref = useRef<HTMLSpanElement>(null)
  // React renders the first phrase and never touches this node again — every
  // later swap is imperative, so SplitText's spans are never fighting a rerender.
  const [initialText] = useState(text)
  const renderedText = useRef(text)
  const reservedHeight = useReservedLineHeight(ref, reserveFor)

  useEffect(() => {
    const el = ref.current
    if (!el || renderedText.current === text) return

    if (!animate) {
      el.textContent = text
      renderedText.current = text
      return
    }

    if (!splitTextRegistered) {
      gsap.registerPlugin(SplitText)
      splitTextRegistered = true
    }

    renderedText.current = text
    // tag: 'span' because SplitText defaults to <div>, and a div inside the H1's
    // inline span is invalid nesting. GSAP sets display:inline-block either way,
    // so the yPercent transform still renders.
    let activeSplit: SplitText | null = SplitText.create(el, { type: 'words,chars', aria: 'none', tag: 'span' })

    const tween = gsap.to(activeSplit.chars, {
      yPercent: -115,
      opacity: 0,
      duration: 0.34,
      delay,
      ease: 'power3.in',
      stagger: 0.014,
      onComplete: () => {
        activeSplit?.revert()
        el.textContent = text
        activeSplit = SplitText.create(el, { type: 'words,chars', aria: 'none', tag: 'span' })
        gsap.from(activeSplit.chars, {
          yPercent: 115,
          opacity: 0,
          duration: 0.52,
          ease: 'power3.out',
          stagger: 0.018,
          onComplete: () => {
            // Reverting leaves plain text behind, so nothing accumulates across
            // rotations and copy/select still yields the sentence.
            activeSplit?.revert()
            activeSplit = null
          },
        })
      },
    })

    return () => {
      tween.kill()
      activeSplit?.revert()
      activeSplit = null
      el.textContent = text
    }
  }, [text, animate, delay])

  return (
    <span
      className={heroLineMaskClassName}
      style={reservedHeight ? { minHeight: reservedHeight } : undefined}
      aria-hidden="true"
      data-flip-mask
    >
      <span ref={ref} className={`inline-block ${className}`} data-flip-text>
        {initialText}
      </span>
    </span>
  )
}

function Hero({ featuredTrack }: { featuredTrack?: FeaturedTrackData }) {
  const heroRef = useRef<HTMLElement>(null)
  const rotatingLineRef = useRef<HTMLParagraphElement>(null)
  const rotatingLineHeight = useReservedPairHeight(rotatingLineRef, heroAmbitions)
  const [isHeadlinePaused, setIsHeadlinePaused] = useState(false)
  const [phraseIndex, setPhraseIndex] = useState(0)
  const shouldReduceMotion = useReducedMotion()
  const hasHydrated = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  )
  const isRotating = hasHydrated && !shouldReduceMotion

  // Reveal policy: hero *copy* never animates (headline, outcome, bio, quote).
  // Only the badge chip, the CTA row and the featured-track panel carry
  // data-hero-arrive, so the message is readable at first paint and the
  // motion reads as chrome settling rather than content loading.
  // Subtle SSR-safe entrance reveal: never starts at opacity: 0 and only runs
  // when hydration settles within 450ms so late restores never flash LCP elements.
  useEffect(() => {
    const root = heroRef.current
    if (!root) return
    if (typeof performance !== 'undefined' && performance.now() > 450) return

    let disposed = false
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (disposed) return
      const ctx = gsap.context(() => {
        const targets = root.querySelectorAll('[data-hero-arrive]')
        if (!targets.length) return
        gsap.fromTo(
          targets,
          { y: 14, opacity: 0.88 },
          {
            y: 0,
            opacity: 1,
            duration: 0.52,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            overwrite: 'auto',
          },
        )
      }, root)

      return () => ctx.revert()
    })

    return () => {
      disposed = true
      mm.revert()
    }
  }, [])

  // 4.4s, not the old 3.2s: the per-character wipe plus the tail's 0.12s offset
  // runs ~1.3s, and a phrase needs to sit still long enough to actually be read.
  // The index wraps at the list length, so it returns to the anchor ambition
  // after one pass.
  useEffect(() => {
    if (!isRotating || isHeadlinePaused) return

    const interval = window.setInterval(() => {
      setPhraseIndex((index) => (index + 1) % heroAmbitions.length)
    }, 4400)

    return () => window.clearInterval(interval)
  }, [isRotating, isHeadlinePaused])

  return (
    <section
      ref={heroRef}
      className="relative flex items-start overflow-x-clip pb-16 pt-24 md:pb-20 md:pt-28"
    >
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)] lg:gap-16">
          {/* Left Column — Text Content */}
          <div className="order-1 min-w-0 space-y-8">
            <div className="space-y-6">
              <div
                data-hero-arrive
                className="inline-flex max-w-full min-w-0 flex-wrap items-center gap-2.5 rounded-full border border-white/10 bg-[#121317]/90 px-3.5 py-1.5 backdrop-blur-xl"
              >
                <span className="font-mono text-[10px] tracking-[0.08em] text-emerald-300/80">[01]</span>
                <span className="h-3 w-px bg-white/15" aria-hidden="true" />
                <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                <span className="min-w-0 text-sm text-white/70">Frank Riemer · AI Architect and founder</span>
              </div>

              <h1
                className="max-w-4xl font-display text-[2.35rem] font-bold leading-[0.98] tracking-[-0.05em] text-white min-[400px]:text-5xl sm:text-6xl lg:text-[4rem] xl:text-[4.5rem]"
                aria-label="Get extraordinary with AI"
              >
                {heroHeadline}
              </h1>

              <div className="flex max-w-2xl items-start gap-3">
                <p
                  ref={rotatingLineRef}
                  style={rotatingLineHeight ? { minHeight: rotatingLineHeight } : undefined}
                  data-rotating-line
                  className="min-h-[2.3em] min-w-0 flex-1 font-display text-2xl font-semibold leading-[1.15] tracking-[-0.03em] text-white/90 sm:text-3xl"
                  aria-label={`${heroAmbitions[0][0]} ${heroAmbitions[0][1]}`}
                >
                  <span className="sr-only">{`${heroAmbitions[0][0]} ${heroAmbitions[0][1]}`}</span>
                  <SplitFlipLine
                    text={heroAmbitions[phraseIndex % heroAmbitions.length][0]}
                    className={heroVerbClassName}
                    animate={isRotating}
                  />{' '}
                  <SplitFlipLine
                    text={heroAmbitions[phraseIndex % heroAmbitions.length][1]}
                    className="text-white"
                    animate={isRotating}
                    delay={0.12}
                  />
                </p>
                {/* Always rendered so hydration never shifts the line; only
                    interactive while it is actually rotating (WCAG 2.2.2). */}
                <button
                  type="button"
                  onClick={() => setIsHeadlinePaused((paused) => !paused)}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/50 transition-colors hover:border-emerald-200/30 hover:text-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70 ${
                    isRotating ? 'visible' : 'invisible'
                  }`}
                  aria-label={isHeadlinePaused ? 'Play changing headline' : 'Pause changing headline'}
                  aria-pressed={isHeadlinePaused}
                  aria-hidden={isRotating ? undefined : true}
                  tabIndex={isRotating ? undefined : -1}
                >
                  {isHeadlinePaused ? (
                    <Play className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Pause className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              <p className="max-w-2xl text-xl font-medium leading-[1.3] tracking-[-0.02em] text-white/80 sm:text-2xl">
                {heroOutcome}
              </p>

              <p className="max-w-2xl text-lg leading-8 text-white/65 md:text-xl">
                I&apos;m an AI Architect who also makes music. I build in public from Amsterdam and teach what works.
              </p>

              <div className="flex items-center gap-3">
                <FrankOmegaAvatar size="xs" />
                <p className="max-w-lg font-serif text-lg italic leading-7 text-white/70">
                  &ldquo;I build to understand. I document so the people I love can build after me.&rdquo;
                </p>
              </div>
            </div>

            {/* CTAs — full-width on 320px; labels wrap instead of overflowing the viewport */}
            <div data-hero-arrive className="flex w-full min-w-0 max-w-full flex-col gap-3 sm:flex-row sm:gap-4">
              <Link
                href="/architect"
                onClick={() => trackEvent('hero_cta_click', { type: 'architect' })}
                className="group flex h-auto min-h-14 w-full min-w-0 max-w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black px-5 py-3 text-center text-base font-medium leading-snug shadow-lg shadow-emerald-500/20 transition-[background-color,box-shadow,transform] hover:shadow-xl hover:shadow-emerald-500/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b] active:scale-[0.98] sm:w-auto sm:px-8 sm:py-0"
              >
                <span className="text-balance">Meet your AI Architect</span>
                <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href="/work-with-me"
                onClick={() => trackEvent('hero_cta_click', { type: 'work_with_frank' })}
                className="flex h-auto min-h-14 w-full min-w-0 max-w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-center text-base font-medium leading-snug text-white backdrop-blur-xl transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b] sm:w-auto sm:px-8 sm:py-0"
              >
                <span className="text-balance">Work with Frank</span>
              </Link>
            </div>

            <p className="max-w-xl text-[11px] leading-5 text-white/70">
              Independent project by former Oracle AI architect Frank Riemer. Not affiliated with,
              endorsed by, or sponsored by Oracle.
            </p>
          </div>

          {/* Right Column — Featured Track */}
          <div id="featured-track" data-hero-arrive className="relative order-2 min-w-0 scroll-mt-24">
            <div className="mb-3 hidden items-center gap-3 lg:flex">
              <span className="font-mono text-[10px] tracking-[0.08em] text-emerald-300/75">[02]</span>
              <span className="h-px flex-1 bg-white/10" aria-hidden="true" />
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-white/50">
                Studio signal
              </span>
            </div>
            <p className="mb-4 font-mono text-[11px] tracking-[0.08em] text-emerald-300/60 lg:hidden">
              Latest studio release · optional listening
            </p>
            <FeaturedTrack track={featuredTrack ?? homepageFeaturedRelease} />
          </div>
        </div>
      </div>
    </section>
  )
}

// ============================================================================
// AUTHORITY BAR
// ============================================================================

const credentials = [
  'AI Architect & Musician',
  'Former AI Architect at Oracle',
]

function AuthorityBar() {
  return (
    <section className="py-16 md:py-20 border-t border-white/5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 md:gap-x-0"
        >
          {credentials.map((item, i) => (
            <div key={item} className="flex items-center">
              {i > 0 && <div className="hidden md:block w-px h-4 bg-white/10 mx-6 lg:mx-8" />}
              <span className="text-sm md:text-base text-white/60 font-medium tracking-wide">
                {item}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

// ============================================================================
// PRODUCTS & TOOLS — Expanded 6-card grid
// ============================================================================

const products = [
  {
    title: 'Sovereign Business Kits',
    description: 'Modular starter-kit templates (Micro-SaaS, Marketplace, Creator Hub). Launch list open.',
    href: '/waitlist',
    color: 'emerald' as const,
  },
  {
    title: 'Mental Models & Peak OS',
    description: 'The 8 Sovereign Mental Models, cognitive operating systems, and high-performance protocols for operating in Godmode.',
    href: '/mental-models',
    color: 'cyan' as const,
  },
  {
    title: 'Agentic Creator OS',
    description: 'An open creator operating system for agent skills, commands, and repeatable workflows running on your own keys.',
    href: '/acos',
    color: 'cyan' as const,
  },
  {
    title: 'AI Architecture Hub',
    description: 'Patterns for agent workflows, orchestration, governance, and production-minded system design. Built from Oracle to production.',
    href: '/ai-architecture',
    color: 'blue' as const,
  },
  {
    title: 'Music Lab',
    description: 'Playable browser instruments (violin, piano, drums, and pads) with guided notes and tabs.',
    href: '/music-lab',
    color: 'amber' as const,
  },
  {
    title: 'Sovereign Creator Blueprint',
    description: 'The complete 4-layer architecture connecting local-first agents, digital assets, and independent revenue streams.',
    href: '/gencreator/blueprints',
    color: 'emerald' as const,
  },
]

function ProductsTools() {
  return (
    <section className="py-24 lg:py-32 border-t border-white/5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12 md:mb-16"
        >
          <p className="mb-4 text-xs font-medium tracking-[0.1em] text-emerald-300/80">
            Products & Tools
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-4">
            Ways to go further
          </h2>
          <p className="text-base text-white/60 max-w-2xl mx-auto">
            Start with the open work. Choose a paid tool only when its scope fits the capability you
            are ready to build next.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {products.map((product, i) => (
            <motion.div
              key={product.title}
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <GlowCard href={product.href} color={product.color} className="p-5 sm:p-6 h-full hover:-translate-y-0.5">
                <div className="h-0.5 w-full bg-gradient-to-r from-emerald-500/50 to-cyan-500/50 rounded-full mb-5" />
                <h3 className="text-base sm:text-lg font-semibold text-white mb-2 group-hover:text-emerald-400 transition-colors">
                  {product.title}
                </h3>
                <p className="text-sm text-white/50 leading-relaxed">
                  {product.description}
                </p>
                <div className="mt-4 flex items-center gap-1.5 text-xs text-white/60 group-hover:text-white/75 transition-colors">
                  <span>Learn more</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </GlowCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================================================================
// HUB SHOWCASE — Proof-led homepage entry room
// ============================================================================

interface HubShowcaseProps {
  id: string
  eyebrow: string
  title: string
  description: string
  imageSrc: StaticImageData
  imageAlt: string
  links: {
    label: string
    detail: string
    href: string
  }[]
  ctaLabel: string
  ctaHref: string
  color: 'emerald' | 'amber'
  mediaSide: 'left' | 'right'
}

function HubShowcase({
  id,
  eyebrow,
  title,
  description,
  imageSrc,
  imageAlt,
  links,
  ctaLabel,
  ctaHref,
  color,
  mediaSide,
}: HubShowcaseProps) {
  const headingId = `${id}-title`
  const theme = color === 'emerald'
    ? {
        room: 'border-emerald-300/[0.15] bg-[#0a1110]/95',
        eyebrow: 'text-emerald-300/[0.80]',
        cta: 'bg-emerald-300 text-[#03120d] hover:bg-emerald-200 focus-visible:ring-emerald-300/70',
        link: 'hover:border-emerald-300/25 hover:bg-emerald-300/[0.06] focus-visible:border-emerald-300/40 focus-visible:bg-emerald-300/[0.08]',
        index: 'text-emerald-300/[0.75]',
        visualBorder: 'border-emerald-200/[0.15]',
      }
    : {
        room: 'border-amber-300/[0.15] bg-[#120e08]/95',
        eyebrow: 'text-amber-300/[0.80]',
        cta: 'bg-amber-300 text-[#1a1002] hover:bg-amber-200 focus-visible:ring-amber-300/70',
        link: 'hover:border-amber-300/25 hover:bg-amber-300/[0.06] focus-visible:border-amber-300/40 focus-visible:bg-amber-300/[0.08]',
        index: 'text-amber-300/[0.75]',
        visualBorder: 'border-amber-200/[0.15]',
      }

  const textColumn = mediaSide === 'right'
    ? 'lg:col-span-4 lg:col-start-1'
    : 'lg:col-span-4 lg:col-start-9'
  const mediaColumn = mediaSide === 'right'
    ? 'lg:col-span-8 lg:col-start-5'
    : 'lg:col-span-8 lg:col-start-1'

  const imageBlock = (
    <Link
      href={ctaHref}
      aria-label={`Explore ${title}`}
      onClick={() => trackEvent('homepage_proof_room_cta_clicked', {
        room: id,
        destination: ctaHref,
        placement: 'visual',
      })}
      className={`group/media relative block aspect-[16/10] overflow-hidden rounded-[1.5rem] border ${theme.visualBorder} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/[0.55] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0a0a0b]`}
    >
      <Image
        src={imageSrc}
        alt={imageAlt}
        fill
        placeholder="blur"
        className="object-cover transition-transform duration-700 ease-out motion-safe:group-hover/media:scale-[1.012] motion-reduce:transition-none"
        sizes="(max-width: 639px) calc(100vw - 76px), (max-width: 1023px) calc(100vw - 108px), (max-width: 1279px) 60vw, 720px"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0a0a0b]/90 to-transparent" />
      <div aria-hidden="true" className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 text-white sm:inset-x-6 sm:bottom-6">
        <span className="text-sm font-semibold sm:text-base">Explore {title}</span>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-[#0a0a0b]/50 transition-colors group-hover/media:bg-white/15 group-focus-visible/media:bg-white/15">
          <ArrowRight className="h-4 w-4 transition-transform duration-200 motion-safe:group-hover/media:translate-x-0.5 motion-reduce:transition-none" />
        </span>
      </div>
    </Link>
  )

  return (
    <section id={id} aria-labelledby={headingId} className="scroll-mt-24 border-t border-white/5 py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <GlowCard color={color} className={`rounded-[2rem] ${theme.room}`}>
          <div className="grid gap-x-10 gap-y-7 p-5 sm:p-7 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-8 lg:p-10 xl:gap-x-16 xl:p-12">
            <header className={`order-1 min-w-0 self-end ${textColumn} lg:row-start-1`}>
              <p className={`mb-3 text-xs font-medium tracking-[0.08em] ${theme.eyebrow}`}>
                {eyebrow}
              </p>
              <h2 id={headingId} className="text-3xl font-semibold tracking-[-0.035em] text-white sm:text-4xl lg:text-5xl">
                {title}
              </h2>
            </header>

            <div className={`order-2 min-w-0 ${mediaColumn} lg:row-span-2 lg:row-start-1`}>
              {imageBlock}
            </div>

            <div className={`order-3 flex min-w-0 flex-col self-start ${textColumn} lg:row-start-2`}>
              <p className="max-w-xl text-base leading-7 text-white/75">
                {description}
              </p>

              <Link
                href={ctaHref}
                onClick={() => trackEvent('homepage_proof_room_cta_clicked', {
                  room: id,
                  destination: ctaHref,
                  placement: 'primary',
                })}
                className={`group/cta mt-6 inline-flex min-h-12 w-fit max-w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-center text-sm font-semibold transition-[background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b] active:translate-y-0 motion-reduce:transform-none motion-reduce:transition-none ${theme.cta}`}
              >
                {ctaLabel}
                <ArrowRight className="h-4 w-4 transition-transform duration-200 motion-safe:group-hover/cta:translate-x-0.5 motion-reduce:transition-none" />
              </Link>

              <nav aria-label={`${title} starting points`} className="mt-7">
                <p className="mb-2 text-xs font-medium text-white/65">Start here</p>
                <ul className="space-y-2">
                  {links.map((link, index) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={() => trackEvent('homepage_proof_room_resource_clicked', {
                          room: id,
                          destination: link.href,
                          position: index + 1,
                        })}
                        className={`group/link grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-white/[0.07] px-3.5 py-3 transition-[background-color,border-color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 motion-reduce:transition-none ${theme.link}`}
                      >
                        <span className={`font-mono text-xs ${theme.index}`}>{String(index + 1).padStart(2, '0')}</span>
                        <span>
                          <span className="block text-sm font-medium text-white/[0.88]">{link.label}</span>
                          <span className="mt-0.5 block text-sm leading-5 text-white/65">{link.detail}</span>
                        </span>
                        <ArrowRight className="h-4 w-4 text-white/[0.38] transition-transform duration-200 motion-safe:group-hover/link:translate-x-0.5 group-hover/link:text-white/70 motion-reduce:transition-none" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>
        </GlowCard>
      </div>
    </section>
  )
}

// ============================================================================
// CREATIVE WORLDS — Full-width cinematic banner
// ============================================================================

function CreativeWorlds() {
  return (
    <section className="py-24 lg:py-32 border-t border-white/5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative rounded-3xl overflow-hidden"
        >
          {/* Banner image */}
          <div className="relative aspect-[21/9] sm:aspect-[21/7]">
            <Image
              src="/images/arcanea/eldrian-conclave-20260301.webp"
              alt="Cinematic AI world-building concept art"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 1200px"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0b] via-[#0a0a0b]/40 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0b]/60 to-transparent" />
          </div>

          {/* Overlay text */}
          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10">
            <p className="mb-2 text-xs font-medium tracking-[0.1em] text-amber-400/70">
              Creative Worlds
            </p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight mb-3">
              Creative Systems Lab
            </h2>
            <p className="text-sm sm:text-base text-white/50 max-w-lg mb-6">
              Experiments in AI-native storytelling, design systems, media pipelines, and autonomous creative infrastructure.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/map"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 text-amber-200 px-5 py-2.5 text-sm font-medium transition-colors"
              >
                Explore the System
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

// ============================================================================
// DESIGN LAB — Image grid showcase
// ============================================================================

const designLabImages = [
  { src: '/images/design-lab/nature-01-digital-garden-hero.png', alt: 'Digital Garden' },
  { src: '/images/design-lab/nature-02-neural-roots.png', alt: 'Neural Roots' },
  { src: '/images/design-lab/nature-03-code-vines.png', alt: 'Code Vines' },
  { src: '/images/design-lab/nature-04-data-streams.png', alt: 'Data Streams' },
  { src: '/images/design-lab/nature-05-forest-architecture.png', alt: 'Forest Architecture' },
  { src: '/images/design-lab/nature-07-intelligence-bloom.png', alt: 'Intelligence Bloom' },
]

function DesignLab() {
  return (
    <section className="py-24 lg:py-32 border-t border-white/5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-10"
        >
          <p className="mb-3 text-xs font-medium tracking-[0.1em] text-cyan-300/70">
            Visual Experiments
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-4">
            Design Lab
          </h2>
          <p className="text-base text-white/50 max-w-xl">
            Generative art experiments. Nature-tech fusion aesthetics.
            Digital gardens where code meets organic form.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mb-6">
          {designLabImages.map((img, i) => (
            <motion.div
              key={img.src}
              initial={false}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="relative aspect-square rounded-2xl overflow-hidden group/img"
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                className="object-cover transition-transform duration-500 group-hover/img:scale-105"
                sizes="(max-width: 768px) 50vw, 33vw"
              />
              <div className="absolute inset-0 bg-black/20 group-hover/img:bg-black/10 transition-colors" />
            </motion.div>
          ))}
        </div>

        <Link
          href="/design-lab"
          className="inline-flex items-center gap-2 text-sm font-medium text-cyan-300 hover:text-cyan-200 transition-colors"
        >
          Visit Design Lab
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  )
}

// ============================================================================
// BOOKS SHOWCASE — Horizontal scroll
// ============================================================================

function BooksShowcase({ books }: { books: BookData[] }) {
  if (!books || books.length === 0) return null

  return (
    <section id="books" className="scroll-mt-24 py-24 lg:py-32 border-t border-white/5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10"
        >
          <div>
            <p className="mb-3 text-xs font-medium tracking-[0.1em] text-amber-400/50">
              Frank&apos;s Books
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-3">
              Books &amp; Writing
            </h2>
            <p className="text-base text-white/50 max-w-lg">
              Spanning poetry, discipline, creativity, and hope. Read free online or download as PDF.
            </p>
          </div>
          <Link
            href="/books"
            className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors flex-shrink-0"
          >
            Browse books
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>

        {/* Horizontal scroll on mobile, grid on desktop */}
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 sm:overflow-visible snap-x snap-mandatory sm:snap-none">
          {books.map((book, i) => (
            <motion.div
              key={book.slug}
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="flex-shrink-0 w-[140px] sm:w-auto snap-start"
            >
              <Link href={`/books/${book.slug}`} className="group block">
                <div className="relative aspect-[2/3] rounded-xl overflow-hidden mb-3 shadow-lg shadow-black/30 group-hover:shadow-xl group-hover:shadow-black/40 transition-shadow">
                  <Image
                    src={book.coverImage}
                    alt={book.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    sizes="(max-width: 640px) 140px, (max-width: 768px) 33vw, 16vw"
                  />
                </div>
                <h3 className="text-sm font-medium text-white group-hover:text-emerald-400 transition-colors line-clamp-1">
                  {book.title}
                </h3>
                <p className="text-xs text-white/60 line-clamp-1">{book.subtitle}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================================================================
// LIBRARY OS — Curated book deep-dives + open-source system
// ============================================================================

function LibraryShowcase({ libraryBooks }: { libraryBooks: LibraryBookData[] }) {
  if (!libraryBooks || libraryBooks.length === 0) return null

  return (
    <section className="py-24 lg:py-32 border-t border-white/5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10"
        >
          <div>
            <p className="mb-3 text-xs font-medium tracking-[0.1em] text-emerald-400/60">
              The Library OS · Open Source
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-3">
              Every book, a permanent asset
            </h2>
            <p className="text-base text-white/50 max-w-xl">
              Curated deep-dives — quotes, chapter summaries, and the connections between ideas. Built on the open-source <Link href="/library/approach" className="text-white/80 underline decoration-white/20 underline-offset-4 hover:decoration-emerald-400/60 transition">Library OS</Link>. Clone it. Run it. Make your reading life public.
            </p>
          </div>
          <div className="flex flex-col items-start sm:items-end gap-2 flex-shrink-0">
            <Link
              href="/library"
              className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors"
            >
              Browse the Library
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/library/build"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/5 px-4 py-2.5 text-xs font-medium text-emerald-200 hover:border-emerald-400/50 hover:bg-emerald-400/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              Build your own
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {libraryBooks.slice(0, 5).map((book, i) => (
            <motion.div
              key={book.slug}
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
            >
              <Link href={`/library/${book.slug}`} className="group block">
                <div className="relative aspect-[2/3] rounded-xl overflow-hidden mb-3 shadow-lg shadow-black/30 group-hover:shadow-xl group-hover:shadow-black/40 transition-shadow ring-1 ring-white/5 group-hover:ring-emerald-400/30">
                  <Image
                    src={book.coverImage}
                    alt={`${book.title} by ${book.author}`}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2 flex items-center gap-2 text-[10px] text-white/90">
                    <span className="rounded-full bg-emerald-500/20 backdrop-blur px-2 py-0.5 ring-1 ring-emerald-400/40">
                      {book.quoteCount} quotes
                    </span>
                    <span className="rounded-full bg-white/10 backdrop-blur px-2 py-0.5 ring-1 ring-white/20">
                      {book.chapterCount} ch
                    </span>
                  </div>
                </div>
                <h3 className="text-sm font-medium text-white group-hover:text-emerald-400 transition-colors line-clamp-1">
                  {book.title}
                </h3>
                <p className="text-xs text-white/60 line-clamp-1">{book.author}</p>
              </Link>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs text-white/60"
        >
          <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400/60" /> MIT-licensed</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400/60" /> Cross-AI portable</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400/60" /> SEO + JSON-LD per book</span>
        </motion.div>
      </div>
    </section>
  )
}

// ============================================================================
// LATEST ARTICLES — Expanded to 6 posts
// ============================================================================

function LatestArticles({ posts }: { posts: LatestPost[] }) {
  if (!posts || posts.length === 0) return null

  return (
    <section className="py-24 lg:py-32 border-t border-white/5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12 md:mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
            Latest
          </h2>
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors"
          >
            All articles
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
          {posts.map((post, i) => (
            <motion.div
              key={post.slug}
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <GlowCard href={`/blog/${post.slug}`} color="emerald" className="p-0 h-full hover:-translate-y-0.5 overflow-hidden">
                {post.image && (
                  <div className="relative h-36 w-full overflow-hidden">
                    <Image
                      src={post.image}
                      alt={post.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0b]/80 to-transparent" />
                  </div>
                )}
                <div className="p-5 sm:p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="rounded-full bg-white/5 px-2 py-0.5 text-[11px] font-medium tracking-[0.04em] text-white/50 sm:text-xs">
                      {post.category}
                    </span>
                    <span className="text-xs text-white/60">{post.readingTime}</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold text-white mb-2 group-hover:text-emerald-400 transition-colors line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-sm text-white/50 line-clamp-2 leading-relaxed">
                    {post.description}
                  </p>
                </div>
              </GlowCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================================================================
// LEARNING HUB — 4-card grid
// ============================================================================

const learningCards = [
  {
    title: 'Students & Creators',
    description: 'AI guides for students, families, and aspiring creators.',
    href: '/students',
    image: '/images/blog/agi-2026-opportunities-students-creators-hero.png',
    color: 'cyan' as const,
  },
  {
    title: 'Guides & Tutorials',
    description: 'Step-by-step guides from beginner to advanced.',
    href: '/guides',
    image: '/images/blog/ultimate-guide-ai-coding-agents-2026-hero-v2.png',
    color: 'emerald' as const,
  },
  {
    title: 'Watch',
    description: 'Video tutorials and workshop recordings.',
    href: '/watch',
    image: '/images/blog/creators-ai-toolkit-workshop-hero.png',
    color: 'cyan' as const,
  },
  {
    title: 'Tools & Resources',
    description: 'Curated tools, templates, and resource libraries.',
    href: '/tools',
    image: '/images/blog/golden-age-field-guide-hero.png',
    color: 'amber' as const,
  },
]

function LearningHub() {
  return (
    <section className="py-24 lg:py-32 border-t border-white/5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-10"
        >
          <p className="mb-3 text-xs font-medium tracking-[0.1em] text-cyan-400/50">
            Resources
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-4">
            Learn & Explore
          </h2>
          <p className="text-base text-white/50 max-w-lg">
            Guides, courses, video tutorials, and tools — everything you need to level up.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
          {learningCards.map((card, i) => (
            <motion.div
              key={card.href}
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <GlowCard href={card.href} color={card.color} className="p-0 h-full hover:-translate-y-0.5 overflow-hidden">
                <div className="relative h-40 w-full overflow-hidden">
                  <Image
                    src={card.image}
                    alt={card.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0b]/80 to-transparent" />
                </div>
                <div className="p-5 sm:p-6">
                  <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-emerald-400 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-sm text-white/50 leading-relaxed">{card.description}</p>
                  <div className="mt-3 flex items-center gap-1.5 text-xs text-white/60 group-hover:text-white/75 transition-colors">
                    <span>Explore</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </GlowCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================================================================
// EMAIL CTA
// ============================================================================

function EmailCTA() {
  return (
    <section className="py-24 lg:py-32 border-t border-white/5">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-8 sm:p-12 text-center backdrop-blur-xl"
        >
          <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-40 h-40 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

          <div className="relative">
            {/* FRANK-Ω avatar */}
            <div className="mx-auto mb-4 w-12 h-12 rounded-full overflow-hidden border border-blue-500/30">
              <Image
                src="/images/mascot/frank-omega-chibi-avatar-v1_thumb.jpeg"
                alt="FRANK-Ω"
                width={48}
                height={48}
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span className="text-sm text-emerald-400">Field notes</span>
            </div>

            <h2 className="text-2xl md:text-3xl font-semibold text-white mb-2">
              Stay in the Signal Loop
            </h2>
            <p className="text-sm text-white/60 mb-8 max-w-xs mx-auto">
              Field notes from the workspace. No noise—just the latest story, framework, and soundtrack I&apos;m shipping.
            </p>
            <div className="max-w-sm mx-auto">
              <EmailSignup
                listType="newsletter"
                placeholder="your@email.com"
                buttonText="Subscribe"
                compact
              />
            </div>
            <p className="mt-4 text-xs text-white/60">
              Unsubscribe anytime. No spam.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

// ============================================================================
// FAQ SECTION
// ============================================================================

function FAQSection({ faqs }: { faqs: FAQItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  if (!faqs || faqs.length === 0) return null

  return (
    <section className="py-24 lg:py-32 border-t border-white/5">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12 md:mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
            Frequently asked
          </h2>
        </motion.div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="rounded-2xl border border-white/[0.08] bg-white/[0.03] [backdrop-filter:blur(24px)_saturate(150%)] overflow-hidden transition-colors duration-300 hover:border-white/[0.18] hover:bg-white/[0.06] [box-shadow:0_4px_16px_-4px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.04)]"
            >
              <h3 className="text-sm sm:text-base font-semibold text-white">
                <button
                  type="button"
                  id={`faq-trigger-${i}`}
                  aria-expanded={openIndex === i}
                  aria-controls={`faq-answer-${i}`}
                  onClick={() => setOpenIndex(openIndex === i ? null : i)}
                  className="w-full text-left p-5 flex items-center justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                >
                  <span className="pr-4">{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-white/40 flex-shrink-0 transition-transform duration-200 ${
                      openIndex === i ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </h3>
              <AnimatePresence>
                {openIndex === i && (
                  <motion.div
                    id={`faq-answer-${i}`}
                    role="region"
                    aria-labelledby={`faq-trigger-${i}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-5 text-sm text-white/50 leading-relaxed">
                      {faq.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================================================================
// FRANK-Ω — Digital Twin
// ============================================================================

function DigitalTwin() {
  return (
    <section className="py-24 lg:py-32 border-t border-white/5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Image */}
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="relative aspect-square max-w-sm mx-auto lg:mx-0">
              <Image
                src="/images/mascot/frank-omega-pixar-blue-v1.png"
                alt="FRANK-Ω — Digital Twin"
                fill
                className="object-contain"
                sizes="(max-width: 768px) 100vw, 400px"
              />
              {/* Glow behind */}
              <div className="absolute inset-0 -z-10 bg-blue-500/10 rounded-full blur-[80px]" />
            </div>
          </motion.div>

          {/* Text */}
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <p className="mb-3 text-xs font-medium tracking-[0.1em] text-blue-400/60">
              Digital Twin
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-4">
              Meet FRANK-Ω
            </h2>
            <p className="text-base text-white/50 leading-relaxed mb-6">
              FRANK-Ω is a playful digital-twin experiment: a way to turn Frank&apos;s accumulated
              methods, questions, and creative patterns into a companion people can explore. The
              lab documents what works, what still fails, and where human judgment stays essential.
            </p>

            <div className="p-4 rounded-2xl border border-blue-500/20 bg-blue-500/5 mb-6">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full overflow-hidden border border-blue-500/30 shrink-0 mt-0.5">
                  <Image
                    src="/images/mascot/frank-omega-chibi-avatar-v1_thumb.jpeg"
                    alt="FRANK-Ω"
                    width={32}
                    height={32}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <p className="text-sm text-white/60 leading-relaxed italic">
                  &ldquo;Bring me a question, a half-built idea, or something you cannot quite name yet.
                  We will look for the smallest useful next experiment.&rdquo;
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/lab"
                className="inline-flex items-center gap-2 text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors"
              >
                Explore the Lab
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/frankx"
                className="inline-flex items-center gap-2 text-sm font-medium text-white/60 hover:text-white/80 transition-colors"
              >
                The full story
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

// ============================================================================
// FINAL CTA
// ============================================================================

function FinalCTA() {
  return (
    <section className="py-24 lg:py-32 border-t border-white/5 overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative"
        >
          <div className="absolute inset-0 md:-inset-x-10 md:-inset-y-10 bg-gradient-to-r from-emerald-500/5 via-transparent to-cyan-500/5 blur-3xl opacity-30 rounded-3xl pointer-events-none" />

          <div className="relative text-center">
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 tracking-tight">
              Take what serves. Build what endures.
            </h2>
            <p className="font-serif italic text-lg text-white/70 mb-2">
              Sovereignty is not purchased; it is architected.
            </p>
            <p className="text-base text-white/60 mb-8 md:mb-12 max-w-md mx-auto">
              Pick one constraint. Inspect one pattern. Deploy one system. The studio, the archive, and the code remain here whenever you are ready to compound.
            </p>

            <div className="flex w-full min-w-0 max-w-full flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
              <Link
                href="/start"
                className="group flex h-auto min-h-14 w-full min-w-0 max-w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black px-5 py-3 text-center text-base font-semibold leading-snug shadow-lg shadow-emerald-500/20 transition-[background-color,box-shadow,transform] duration-300 hover:shadow-xl hover:shadow-emerald-500/30 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b] active:scale-[0.98] sm:w-auto sm:px-8 sm:py-4"
              >
                Find Your True Constraint
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/newsletter"
                className="flex h-auto min-h-14 w-full min-w-0 max-w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-center text-base font-medium leading-snug text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b] sm:w-auto sm:px-8 sm:py-4"
              >
                Get the Newsletter
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

// ============================================================================
// MAIN COMPONENT — 16 sections
// ============================================================================

export default function HomePageElite({
  latestPosts = [],
  faqs = [],
  featuredTrack,
  books = [],
  libraryBooks = [],
}: HomePageEliteProps) {
  return (
    <main className="relative min-h-screen text-white overflow-x-hidden">
      <AuroraBackground />

      <div className="relative z-10 overflow-x-hidden">
        {/* 1-3. Hero with featured track */}
        <Hero featuredTrack={featuredTrack} />

        {/* 4. Authority bar */}
        <AuthorityBar />

        {/* Personal authorship and the existing miniature studio */}
        <FounderStory />

        {/* 4b. AI Stack — tool logos with guide links */}
        <TrustedByBlock />

        {/* 4c. Signature route atlas — one earned GSAP scene */}
        <MindPalaceAtlas />

        {/* 4d. Interactive Signal Route Selector */}
        <SignalRouteSelector />

        {/* 5. Products & Tools — moved up, expanded to 6 cards */}
        <ProductsTools />

        {/* 6. AI Architecture hub showcase */}
        <HubShowcase
          id="ai-architecture"
          eyebrow="Production AI systems"
          title="AI Architecture"
          description="Reference designs for agent workflows, MCP infrastructure, orchestration, and human oversight—documented with the constraints and deployment choices intact."
          imageSrc={architectureArtwork}
          imageAlt="Conceptual computing campus in graphite and glass, connected by emerald-lit bridges"
          links={[
            {
              label: 'Agentic architecture decision framework',
              detail: 'Choose the right maturity and operating model.',
              href: '/blog/production-agentic-ai-systems',
            },
            {
              label: 'Build your first MCP server',
              detail: 'Connect models to tools, data, and guarded actions.',
              href: '/blog/mcp-server-architecture-workshop',
            },
            {
              label: 'Seven pillars of production agents',
              detail: 'Review orchestration, memory, safety, and AgentOps.',
              href: '/blog/production-agent-patterns-7-pillars',
            },
          ]}
          ctaLabel="Open the AI Architecture field guide"
          ctaHref="/ai-architecture"
          color="emerald"
          mediaSide="right"
        />

        {/* 7. Music Lab hub showcase */}
        <HubShowcase
          id="music-lab"
          eyebrow="Browser instruments"
          title="Music Lab"
          description="Playable browser instruments (violin, piano, drums, and pads) with guided notes and tabs, next to a working archive of AI songs and production notes."
          imageSrc={musicArtwork}
          imageAlt="Conceptual music studio with a grand piano, analog synthesizer, and amber light wave"
          links={[
            {
              label: 'Suno prompt engineering guide',
              detail: 'Shape genre, tempo, instruments, vocals, and mood.',
              href: '/blog/suno-prompt-engineering-complete-guide',
            },
            {
              label: 'How music changes your state',
              detail: 'Use tempo, mode, and lyrics with more intention.',
              href: '/blog/science-of-state-change-music',
            },
            {
              label: 'Browse releases and tracks',
              detail: 'Listen to the public archive and current experiments.',
              href: '/music',
            },
          ]}
          ctaLabel="Open the Music Lab"
          ctaHref="/music-lab"
          color="amber"
          mediaSide="left"
        />

        {/* 8. Creative Worlds — Arcanea banner */}
        <CreativeWorlds />

        {/* 9. Design Lab — image grid */}
        <DesignLab />

        {/* 10. Frank's Books — cover grid */}
        <BooksShowcase books={books} />

        {/* 10b. Library OS — open-source book deep-dives */}
        <LibraryShowcase libraryBooks={libraryBooks} />

        {/* 11. Latest Articles — expanded to 6 */}
        <LatestArticles posts={latestPosts} />

        {/* 12. Learning Hub — 4-card grid */}
        <LearningHub />

        {/* 13. FRANK-Ω — Digital Twin */}
        <DigitalTwin />

        {/* 14. Email CTA */}
        <EmailCTA />

        {/* 15. FAQ */}
        <FAQSection faqs={faqs} />

        {/* 16. Final CTA */}
        <FinalCTA />
      </div>
    </main>
  )
}
