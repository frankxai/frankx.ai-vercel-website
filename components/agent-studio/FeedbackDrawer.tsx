'use client'

import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { cancelPendingFeedback, submitFeedbackRequest, type FeedbackOutcome } from '@/lib/agent-studio/feedback'

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]'

const NOTE_MAX = 500
const MAX_REASONS = 3

const REASONS = {
  missed: [
    ['wrong-tool', 'Wrong tool'],
    ['wrong-arguments', 'Wrong arguments'],
    ['stopped-too-early', 'Stopped too early'],
    ['made-something-up', 'Made something up'],
    ['too-slow', 'Too slow'],
    ['other', 'Other'],
  ],
  worked: [
    ['right-tool', 'Right tool'],
    ['clear-result', 'Clear result'],
    ['other', 'Other'],
  ],
} as const

type Rating = keyof typeof REASONS

/**
 * A correction on a finished run. Nothing leaves the browser until "Send correction" is pressed,
 * and the drawer shows the exact payload first. The server checks it and keeps nothing yet.
 */
export function FeedbackDrawer({ runId, open, onClose }: { runId: string; open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const requestSeqRef = useRef(0)
  const abortRef = useRef<AbortController | null>(null)
  const titleId = useId()
  const noteId = useId()
  const [rating, setRating] = useState<Rating>('missed')
  const [reasons, setReasons] = useState<string[]>([])
  const [note, setNote] = useState('')
  const [outcome, setOutcome] = useState<FeedbackOutcome>({ kind: 'idle' })

  const invalidatePending = useCallback(() => {
    cancelPendingFeedback({ seqRef: requestSeqRef, abortRef })
  }, [])

  useEffect(() => {
    const node = dialog.current
    if (!open) {
      invalidatePending()
      setOutcome((current) => (current.kind === 'sending' ? { kind: 'idle' } : current))
      if (node?.open) node.close()
      return
    }
    if (node && !node.open) node.showModal()
  }, [open, invalidatePending])

  useEffect(() => {
    invalidatePending()
    setOutcome({ kind: 'idle' })
  }, [runId, invalidatePending])

  useEffect(() => () => { invalidatePending() }, [invalidatePending])

  const payload = { runId, rating, scope: 'run' as const, reasons, note }

  function handleClose() {
    invalidatePending()
    setOutcome((current) => (current.kind === 'sending' ? { kind: 'idle' } : current))
    onClose()
  }

  function chooseRating(next: Rating) {
    invalidatePending()
    setRating(next)
    setReasons([])
    setOutcome({ kind: 'idle' })
  }

  function toggleReason(id: string) {
    invalidatePending()
    setOutcome({ kind: 'idle' })
    setReasons((current) =>
      current.includes(id) ? current.filter((reason) => reason !== id) : current.length < MAX_REASONS ? [...current, id] : current,
    )
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    await submitFeedbackRequest({ seqRef: requestSeqRef, abortRef }, payload, setOutcome, fetch)
  }

  const chip = (selected: boolean) =>
    `min-h-[44px] rounded-full border px-4 text-sm transition-colors ${focusRing} ${
      selected ? 'border-white bg-white font-semibold text-slate-950' : 'border-white/20 text-slate-200 hover:border-white/40'
    }`

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={handleClose}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-md border-l border-white/10 bg-[#0d0d0f] p-0 text-white backdrop:bg-black/70"
    >
      <form onSubmit={submit} className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 p-5">
          <div>
            <h2 id={titleId} className="text-xl font-semibold">Correct this run</h2>
            <p className="mt-1 font-mono text-sm text-slate-400">{runId}</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close the correction drawer"
            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 hover:bg-white/[0.08] ${focusRing}`}
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          <fieldset>
            <legend className="text-base font-medium">How did it go?</legend>
            <div className="mt-3 flex gap-2">
              <button type="button" aria-pressed={rating === 'worked'} onClick={() => chooseRating('worked')} className={chip(rating === 'worked')}>
                This worked
              </button>
              <button type="button" aria-pressed={rating === 'missed'} onClick={() => chooseRating('missed')} className={chip(rating === 'missed')}>
                This missed
              </button>
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-base font-medium">Why? Pick up to {MAX_REASONS}.</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {REASONS[rating].map(([id, label]) => (
                <button key={id} type="button" aria-pressed={reasons.includes(id)} onClick={() => toggleReason(id)} className={chip(reasons.includes(id))}>
                  {label}
                </button>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor={noteId} className="text-base font-medium">What should it have done? (optional)</label>
            <textarea
              id={noteId}
              value={note}
              maxLength={NOTE_MAX}
              rows={4}
              onChange={(event) => { invalidatePending(); setNote(event.target.value); setOutcome({ kind: 'idle' }) }}
              aria-describedby={`${noteId}-help`}
              className={`mt-2 w-full rounded-xl border border-white/20 bg-black/40 p-3 text-base text-white placeholder:text-slate-500 ${focusRing}`}
            />
            <p id={`${noteId}-help`} className="mt-1 flex justify-between gap-4 text-sm text-slate-400">
              <span>Do not paste keys or passwords. A note that looks like one is refused.</span>
              <span className="shrink-0 tabular-nums">{note.length}/{NOTE_MAX}</span>
            </p>
          </div>

          <details className="rounded-xl border border-white/10 p-4">
            <summary className={`cursor-pointer text-base font-medium ${focusRing} rounded-sm`}>What gets sent</summary>
            <pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-words font-mono text-sm text-slate-200">{JSON.stringify(payload, null, 2)}</pre>
          </details>

          <div role="status" aria-live="polite" className="text-base">
            {outcome.kind === 'sending' && <p className="text-slate-300">Sending</p>}
            {outcome.kind === 'checked' && (
              <p className="rounded-xl border border-white/15 p-4 text-white">
                <span className="font-semibold">Checked, not saved.</span> {outcome.reason}
              </p>
            )}
            {outcome.kind === 'refused' && (
              <ul className="space-y-1 rounded-xl border border-amber-300/60 p-4 text-amber-100">
                {outcome.messages.map((message) => <li key={message}>{message}</li>)}
              </ul>
            )}
            {outcome.kind === 'failed' && (
              <p className="rounded-xl border border-amber-300/60 p-4 text-amber-100">Could not reach the studio. Your correction is still here.</p>
            )}
          </div>
        </div>

        <div className="border-t border-white/10 p-5">
          <button
            type="submit"
            disabled={outcome.kind === 'sending'}
            className={`min-h-[48px] w-full rounded-full bg-white px-6 text-base font-semibold text-slate-950 transition-colors hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
          >
            Send correction
          </button>
        </div>
      </form>
    </dialog>
  )
}
