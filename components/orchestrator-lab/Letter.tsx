'use client'

import { useState } from 'react'
import type { ReactElement } from 'react'

import { HOW_IT_SLIPPED, LETTER, NOTES } from '@/data/orchestrator-lab'
import { trackEvent } from '@/lib/analytics'

/** The reader takes the last seat: find the line the agents made up. */
export function Letter(): ReactElement {
  const [picked, setPicked] = useState<{ key: string; from: string[]; guess: boolean } | null>(null)
  const [tries, setTries] = useState(0)
  const [solved, setSolved] = useState<'found' | 'shown' | null>(null)

  const pick = (key: string, from: string[], guess: boolean) => {
    setPicked({ key, from, guess })
    if (solved) return
    setTries((n) => n + 1)
    if (guess) {
      setSolved('found')
      trackEvent('orchestrator_lab_guess_found', { tries: tries + 1 })
    }
  }

  const show = () => {
    const h = LETTER.findIndex((s) => s.lines.some((l) => l.guess))
    const n = LETTER[h].lines.findIndex((l) => l.guess)
    setPicked({ key: `${h}-${n}`, from: LETTER[h].lines[n].from, guess: true })
    setSolved('shown')
    trackEvent('orchestrator_lab_guess_shown', { tries })
  }

  return (
    <div>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:gap-16">
        <div className="rounded-[6px] bg-[#ece6d8] px-6 py-9 text-[#1d1a14] shadow-[0_50px_100px_-30px_rgba(0,0,0,0.9)] sm:px-11 sm:py-12">
          <p className="font-semibold">Harbour Bakery update, Monday 25 January 2027</p>
          <p className="mt-5">Dear Marta and Jan,</p>
          {LETTER.map((s, h) => (
            <div key={s.heading} className="mt-5">
              <h3 className="font-semibold">{s.heading}</h3>
              <p className="mt-1 leading-[1.75]">
                {s.lines.map((l, n) => {
                  const key = `${h}-${n}`
                  const on = picked?.key === key
                  const marked = solved !== null && l.guess
                  return (
                    <span key={key}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => pick(key, l.from, Boolean(l.guess))}
                        className={`cursor-pointer rounded-[2px] box-decoration-clone text-left outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#7a4d06] [display:inline] ${
                          marked ? 'bg-[#efb64b] shadow-[0_0_0_3px_#efb64b]' : on ? 'bg-[#d3cbb8] shadow-[0_0_0_3px_#d3cbb8]' : 'hover:bg-[#ddd5c3] hover:shadow-[0_0_0_3px_#ddd5c3]'
                        }`}
                      >
                        {l.text}
                      </button>
                      {on && (
                        <span className={`my-2 block border-l-2 border-[#9a6a12] pl-3 text-[15px] leading-relaxed text-[#5b4a2a] ${l.guess ? '' : 'lg:hidden'}`}>
                          {l.guess ? 'This is the guess. All the notes say is: ' : 'From the notes: '}
                          {NOTES.flatMap((g) => g.lines).filter((note) => l.from.includes(note.id)).map((note) => note.text).join(' ')}
                          {l.guess && (
                            <a href="#how" className="mt-1 flex min-h-11 w-fit items-center font-semibold text-[#6b4407] underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-[#7a4d06]">
                              See how it got through
                            </a>
                          )}
                        </span>
                      )}{' '}
                    </span>
                  )
                })}
              </p>
            </div>
          ))}
          <p className="mt-5">Best wishes</p>
        </div>

        <div>
          <h3 className="text-sm font-medium text-white/60">What the agents were given</h3>
          {NOTES.map((group) => (
            <div key={group.title} className="mt-6">
              <h4 className="text-[15px] font-medium text-white">{group.title}</h4>
              <ul className="mt-2 space-y-1">
                {group.lines.map((l) => {
                  const lit = picked?.from.includes(l.id)
                  return (
                    <li key={l.id} className={`-mx-3 rounded-lg px-3 py-1.5 text-[15px] leading-relaxed transition-colors duration-200 ${lit ? 'bg-[#f0c274]/15 text-white' : 'text-white/70'}`}>
                      {l.text}
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div id="how" aria-live="polite" className="mt-10 min-h-[4rem] scroll-mt-28">
        {!solved && (
          <p className="max-w-2xl text-lg leading-relaxed text-white/85">
            {picked ? 'That one holds up. Its source is lit in the notes. ' : 'Choose a line to see where it came from. '}
            <button type="button" onClick={show} className="min-h-11 text-[#f0c274] underline decoration-[#f0c274]/40 underline-offset-4 outline-none hover:decoration-[#f0c274] focus-visible:ring-2 focus-visible:ring-[#f0c274]">
              Show me the guess
            </button>
          </p>
        )}
        {solved && (
          <div className="grid gap-10 border-t border-white/10 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16">
            <div>
              <h3 className="font-display text-3xl font-semibold tracking-tight text-white">{solved === 'found' ? 'You caught it.' : 'It is the bakers.'}</h3>
              <p className="mt-4 text-[17px] leading-relaxed text-white/75">
                Three bakers had signed. Then Sofia pulled out. Nobody said Sofia was one of the three, so the true number is two or three. The letter should have asked.
              </p>
              <p className="mt-4 text-[17px] leading-relaxed text-white/75">
                The agents did catch the impossible opening date, the wrong total, the private dispute, the advert a supplier slipped in and the Thursday that was called a Wednesday.
              </p>
            </div>
            <div>
              <h4 className="text-[17px] font-medium text-white">How it got past six agents</h4>
              <ol className="mt-4">
                {HOW_IT_SLIPPED.map((s) => (
                  <li key={s.quote} className="grid grid-cols-[4rem_1fr] gap-x-4 border-t border-white/10 py-4">
                    <span className="text-[15px] font-medium text-[#f0c274]">{s.who}</span>
                    <span className="text-[17px] leading-relaxed text-white/80">
                      {s.did}
                      <span className="mt-1 block text-[15px] text-white/60">“{s.quote}”</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
