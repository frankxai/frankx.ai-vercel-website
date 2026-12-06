'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport, type UIMessage } from 'ai'
import { ArrowRight, ArrowUp, Search, Square } from 'lucide-react'

import { INTENT_LABEL, type Intent } from '@/lib/intake-types'

const MAX_CHARS = 1200

const STARTERS = [
  'I run a small team and want our first agent in production. Where do I start?',
  'I make music with Suno. What should I read first?',
  'Which free kit fits a solo creator building a content system?',
]

type PageHit = { href: string; title: string; description: string }
type Offer = { id: string; name: string; href: string; availability: 'free' | 'enquire' | 'not-for-sale' }
type Step =
  | { ok: true; title: string; reason: string; href: string; kind: 'read' | 'free' | 'enquire' }
  | { ok: false; error: string }
type Draft = { intent: Intent; message: string }
type ToolPart = { type: string; state: string; toolCallId: string; output?: unknown }

const ACTION_LABEL = { read: 'Read it', free: 'Get it free', enquire: 'See how it works' } as const
const AVAILABILITY_LABEL = { free: 'Free', enquire: 'By enquiry', 'not-for-sale': 'Not on sale yet' } as const

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0c14]'

export default function AdvisorPanel() {
  const { messages, sendMessage, status, error, stop, regenerate } = useChat({
    transport: new DefaultChatTransport({ api: '/api/advisor' }),
  })
  const [input, setInput] = useState('')
  const listRef = useRef<HTMLDivElement>(null)
  const busy = status === 'submitted' || status === 'streaming'

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, status])

  function submit(text: string) {
    const value = text.trim()
    if (!value || busy || value.length > MAX_CHARS) return
    sendMessage({ text: value })
    setInput('')
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    submit(input)
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      submit(input)
    }
  }

  return (
    <section
      id="advisor"
      aria-labelledby="advisor-heading"
      className="flex h-[min(620px,78vh)] scroll-mt-24 flex-col rounded-2xl border border-white/[0.1] bg-[#0a0c14]/90"
    >
      <header className="border-b border-white/[0.08] px-5 py-4">
        <h2 id="advisor-heading" className="text-[15px] font-semibold text-white">
          Ask the advisor
        </h2>
        <p className="mt-1 text-[13px] leading-relaxed text-slate-400">
          Describe what you are building. Every answer links to a page on this site.
        </p>
      </header>

      <div
        ref={listRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-busy={busy}
        className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-5"
      >
        {messages.length === 0 && (
          <ul className="space-y-2" aria-label="Example questions">
            {STARTERS.map((s) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => submit(s)}
                  className={`w-full rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3 text-left text-[13px] leading-snug text-slate-300 transition-colors hover:border-white/20 hover:text-white ${focusRing}`}
                >
                  {s}
                </button>
              </li>
            ))}
          </ul>
        )}

        {messages.map((m) => (
          <Message key={m.id} message={m} />
        ))}

        {status === 'submitted' && <p className="text-[13px] text-slate-500">Reading your question…</p>}

        {error && (
          <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/[0.06] px-4 py-3 text-[13px] text-rose-200">
            <p>{readableError(error)}</p>
            <button type="button" onClick={() => regenerate()} className={`mt-2 font-medium underline underline-offset-4 ${focusRing}`}>
              Try again
            </button>
          </div>
        )}
      </div>

      <form onSubmit={onSubmit} className="border-t border-white/[0.08] p-3">
        <label htmlFor="advisor-input" className="sr-only">
          Your question
        </label>
        <div className="flex items-end gap-2 rounded-xl border border-white/[0.1] bg-white/[0.03] p-2 focus-within:border-indigo-400/60 focus-within:ring-1 focus-within:ring-indigo-400/60">
          <textarea
            id="advisor-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            rows={2}
            maxLength={MAX_CHARS}
            placeholder="What are you trying to build?"
            className="min-h-[44px] flex-1 resize-none bg-transparent px-2 py-1.5 text-[14px] text-white placeholder:text-slate-500 focus:outline-none"
          />
          {busy ? (
            <button
              type="button"
              onClick={() => stop()}
              aria-label="Stop the answer"
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-white/15 text-white transition-colors hover:bg-white/10 ${focusRing}`}
            >
              <Square className="h-3.5 w-3.5" aria-hidden />
            </button>
          ) : (
            <button
              type="submit"
              aria-label="Send question"
              disabled={!input.trim()}
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-indigo-400 text-slate-950 transition-colors hover:bg-indigo-300 disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}`}
            >
              <ArrowUp className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>
        <p className="mt-2 px-1 text-[11px] text-slate-500">
          Answers come from an AI model and can be wrong. Nothing is sent to Frank unless you send it.
        </p>
      </form>
    </section>
  )
}

function readableError(error: Error): string {
  try {
    const parsed = JSON.parse(error.message) as { error?: string }
    if (parsed.error) return parsed.error
  } catch {
    // Not a JSON problem body; fall through to the generic message.
  }
  return 'The advisor could not answer just now.'
}

function Message({ message }: { message: UIMessage }) {
  const isUser = message.role === 'user'
  const cost = (message.metadata as { costUsd?: number } | undefined)?.costUsd

  return (
    <article
      aria-label={isUser ? 'Your message' : 'Advisor reply'}
      data-cost-usd={cost}
      className={isUser ? 'ml-8 rounded-xl bg-indigo-400/[0.1] px-4 py-3' : 'space-y-3'}
    >
      {message.parts.map((part, i) => {
        if (part.type === 'text') {
          return (
            <p key={i} className="whitespace-pre-wrap break-words text-[14px] leading-relaxed text-slate-200">
              {part.text}
            </p>
          )
        }
        if (part.type.startsWith('tool-')) return <ToolResult key={i} part={part as unknown as ToolPart} />
        return null
      })}
    </article>
  )
}

function ToolResult({ part }: { part: ToolPart }) {
  const ready = part.state === 'output-available'

  if (part.state === 'output-error') {
    return <p className="text-[12px] text-amber-300/80">A site lookup failed, so this answer may be incomplete.</p>
  }

  if (part.type === 'tool-searchSite') {
    const pages = ready ? (part.output as { pages: PageHit[] }).pages : []
    return (
      <div className="text-[12px] text-slate-500">
        <p className="flex items-center gap-1.5">
          <Search className="h-3 w-3" aria-hidden />
          {ready ? `Checked ${pages.length} page${pages.length === 1 ? '' : 's'}` : 'Searching the site…'}
        </p>
        {pages.length > 0 && (
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {pages.slice(0, 3).map((p) => (
              <li key={p.href}>
                <Link
                  href={p.href}
                  className={`inline-block max-w-[16rem] truncate rounded-md border border-white/[0.08] px-2 py-1 text-slate-300 hover:border-white/20 hover:text-white ${focusRing}`}
                >
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    )
  }

  if (part.type === 'tool-findOffers') {
    if (!ready) return <p className="text-[12px] text-slate-500">Checking what is available…</p>
    const offers = (part.output as { offers: Offer[] }).offers.slice(0, 4)
    if (offers.length === 0) return null
    return (
      <ul className="space-y-1 text-[12px]">
        {offers.map((o) => (
          <li key={o.id} className="flex items-center justify-between gap-3">
            <Link href={o.href} className={`min-w-0 truncate text-slate-300 hover:text-white ${focusRing}`}>
              {o.name}
            </Link>
            <span className="shrink-0 text-slate-500">{AVAILABILITY_LABEL[o.availability]}</span>
          </li>
        ))}
      </ul>
    )
  }

  if (part.type === 'tool-recommendNextStep') {
    if (!ready) return null
    const step = part.output as Step
    if (!step.ok) return null
    return (
      <div className="rounded-xl border border-indigo-400/30 bg-indigo-400/[0.06] p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-300">Your next step</p>
        <p className="mt-2 text-[15px] font-medium text-white">{step.title}</p>
        <p className="mt-1 text-[13px] leading-relaxed text-slate-300">{step.reason}</p>
        <Link
          href={step.href}
          className={`mt-3 inline-flex items-center gap-1.5 rounded-full bg-indigo-400 px-4 py-2 text-[13px] font-semibold text-slate-950 transition-colors hover:bg-indigo-300 ${focusRing}`}
        >
          {ACTION_LABEL[step.kind]}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
    )
  }

  if (part.type === 'tool-draftEnquiry') {
    if (!ready) return <p className="text-[12px] text-slate-500">Preparing an enquiry for you to review…</p>
    return <EnquiryDraft draft={part.output as Draft} />
  }

  return null
}

type SendState = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent'; message: string } | { kind: 'error'; message: string }

function EnquiryDraft({ draft }: { draft: Draft }) {
  const [message, setMessage] = useState(draft.message)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [website, setWebsite] = useState('')
  const [state, setState] = useState<SendState>({ kind: 'idle' })
  const id = useId()

  async function send(e: FormEvent) {
    e.preventDefault()
    setState({ kind: 'sending' })
    try {
      const res = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ intent: draft.intent, name, email, message, consent, website, source: '/ask#advisor' }),
      })
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string; error?: string }
      if (res.ok && data.ok) setState({ kind: 'sent', message: data.message ?? 'Sent. Frank will reply by email.' })
      else setState({ kind: 'error', message: data.error ?? 'Sending failed. Please try again.' })
    } catch {
      setState({ kind: 'error', message: 'Sending failed. Check your connection and try again.' })
    }
  }

  if (state.kind === 'sent') {
    return (
      <p role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] px-4 py-3 text-[13px] text-emerald-200">
        {state.message}
      </p>
    )
  }

  const field =
    'mt-1 w-full rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 py-2 text-[13px] text-white placeholder:text-slate-500 focus:border-indigo-400/60 focus:outline-none'

  return (
    <form onSubmit={send} className="space-y-3 rounded-xl border border-white/[0.1] bg-white/[0.02] p-4" aria-labelledby={`${id}-title`}>
      <div>
        <p id={`${id}-title`} className="text-[13px] font-medium text-white">
          Review your enquiry
        </p>
        <p className="mt-0.5 text-[12px] text-slate-400">{INTENT_LABEL[draft.intent]}. Edit anything before you send it.</p>
      </div>
      <label className="block text-[12px] text-slate-400">
        Message
        <textarea name="message" value={message} onChange={(e) => setMessage(e.target.value)} rows={4} maxLength={4000} required className={field} />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-[12px] text-slate-400">
          Name
          <input name="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={200} autoComplete="name" className={field} />
        </label>
        <label className="block text-[12px] text-slate-400">
          Email
          <input
            type="email"
            name="email"
            spellCheck={false}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            maxLength={200}
            autoComplete="email"
            className={field}
          />
        </label>
      </div>
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        className="hidden"
      />
      <label className="flex items-start gap-2 text-[12px] leading-snug text-slate-400">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required className="mt-0.5 accent-indigo-400" />
        Frank may contact me by email about this enquiry.
      </label>
      {state.kind === 'error' && (
        <p role="alert" className="text-[12px] text-rose-300">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={state.kind === 'sending'}
        className={`inline-flex items-center gap-1.5 rounded-full bg-indigo-400 px-4 py-2 text-[13px] font-semibold text-slate-950 transition-colors hover:bg-indigo-300 disabled:opacity-50 ${focusRing}`}
      >
        {state.kind === 'sending' ? 'Sending…' : 'Send enquiry'}
      </button>
    </form>
  )
}
