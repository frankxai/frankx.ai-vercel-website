'use client'

import { useMemo, useState } from 'react'

import { CopyButton } from '@/components/prompt-library/CopyButton'
import {
  MAX_INTENTION_CHARS,
  TARGETS,
  TARGET_LABELS,
  TARGET_LAYOUTS,
  compilePrompt,
  type SlotKey,
  type Target,
} from '@/lib/prompt-engine'

const EXAMPLE =
  'Write a cold email for busy founders so that they book a 15 minute call. We run a two-person studio that builds checkout pages. Keep it under 120 words and avoid jargon.'

const FIELD_HINTS: Record<Exclude<SlotKey, 'goal'>, string> = {
  context: 'The situation, the source material, what has been tried.',
  audience: 'Who reads or uses the result.',
  format: 'Length, structure, file type.',
  constraints: 'One rule per line.',
  done_when: 'How you will tell a good answer from a bad one.',
}

const inputClass =
  'mt-2 block w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-base text-white placeholder:text-slate-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300 sm:text-sm'

export function PromptOptimizerClient() {
  const [intention, setIntention] = useState('')
  const [target, setTarget] = useState<Target>('claude')
  const [fields, setFields] = useState<Record<Exclude<SlotKey, 'goal'>, string>>({
    context: '',
    audience: '',
    format: '',
    constraints: '',
    done_when: '',
  })

  const result = useMemo(() => {
    if (!intention.trim()) return null
    try {
      return compilePrompt({
        intention: intention.slice(0, MAX_INTENTION_CHARS),
        target,
        context: fields.context,
        audience: fields.audience,
        format: fields.format,
        constraints: fields.constraints.split('\n'),
        doneWhen: fields.done_when,
      })
    } catch {
      return null
    }
  }, [intention, target, fields])

  const missing = result?.slots.filter((slot) => slot.status === 'missing') ?? []

  return (
    <div className="grid gap-8 lg:grid-cols-[0.95fr_1.15fr] lg:items-start">
      <div className="space-y-6 rounded-2xl border border-white/10 bg-[#0d1017] p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label htmlFor="intention" className="block font-mono text-xs text-emerald-300">
              1. What do you want done?
            </label>
            <button
              type="button"
              onClick={() => setIntention(EXAMPLE)}
              className="text-xs text-slate-300 underline underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300"
            >
              Load an example
            </button>
          </div>
          <textarea
            id="intention"
            name="intention"
            rows={6}
            maxLength={MAX_INTENTION_CHARS}
            value={intention}
            onChange={(event) => setIntention(event.target.value)}
            placeholder="Say it the way you would say it to a colleague…"
            autoComplete="off"
            className={`${inputClass} min-h-36 resize-y`}
          />
          <p className="mt-2 text-xs text-slate-400">
            Your text stays in this browser tab. Nothing is sent to a server or a model.
          </p>
        </div>

        <fieldset>
          <legend className="font-mono text-xs text-emerald-300">2. Which model reads it?</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {TARGETS.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={target === id}
                onClick={() => setTarget(id)}
                className={`min-h-11 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300 ${
                  target === id
                    ? 'border-emerald-300 bg-emerald-400/15 text-emerald-100'
                    : 'border-white/15 bg-black/40 text-slate-300 hover:border-white/30'
                }`}
              >
                {TARGET_LABELS[id]}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-400" aria-live="polite">
            {TARGET_LAYOUTS[target]}
          </p>
        </fieldset>

        {result ? (
          <div>
            <p className="font-mono text-xs text-emerald-300" aria-live="polite">
              3. {missing.length === 0 ? 'All six parts are stated' : `Answer what is missing (${missing.length} of ${result.coverage.total})`}
            </p>
            <ul className="mt-3 space-y-4">
              {result.slots
                .filter((slot) => slot.key !== 'goal')
                .map((slot) => {
                  const key = slot.key as Exclude<SlotKey, 'goal'>
                  const typed = fields[key].trim() !== ''
                  // A part found in the sentence needs no field; one the reader typed stays editable.
                  if (slot.status === 'stated' && !typed) {
                    return (
                      <li key={key} className="border-l-2 border-emerald-300/60 pl-3">
                        <p className="text-xs font-semibold text-slate-200">{slot.label} · found in your text</p>
                        <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-400">{slot.value}</p>
                      </li>
                    )
                  }
                  return (
                    <li key={key} className="border-l-2 border-amber-300/60 pl-3">
                      <label htmlFor={`field-${key}`} className="block text-xs font-semibold text-slate-200">
                        {slot.label}
                      </label>
                      <p className="mt-1 text-xs text-slate-400">{slot.question ?? FIELD_HINTS[key]}</p>
                      <textarea
                        id={`field-${key}`}
                        name={key}
                        rows={key === 'context' || key === 'constraints' ? 3 : 2}
                        value={fields[key]}
                        onChange={(event) => setFields((current) => ({ ...current, [key]: event.target.value }))}
                        placeholder={`${FIELD_HINTS[key].replace(/\.$/, '')}…`}
                        autoComplete="off"
                        className={`${inputClass} resize-y`}
                      />
                    </li>
                  )
                })}
            </ul>
          </div>
        ) : null}
      </div>

      <div className="min-w-0 rounded-2xl border border-white/10 bg-[#0d1017] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <p className="text-sm font-medium text-slate-200" aria-live="polite">
            {result
              ? missing.length > 0
                ? `Prompt for ${TARGET_LABELS[target]} · ${missing.length} placeholder${missing.length === 1 ? '' : 's'} left`
                : `Prompt for ${TARGET_LABELS[target]} · ready to copy`
              : 'Your prompt appears here as you type'}
          </p>
          {result ? <CopyButton text={result.prompt} label={missing.length > 0 ? 'Copy with placeholders' : 'Copy prompt'} /> : null}
        </div>
        {result ? (
          <pre className="mt-4 max-h-[640px] overflow-auto whitespace-pre-wrap break-words rounded-xl border border-white/10 bg-black/70 p-4 font-mono text-[13px] leading-relaxed text-slate-200">
            <code>{result.prompt}</code>
          </pre>
        ) : (
          <div className="mt-4 space-y-3 text-sm leading-6 text-slate-400">
            <p>The tool reads your sentence for six parts a model otherwise has to guess:</p>
            <ol className="list-decimal space-y-1 pl-5 text-slate-300">
              <li>the task</li>
              <li>the context</li>
              <li>the audience</li>
              <li>the output format</li>
              <li>the constraints</li>
              <li>how you will know it worked</li>
            </ol>
            <p>Parts you left out become questions on the left and placeholders in the prompt.</p>
          </div>
        )}
      </div>
    </div>
  )
}
