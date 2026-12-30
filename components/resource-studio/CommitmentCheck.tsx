'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import {
  checkFollowUp,
  checkRecord,
  LEVEL_LABEL,
  INSTRUCTIONS,
  SAMPLE_DRAFTS,
  SAMPLE_NOTES,
  splitNotes,
  summarise,
  type Finding,
  type Level,
  type SampleId,
} from '../../lib/resource-studio/commitment-check.ts'
import { Header, Icon, Invitation, TakeAway, useHost } from './parts.tsx'
import { Threads, type Thread } from './Threads.tsx'

const LEVEL: Record<Level, { icon: 'check' | 'open' | 'cross'; tone: Thread['tone'] }> = {
  supported: { icon: 'check', tone: 'good' },
  unknown: { icon: 'open', tone: 'quiet' },
  unsupported: { icon: 'cross', tone: 'warn' },
}
const KIND: Record<Finding['kind'], string> = { commitment: 'Commitment', open: 'Open question', message: 'In the message' }

/** The reader's notes, one sentence a line, with the words each finding relies on marked. */
function MarkedNotes({ notes, findings }: { notes: string; findings: readonly Finding[] }) {
  const linked = findings.filter((f): f is Finding & { source: NonNullable<Finding['source']> } => f.source !== null)
  const blocks = splitNotes(notes)

  return (
    <div className="rs-notes" data-thread-column="">
      {blocks.map((b) => {
        const cuts = new Set([b.start, b.end])
        for (const f of linked)
          for (const at of [f.source.start, f.source.end]) if (at > b.start && at < b.end) cuts.add(at)
        const points = [...cuts].sort((x, y) => x - y)
        return (
          <p key={b.start}>
            {points.slice(0, -1).map((start, i) => {
              const end = points[i + 1]
              const text = notes.slice(start, end)
              const here = linked.filter((f) => f.source.start < end && f.source.end > start)
              if (!here.length) return <span key={start}>{text}</span>
              const tone = here.some((f) => f.level === 'unsupported') ? 'warn' : here.some((f) => f.level === 'supported') ? 'good' : 'quiet'
              const ending = here.filter((f) => f.source.end === end)
              return (
                <span key={start}>
                  <mark data-tone={tone} data-thread-from={here.map((f) => `n${f.marker}`).join(' ')}>
                    {text}
                  </mark>
                  {ending.length > 0 && <sup>{ending.map((f) => f.marker).join(' ')}</sup>}
                </span>
              )
            })}
          </p>
        )
      })}
    </div>
  )
}

export function CommitmentCheck() {
  const { track } = useHost()
  const [notes, setNotes] = useState(SAMPLE_NOTES)
  const [draft, setDraft] = useState<string>(SAMPLE_DRAFTS.invented.text)
  const [mode, setMode] = useState<SampleId | 'own'>('invented')
  const [editing, setEditing] = useState(false)
  /** The reader's own text, kept while they look at an example. */
  const own = useRef({ notes: '', draft: '' })
  const [active, setActive] = useState<string | null>(null)
  const [run, setRun] = useState(0)
  const [copied, setCopied] = useState('')

  const result = useMemo(() => checkFollowUp(notes, draft), [notes, draft])
  const threads = useMemo<Thread[]>(
    () =>
      result.findings.map((f) => ({ from: `n${f.marker}`, to: `d${f.marker}`, tone: LEVEL[f.level].tone, loose: f.source === null })),
    [result],
  )

  useEffect(() => track('resource_viewed', { resource: 'commitment-check' }), [track])

  const load = (id: SampleId) => {
    if (mode === 'own') own.current = { notes, draft }
    setNotes(SAMPLE_NOTES)
    setDraft(SAMPLE_DRAFTS[id].text)
    setMode(id)
    setEditing(false)
    setRun((n) => n + 1)
    track('resource_used', { resource: 'commitment-check', with: 'sample' })
  }
  const useOwn = () => {
    if (mode !== 'own') {
      setNotes(own.current.notes)
      setDraft(own.current.draft)
    }
    setMode('own')
    setEditing(true)
  }
  const check = () => {
    setEditing(false)
    setRun((n) => n + 1)
    track('resource_used', { resource: 'commitment-check', with: 'own' })
  }
  const copyInstructions = async () => {
    try {
      await navigator.clipboard.writeText(INSTRUCTIONS)
      setCopied('Copied. Paste it into your AI, then your notes underneath.')
      track('instructions_copied', { resource: 'commitment-check' })
    } catch {
      setCopied('Your browser blocked copying. Select the text below instead.')
    }
  }

  const clear = result.readable && result.unsupported === 0
  return (
    <>
      <Header title="Check an AI message against your meeting notes">
        Each promise, date and amount is compared with your own notes. If one adds something, leaves something out or names somebody else, it is marked for you to check.
      </Header>

      <section aria-label="Check a draft">
        <div className="rs-bar rs-needs-js">
          <div className="rs-segments" role="group" aria-label="Example drafts">
            {(Object.keys(SAMPLE_DRAFTS) as SampleId[]).map((id) => (
              <button key={id} type="button" aria-pressed={mode === id} onClick={() => load(id)}>
                {SAMPLE_DRAFTS[id].label}
              </button>
            ))}
          </div>
          {!editing && (
            <button type="button" className="rs-button" onClick={useOwn}>
              {mode === 'own' ? 'Edit my text' : 'Check my own draft'}
            </button>
          )}
        </div>
        <noscript>
          <p className="rs-note">This is a worked example. Turn on JavaScript to check your own text.</p>
        </noscript>

        {editing ? (
          <form
            className="rs-editor"
            onSubmit={(e) => {
              e.preventDefault()
              check()
            }}
          >
            <label>
              <span>Your meeting notes</span>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={11} name="notes" autoComplete="off" spellCheck={false} placeholder="Maya agreed to share the demo on Friday…" />
            </label>
            <label>
              <span>The AI’s answer, headings included</span>
              <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={11} name="draft" autoComplete="off" spellCheck={false} placeholder={'COMMITMENTS\n- Owner: Maya | Action: …'} />
            </label>
            <div className="rs-actions">
              <button type="submit" className="rs-button">
                Check it
              </button>
              <p className="rs-note">Stays in this browser tab. Nothing you paste is sent or saved.</p>
            </div>
          </form>
        ) : (
          <>
            <p className="rs-verdict" data-tone={result.readable ? (clear ? 'good' : 'warn') : 'quiet'} role="status">
              <Icon name={result.readable ? (clear ? 'check' : 'cross') : 'open'} />
              {summarise(result)}
            </p>
            {result.readable && (
              <div className="rs-link-pair">
                <div>
                  <h2 className="rs-label">Your notes</h2>
                  <MarkedNotes notes={notes} findings={result.findings} />
                </div>
                <div>
                  <h2 className="rs-label">What the draft says</h2>
                  <ol className="rs-findings" onPointerLeave={() => setActive(null)}>
                    {result.findings.map((f) => (
                      <li key={f.marker} data-tone={LEVEL[f.level].tone} data-thread-to={`d${f.marker}`} onPointerEnter={() => setActive(`d${f.marker}`)}>
                        <span className="rs-marker" aria-hidden="true">
                          {f.marker}
                        </span>
                        <div>
                          <p>{f.text}</p>
                          <p className="rs-level">
                            <Icon name={LEVEL[f.level].icon} />
                            <strong>{LEVEL_LABEL[f.level]}</strong>
                            <span>{f.problems.length ? f.problems.join(' ') : KIND[f.kind]}</span>
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
                <Threads threads={threads} active={active} runKey={run} />
              </div>
            )}
            {result.readable && result.notices.map((n) => <p key={n} className="rs-note">{n}</p>)}
            {result.readable && result.findings.length > 0 && (
              <TakeAway
                text={() => checkRecord(result)}
                filename="commitment-check.md"
                label="the result"
                onExport={() => track('resource_kept', { resource: 'commitment-check', outcome: clear ? 'clear' : 'needs-work' })}
              />
            )}
          </>
        )}
      </section>

      <section className="rs-split" aria-labelledby="own-title">
        <div>
          <h2 id="own-title">Use it on a real meeting</h2>
          <p>The checker reads one layout. These instructions make your AI produce it, whichever assistant you use.</p>
        </div>
        <ol className="rs-steps">
          <li>
            <p>Give your AI the instructions, with your notes pasted underneath.</p>
            <div className="rs-actions rs-needs-js">
              <button type="button" className="rs-button rs-button-outline" onClick={copyInstructions}>
                Copy the instructions
              </button>
              <span role="status" className="rs-status">
                {copied}
              </span>
            </div>
            <details>
              <summary>Read them first</summary>
              <pre tabIndex={0}>{INSTRUCTIONS}</pre>
            </details>
          </li>
          <li>
            <p>Paste the notes and the answer here, then look at every line marked “Check this”.</p>
          </li>
          <li>
            <p>Read the message once more yourself, then send it.</p>
          </li>
        </ol>
      </section>

      <section className="rs-split" aria-labelledby="limits-title">
        <h2 id="limits-title">What it cannot tell you</h2>
        <ul className="rs-plain">
          <li>Whether your notes are right. It only compares the draft with them.</li>
          <li>Whether a sentence with no promise, date, number or name from your notes is fair. Those are not listed.</li>
          <li>Whether two wordings mean the same. It compares words and does not understand them, so an honest rewording is often marked “Check this”.</li>
        </ul>
      </section>

      <Invitation title="Fix the workflow behind the drafts" from="commitment-check">
        When the same kind of line keeps failing, the prompt is rarely the problem. Describe the workflow and I will tell you in writing where it starts guessing and which test catches it.
      </Invitation>
    </>
  )
}
