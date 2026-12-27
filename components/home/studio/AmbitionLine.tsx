'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Pause, Play } from 'lucide-react'
import { focusRing } from './style'

// The first line is the one shown without motion.
const heroAmbitions = [
  ['Build', 'your AI OS'],
  ['Design', 'your AI Center of Excellence'],
  ['Architect', 'intelligence that compounds'],
  ['Build', 'your Agentic Creator OS'],
  ['Build', 'your AI workforce'],
  ['Become', 'an AI Architect'],
  ['Get', 'your business agent ready'],
] as const

const subscribeToNothing = () => () => {}

export function AmbitionLine() {
  // The server cannot know the preference, so the first render in the browser has to match the server's.
  const hydrated = useSyncExternalStore(subscribeToNothing, () => true, () => false)
  const reduced = useReducedMotion() && hydrated
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (reduced || paused) return
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % heroAmbitions.length), 4200)
    return () => window.clearInterval(timer)
  }, [reduced, paused])

  return (
    <div className="flex items-start gap-3">
      <p className="min-h-[2.5em] min-w-0 font-serif text-[1.6rem] italic leading-tight text-[#6ee7b7] sm:min-h-[1.3em] sm:text-4xl">
        {/* Screen readers get one steady line instead of a changing one. */}
        <span className="sr-only">Build your AI OS</span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={index}
            aria-hidden="true"
            className="block"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
          >
            {heroAmbitions[index][0]} {heroAmbitions[index][1]}
          </motion.span>
        </AnimatePresence>
      </p>
      {reduced ? null : (
        <button
          type="button"
          onClick={() => setPaused((current) => !current)}
          aria-label={paused ? 'Play changing headline' : 'Pause changing headline'}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 text-[#f5f6f7]/80 transition-colors hover:bg-white/10 hover:text-[#f5f6f7] ${focusRing}`}
        >
          {paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
        </button>
      )}
    </div>
  )
}
