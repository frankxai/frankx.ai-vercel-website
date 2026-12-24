'use client'

import { useState } from 'react'
import type { ReactElement } from 'react'

import { QUOTES, decide } from '@/data/orchestrator-lab'

const WAITING: Record<string, string> = {
  'fit-out': 'Needs a decision',
  repeat: 'Finished, wants a review',
  rush: 'Done an hour ago, nobody has looked',
  new: 'Written, waiting for your OK',
  open: 'Stuck, asks what to do',
}
const NUMBERS = ['Nothing needs', 'One thing needs', 'Two things need', 'Three things need', 'Four things need', 'Five things need']
const FOCUS = 'outline-none focus-visible:ring-2 focus-visible:ring-[#0b0d10] focus-visible:ring-offset-2'

/** The first screen's example. The rule is real: moving the limit changes what comes back to the founder. */
export function QuoteDesk(): ReactElement {
  const [after, setAfter] = useState(false)
  const [limit, setLimit] = useState(10)
  const [answers, setAnswers] = useState<Record<string, 'Approved' | 'Declined'>>({})

  const rows = QUOTES.map((q) => {
    if (!after) return { ...q, open: true, state: WAITING[q.id], ask: false }
    const verdict = decide(q, limit)
    if (verdict === 'ask-customer') return { ...q, open: false, state: 'Asked the customer for the date', ask: false }
    if (verdict === 'ready') return { ...q, open: false, state: q.discount ? `${q.discount}% discount, within your limit. Ready to send` : 'Ready to send', ask: false }
    const answer = answers[q.id]
    return { ...q, open: !answer, state: answer ? `${answer} by you` : `${q.discount}% discount, above your limit`, ask: !answer }
  })
  const open = rows.filter((r) => r.open).length

  const tab = (label: string, on: boolean, set: boolean) => (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => setAfter(set)}
      className={`min-h-11 rounded-[7px] px-4 text-base font-semibold transition-colors duration-150 ${FOCUS} ${on ? 'bg-[#0b0d10] text-white' : 'text-[#3d444b] hover:text-[#0b0d10]'}`}
    >
      {label}
    </button>
  )

  return (
    <div className="rounded-[18px] bg-white p-5 text-[#0b0d10] sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-[10px] bg-[#eef1f4] p-1">
          {tab('Today', !after, false)}
          {tab('After the Lab', after, true)}
        </div>
        <p className="text-base text-[#4d545c]">Example: sending quotes</p>
      </div>

      <p aria-live="polite" className="mt-6 text-[1.75rem] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[2.1rem]">{NUMBERS[open]} you.</p>

      <div className="mt-4 min-h-[5.25rem]">
        {after ? (
          <label className="block text-[17px]">
            <span className="flex justify-between gap-4">
              <span>Discount your agents may give</span>
              <output className="font-semibold tabular-nums">{limit}%</output>
            </span>
            <input
              type="range"
              min={0}
              max={25}
              step={1}
              value={limit}
              onChange={(e) => { setLimit(Number(e.target.value)); setAnswers({}) }}
              className={`mt-1 h-11 w-full cursor-pointer [color-scheme:light] accent-[#ff4a1c] ${FOCUS}`}
            />
          </label>
        ) : (
          <p className="text-pretty text-[17px] leading-snug text-[#3d444b]">Your agents did the work. Every quote still ends up with you.</p>
        )}
      </div>

      <ul>
        {rows.map((r) => (
          <li key={r.id} className="flex min-h-[4.75rem] items-center gap-4 border-t border-[#d5dbe1] py-3">
            <span aria-hidden className={`h-3 w-3 shrink-0 rounded-full transition-colors duration-200 ${r.open ? 'bg-[#ff4a1c]' : 'bg-[#0b0d10]'}`} />
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-semibold leading-snug">{r.name}</span>
              <span className="block text-base leading-snug text-[#3d444b]">{r.state}</span>
            </span>
            {r.ask && (
              <span className="flex shrink-0 flex-col gap-1 sm:flex-row sm:gap-2">
                {(['Approved', 'Declined'] as const).map((a) => (
                  <button
                    key={a}
                    type="button"
                    aria-label={`${a === 'Approved' ? 'Approve' : 'Decline'} the quote: ${r.name}`}
                    onClick={() => setAnswers((x) => ({ ...x, [r.id]: a }))}
                    className={`min-h-11 rounded-[8px] px-3 text-base font-semibold ${FOCUS} ${a === 'Approved' ? 'bg-[#ff4a1c] hover:bg-[#ff6b44]' : 'bg-[#eef1f4] hover:bg-[#dfe4e9]'}`}
                  >
                    {a === 'Approved' ? 'Approve' : 'Decline'}
                  </button>
                ))}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
