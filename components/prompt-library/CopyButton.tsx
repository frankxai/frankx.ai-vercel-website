'use client'

import { useEffect, useRef, useState } from 'react'

type Props = {
  text: string
  label?: string
}

/**
 * Small client island for clipboard copy.
 *
 * Renders inside the otherwise server-rendered pattern detail page.
 * No icons, no animations — visual feedback is a brief "Copied" label swap.
 */
export function CopyButton({ text, label = 'Copy' }: Props) {
  const [state, setState] = useState<'idle' | 'copied' | 'error'>('idle')

  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(resetTimer.current), [])

  async function onClick() {
    clearTimeout(resetTimer.current)
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
    } catch {
      setState('error')
    }
    resetTimer.current = setTimeout(() => setState('idle'), 1500)
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
    >
      <span aria-live="polite">{state === 'copied' ? 'Copied' : state === 'error' ? 'Copy failed' : label}</span>
    </button>
  )
}
