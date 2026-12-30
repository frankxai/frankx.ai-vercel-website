'use client'

import { useState, type CSSProperties } from 'react'

import { MAX_INPUT, readNumber } from '../../lib/resource-studio/payback.ts'

/**
 * The one number field for every calculator. A browser number field reads "15.000" as 15, which is how most of
 * Europe writes fifteen thousand. What is typed stays as typed and is tidied when you leave the field.
 */
export function NumberField({ label, name, value, onValue, whole = false, max = MAX_INPUT, room, id }: { label?: string; name?: string; value: number | null; onValue: (v: number | null) => void; whole?: boolean; max?: number; /** Characters added to the text's own length. Leave out to let the layout set the width. */ room?: number; id?: string }) {
  const [typing, setTyping] = useState<string | null>(null)
  const shown = typing ?? (value === null ? '' : value.toLocaleString('en-GB', { useGrouping: whole }))
  const width = `${Math.max(shown.length, 1) + (room ?? 0)}ch`
  return (
    <input
      type="text"
      inputMode={whole ? 'numeric' : 'decimal'}
      autoComplete="off"
      id={id}
      name={name}
      aria-label={label}
      style={room === undefined ? undefined : ({ '--w': width, width: `var(--field-w, ${width})` } as CSSProperties)}
      value={shown}
      onFocus={(e) => e.currentTarget.select()}
      onBlur={() => setTyping(null)}
      onChange={(e) => {
        const text = e.target.value.replace(/[^\d.,]/g, '').slice(0, 13)
        setTyping(text)
        const n = readNumber(text, whole)
        onValue(n === null ? null : Math.min(n, max))
      }}
    />
  )
}
