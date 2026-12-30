'use client'

import Link from 'next/link'
import { ArrowDown, ArrowRight, Check, Copy, Download, Printer, RotateCcw } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode, type Ref } from 'react'

import { NextMove } from '@/components/proposal/NextMove'
import { trackEvent } from '@/lib/analytics'
import { blueprintText } from '@/lib/architect/blueprint-text'
import { MAX_ENTRY_CHARS, MAX_QUESTIONS, MAX_REVISIONS, type Blueprint } from '@/lib/architect/schema'

import { BlueprintSheet } from './BlueprintSheet'
import { EXAMPLE } from './example'
import { SystemMap } from './SystemMap'
import { useArchitect, type Problem } from './useArchitect'

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-void'
const PRIMARY = `inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-emerald-400 px-7 text-base font-semibold text-black transition-colors hover:bg-emerald-300 motion-reduce:transition-none ${FOCUS}`
const QUIET = `inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/15 px-5 text-sm font-medium text-white/85 transition-colors hover:border-white/35 hover:text-white motion-reduce:transition-none ${FOCUS}`

const STARTERS = [
  'Client enquiries arrive by email and I answer each one by hand.',
  'I publish every week, and turning one piece into the rest takes two days.',
  'My team wants an assistant that can search our own documents.',
]

const PROBLEMS: Record<Problem, ReactNode> = {
  closed: (
    <>
      The AI Architect is closed right now. Your words are still in the box. You can{' '}
      <Link href="/ai-architect" className={`rounded underline underline-offset-4 ${FOCUS}`}>run the architecture review yourself</Link>{' '}
      today.
    </>
  ),
  'slow-down': 'You have used this hour’s turns. Your words are still in the box, so you can send them in an hour.',
  lost: 'That answer did not come through. Your words are still in the box, so you can send them again.',
}

function Composer({ label, placeholder, action, value, onChange, onSend, rows = 4, showLabel = true, box, children }: {
  label: string
  placeholder: string
  action: string
  value: string
  onChange: (value: string) => void
  onSend: (value: string) => void
  rows?: number
  showLabel?: boolean
  box?: Ref<HTMLTextAreaElement>
  children?: ReactNode
}) {
  const id = useId()
  const submit = (event: FormEvent) => {
    event.preventDefault()
    onSend(value)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) onSend(value)
  }
  return (
    <form onSubmit={submit}>
      <label htmlFor={id} className={showLabel ? 'mb-3 block font-medium text-white' : 'sr-only'}>{label}</label>
      <textarea
        ref={box}
        id={id}
        name="message"
        autoComplete="off"
        required
        rows={rows}
        maxLength={MAX_ENTRY_CHARS}
        value={value}
        placeholder={placeholder}
        onChange={event => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        className={`block w-full resize-y rounded-3xl border border-white/15 bg-white/[0.05] px-5 py-4 text-base leading-7 text-white placeholder:text-white/50 ${FOCUS}`}
      />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="submit" className={PRIMARY}>
          {action}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
        {children}
      </div>
    </form>
  )
}

function KeepIt({ blueprint, markdown }: { blueprint: Blueprint; markdown: () => string }) {
  const [copied, setCopied] = useState<'yes' | 'no' | null>(null)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(markdown())
      setCopied('yes')
      trackEvent('architect_kept', { method: 'copy' })
    } catch {
      setCopied('no')
    }
  }
  const download = () => {
    const url = URL.createObjectURL(new Blob([markdown()], { type: 'text/markdown' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${blueprint.title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'blueprint'}.md`
    link.click()
    URL.revokeObjectURL(url)
    trackEvent('architect_kept', { method: 'download' })
  }
  const print = () => {
    trackEvent('architect_kept', { method: 'print' })
    window.print()
  }
  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={copy} className={QUIET}>
          {copied === 'yes' ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
          {copied === 'yes' ? 'Copied' : 'Copy'}
        </button>
        <button type="button" onClick={download} className={QUIET}><Download className="h-4 w-4" aria-hidden />Download</button>
        <button type="button" onClick={print} className={QUIET}><Printer className="h-4 w-4" aria-hidden />Print</button>
      </div>
      <p role="status" className="mt-2 text-sm text-white/70">
        {copied === 'no' ? 'Your browser blocked copying. Use Download.' : ''}
      </p>
    </div>
  )
}

export function ArchitectDesk() {
  const { entries, question, offer, text, setText, draft, busy, problem, send, startOver, bringBack } = useArchitect()
  const heading = useRef<HTMLHeadingElement>(null)
  const firstBox = useRef<HTMLTextAreaElement>(null)

  const last = entries.at(-1)
  const blueprints = entries.filter(entry => entry.from === 'blueprint')
  const blueprint = blueprints.at(-1)?.blueprint
  const asked = entries.filter(entry => entry.from === 'question').length
  const stage = busy ? 'working' : last?.from === 'blueprint' ? 'done' : last?.from === 'question' && question ? 'question' : 'start'
  const writing = draft !== null

  // The control that was pressed is gone after each turn, so focus moves to what replaced it.
  const previousStage = useRef(stage)
  useEffect(() => {
    if (previousStage.current === stage) return
    previousStage.current = stage
    if (stage !== 'start') heading.current?.focus({ preventScroll: true })
    if (stage === 'question') heading.current?.scrollIntoView({ block: 'nearest' })
  }, [stage])

  // On a narrow screen the sheet sits below the desk and would be written out of sight.
  useEffect(() => {
    if (writing && window.matchMedia('(max-width: 1023px)').matches) {
      document.getElementById('blueprint')?.scrollIntoView({ block: 'start' })
    }
  }, [writing])

  const h1 = 'scroll-mt-32 text-balance font-display font-semibold tracking-[-0.035em] text-white focus:outline-none'
  const answers = entries.filter(entry => entry.from === 'visitor')

  const onDesk = draft ?? blueprint ?? EXAMPLE
  const plan = blueprint && { title: blueprint.title, text: () => blueprintText(blueprint) }

  return (
    <div className="mx-auto max-w-[1380px]">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16 xl:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start print:hidden">
          {stage === 'start' ? (
            <>
              <h1 className={`${h1} text-[clamp(2.75rem,5.4vw,5rem)] leading-[0.98]`}>Design your AI system</h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-white/75">
                Describe one job you want done differently. The AI Architect asks up to three questions,
                then writes a one-page blueprint that you keep. It is free and asks for no email.
              </p>
              <div className="mt-8">
                <Composer
                  label="What are you building, or what eats your week?"
                  placeholder="I run a small studio. Every Monday I…"
                  action="Start my blueprint"
                  box={firstBox}
                  value={text}
                  onChange={setText}
                  onSend={send}
                />
              </div>
              {bringBack ? (
                <button type="button" onClick={bringBack} className={`${QUIET} mt-5`}>Bring back what I cleared</button>
              ) : null}
              <div className="mt-7">
                <p className="text-sm text-white/70">Or start from one of these</p>
                <ul className="mt-3 space-y-2">
                  {STARTERS.map(starter => (
                    <li key={starter}>
                      <button
                        type="button"
                        onClick={() => {
                          setText(starter)
                          firstBox.current?.focus()
                        }}
                        className={`w-full rounded-2xl border border-white/10 px-4 py-3 text-left text-[0.95rem] leading-6 text-white/80 transition-colors hover:border-white/30 hover:text-white motion-reduce:transition-none ${FOCUS}`}
                      >
                        {starter}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : null}

          {stage === 'working' ? (
            <>
              <h1 ref={heading} tabIndex={-1} className={`${h1} text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.08]`}>
                {writing ? 'Writing your blueprint…' : 'Reading what you wrote…'}
              </h1>
              <span aria-hidden className="mt-8 block h-3 w-3 rounded-full bg-emerald-400 motion-safe:animate-pulse" />
            </>
          ) : null}

          {stage === 'question' && question ? (
            <>
              <p className="text-sm text-white/70">Question {asked} of up to {MAX_QUESTIONS}</p>
              <h1 ref={heading} tabIndex={-1} className={`${h1} mt-3 text-[clamp(1.75rem,3.2vw,2.9rem)] leading-[1.12]`}>{question.question}</h1>
              <p className="mt-4 max-w-xl leading-7 text-white/75">{question.why}</p>
              <ul className="mt-7 space-y-2.5">
                {question.options.map(option => (
                  <li key={option}>
                    <button
                      type="button"
                      onClick={() => send(option)}
                      className={`flex min-h-14 w-full items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/[0.04] px-5 py-3 text-left text-white transition-colors hover:border-emerald-400/60 hover:bg-white/[0.07] motion-reduce:transition-none ${FOCUS}`}
                    >
                      {option}
                      <ArrowRight className="h-4 w-4 shrink-0 text-white/60" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <Composer
                  label="Your own answer"
                  showLabel={false}
                  placeholder="Or answer in your own words"
                  action="Answer"
                  rows={2}
                  value={text}
                  onChange={setText}
                  onSend={send}
                >
                  <button type="button" onClick={() => send('Write the blueprint now with what you know.')} className={QUIET}>
                    Write it now
                  </button>
                </Composer>
              </div>
            </>
          ) : null}

          {stage === 'done' && blueprint ? (
            <>
              <h1 ref={heading} tabIndex={-1} className={`${h1} text-[clamp(2.25rem,4vw,3.75rem)] leading-[1.03]`}>Your blueprint is ready</h1>
              <p className="mt-4 max-w-xl leading-7 text-white/75">
                An AI wrote it from what you told it, so check it before you build on it. It stays in this
                browser tab until you close the tab. Copy or download it to keep it.
              </p>
              <div className="mt-6">
                <KeepIt
                  key={blueprints.length}
                  blueprint={blueprint}
                  markdown={() => blueprintText(blueprint, offer ?? undefined, window.location.origin)}
                />
              </div>
              <a href="#proposal" className={`mt-1 inline-flex min-h-11 items-center gap-2 rounded font-medium text-emerald-300 underline-offset-4 hover:underline ${FOCUS}`}>
                Next: decide who builds it
                <ArrowDown className="h-4 w-4" aria-hidden />
              </a>
              <div className="mt-8">
                {blueprints.length <= MAX_REVISIONS ? (
                  <Composer
                    label="What should change?"
                    placeholder="We use Airtable, and my assistant sends the replies."
                    action="Update it"
                    rows={2}
                    value={text}
                    onChange={setText}
                    onSend={send}
                  />
                ) : (
                  <p className="text-white/75">This page has had all its changes. Keep a copy, then start a new one if you need to.</p>
                )}
              </div>
            </>
          ) : null}

          <div role="alert">
            {problem ? <p className="mt-6 max-w-xl rounded-2xl border border-amber-300/40 px-5 py-4 leading-7 text-amber-100">{PROBLEMS[problem]}</p> : null}
          </div>

          {stage === 'question' || stage === 'done' ? (
            <div className="mt-8 border-t border-white/10 pt-5">
              <details className="text-sm text-white/75">
                <summary className={`inline-flex min-h-11 cursor-pointer items-center rounded ${FOCUS}`}>What you told it</summary>
                <ul className="mt-2 space-y-2 pb-4">
                  {answers.map((entry, i) => <li key={i} className="whitespace-pre-wrap break-words leading-6">{entry.text}</li>)}
                </ul>
              </details>
              <button type="button" onClick={startOver} className={`inline-flex min-h-11 items-center gap-2 rounded text-sm text-white/75 underline-offset-4 hover:text-white hover:underline ${FOCUS}`}>
                <RotateCcw className="h-4 w-4" aria-hidden />
                Start over
              </button>
            </div>
          ) : null}

          <p className="mt-8 max-w-xl text-sm leading-6 text-white/70">
            This is an AI that Frank Riemer set up. Your words go to an AI model that writes the answer, and
            this site does not save them. Leave out passwords and client names.
          </p>
        </div>

        <div className="min-w-0 space-y-6">
          {onDesk.parts?.length ? (
            <div className="rounded-[2rem] border border-white/15 bg-[radial-gradient(120%_90%_at_70%_0%,rgba(16,185,129,0.13),transparent_60%)] p-4 sm:p-7 print:hidden">
              <h2 className="mb-5 text-base font-medium text-white">
                {draft || blueprint ? 'How the work moves through your system' : 'Example: how the work moves'}
              </h2>
              <SystemMap
                key={draft ? 'draft' : blueprint ? `plan-${blueprints.length}` : 'example'}
                parts={onDesk.parts}
                label={draft || blueprint ? 'Your system, step by step' : 'Example system, step by step'}
                growing={Boolean(draft)}
              />
            </div>
          ) : null}
          {draft ? (
            <BlueprintSheet blueprint={draft} label="Your blueprint" writing />
          ) : blueprint ? (
            <BlueprintSheet blueprint={blueprint} offer={offer} label="Your blueprint" />
          ) : (
            <BlueprintSheet blueprint={EXAMPLE} label="Example blueprint. Yours will be about your work." />
          )}
        </div>
      </div>
      {stage === 'done' && plan ? (
        <section id="proposal" className="mt-20 scroll-mt-28 border-t border-white/10 pt-16 lg:mt-28 lg:pt-24 print:hidden">
          <NextMove
            key={blueprints.length}
            plan={plan}
            title="Now decide who builds it"
            intro="Two answers, then one proposal for this plan with its price."
          />
        </section>
      ) : null}
    </div>
  )
}
