'use client'

import { useState, type CSSProperties, type ReactNode } from 'react'

import { MAX_INPUT } from '../../lib/resource-studio/payback.ts'
import { CASES, LETTERS, readCareer, readNumber, readLetter, readyLetter, STARTS, type CareerLetter, type DecisionLetter, type LetterNumber, type Start } from '../../lib/resource-studio/letter.ts'
import { Icon } from './parts.tsx'

export type LetterDraft = Record<LetterNumber, number | null> & { work: string }
export const asLetter = (d: LetterDraft): DecisionLetter | null => (readyLetter(d) ? (d as DecisionLetter) : null)

const LABEL: Record<LetterNumber, string> = {
  tasks: 'How many a month',
  minutes: 'Minutes for each one today',
  hourly: 'Cost of one hour, in euros',
  price: 'Price of the build, in euros',
  usable: `Usable results you expect in ${CASES}`,
  check: 'Minutes to check one result',
}

/** A number inside a sentence. What is typed stays as typed; it is tidied when you leave the field. */
function Num({ label, value, unit = '', max = MAX_INPUT, whole = false, onChange }: { label: string; value: number | null; unit?: string; max?: number; whole?: boolean; onChange: (v: number | null) => void }) {
  const [typing, setTyping] = useState<string | null>(null)
  const shown = typing ?? (value === null ? '' : value.toLocaleString('en-GB', { useGrouping: whole }))
  return (
    <span className="rs-inline" data-empty={value === null || undefined}>
      {unit && <span aria-hidden="true">{unit}</span>}
      <input
        type="text"
        inputMode={whole ? 'numeric' : 'decimal'}
        autoComplete="off"
        aria-label={label}
        style={{ '--w': `${Math.max(shown.length, 1) + 0.5}ch` } as CSSProperties}
        value={shown}
        onFocus={(e) => e.currentTarget.select()}
        onBlur={() => setTyping(null)}
        onChange={(e) => {
          const text = e.target.value.replace(/[^\d.,]/g, '').slice(0, 11)
          setTyping(text)
          const n = readNumber(text, whole)
          onChange(n === null ? null : Math.min(n, max))
        }}
      />
    </span>
  )
}

function Words({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <span className="rs-inline rs-words">
      <input type="text" maxLength={36} autoComplete="off" aria-label={label} style={{ '--w': `${Math.max(value.length, 4) * 0.84 + 0.6}ch` } as CSSProperties} value={value} onChange={(e) => onChange(e.target.value)} />
    </span>
  )
}

function Line({ children, note, answer }: { children: ReactNode; note: ReactNode; answer?: boolean }) {
  return (
    <li>
      <p>{children}</p>
      <div className="rs-pen" role={answer ? 'status' : undefined}>
        <span className="rs-sr">My note: </span>
        {note}
      </div>
    </li>
  )
}

export function DecisionSheet({ draft, onChange, onPreset }: { draft: LetterDraft; onChange: (d: LetterDraft) => void; onPreset: (id: string, d: LetterDraft) => void }) {
  const letter = asLetter(draft)
  const r = letter && readLetter(letter)
  const num = (k: LetterNumber, unit?: string) => (
    <Num label={LABEL[k]} unit={unit} value={draft[k]} whole={k !== 'minutes' && k !== 'check'} max={k === 'usable' ? CASES : undefined} onChange={(v) => onChange({ ...draft, [k]: v })} />
  )
  const wait = 'Fill in the empty number and I can answer.'
  return (
    <section className="rs-letter" aria-labelledby="letter-title">
      <div className="rs-letter-head">
        <h2 id="letter-title">An example letter. Change anything underlined.</h2>
        <div className="rs-presets rs-needs-js" role="group" aria-label="Start from another example">
          {LETTERS.map((l) => (
            <button key={l.id} type="button" aria-pressed={l.letter.work === draft.work} onClick={() => onPreset(l.id, l.letter)}>
              {l.label}
            </button>
          ))}
        </div>
      </div>
      <ol>
        <Line note={r ? r.notes[0] : wait}>
          We handle {num('tasks')} <Words label="What you handle" value={draft.work} onChange={(work) => onChange({ ...draft, work })} /> a month, {num('minutes')} minutes each, at {num('hourly', '€')} an hour.
        </Line>
        <Line note={r ? r.notes[1] : wait}>A developer wants {num('price', '€')} to build an AI assistant for it.</Line>
        <Line note={r ? r.notes[2] : wait}>
          We think <span className="rs-ring">{num('usable')}</span> results in {CASES} will be usable. Checking one takes {num('check')} minutes.
        </Line>
        <Line
          answer
          note={
            r ? (
              <>
                <strong>{r.answer}</strong> {r.next}
              </>
            ) : (
              wait
            )
          }
        >
          Do we say yes?
        </Line>
      </ol>
    </section>
  )
}

export function CareerSheet({ letter, onChange }: { letter: CareerLetter; onChange: (l: CareerLetter) => void }) {
  const [hours, setHours] = useState<number | null>(letter.hours)
  const r = readCareer(letter)
  return (
    <section className="rs-letter" aria-labelledby="letter-title">
      <div className="rs-letter-head">
        <h2 id="letter-title">An example letter. Change anything underlined.</h2>
      </div>
      <ol>
        <Line note={r.notes[0]}>
          <span className="rs-inline rs-pick">
            <select aria-label="Where you are now" value={letter.start} onChange={(e) => onChange({ ...letter, start: e.target.value as Start })}>
              {STARTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.say}
                </option>
              ))}
            </select>
            <Icon name="down" />
          </span>
        </Line>
        <Line note={r.notes[1]}>
          At work I know <Words label="What you know well" value={letter.know} onChange={(know) => onChange({ ...letter, know })} /> inside out.
        </Line>
        <Line note={hours ? r.notes[2] : 'Fill in your hours and I can answer.'}>
          I can spend{' '}
          <span className="rs-ring">
            <Num
              label="Hours a week"
              value={hours}
              max={60}
              onChange={(v) => {
                setHours(v)
                if (v) onChange({ ...letter, hours: v })
              }}
            />
          </span>{' '}
          hours a week on this.
        </Line>
        <Line answer note={<strong>{r.answer}</strong>}>
          Which gap do I close first?
        </Line>
      </ol>
    </section>
  )
}
