'use client'

import { useEffect, useState } from 'react'
import type { ReactElement } from 'react'

/** Phones only: keeps the call one tap away between the first screen and the form. */
export function CallBar(): ReactElement {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const from = document.getElementById('letter')
    const to = document.getElementById('call')
    if (!from || !to) return
    let frame = 0
    const check = () => {
      frame = 0
      const line = window.innerHeight * 0.65
      setShow(from.getBoundingClientRect().top < line && to.getBoundingClientRect().top > line)
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(check)
    }
    queue()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
    }
  }, [])

  return (
    <a
      href="#call"
      inert={!show}
      className={`fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 right-[4.5rem] z-40 flex min-h-12 items-center justify-center rounded-full bg-[#e9b65a] px-6 text-[15px] font-semibold text-[#171107] shadow-[0_12px_30px_rgba(0,0,0,0.6)] outline-none transition-[opacity,transform] duration-200 ease-out focus-visible:ring-2 focus-visible:ring-white motion-reduce:transition-none lg:hidden ${
        show ? 'opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
      }`}
    >
      Ask for a 20-minute call
    </a>
  )
}
