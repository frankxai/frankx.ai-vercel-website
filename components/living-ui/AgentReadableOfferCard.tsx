'use client'

import { useMemo, useState, useId } from 'react'
import { createAgent } from '@/lib/agent-bridge/ui-sdk-core'
import { Check } from 'lucide-react'

export interface AgentReadableOfferCardProps {
  productId: string
  productName: string
  stageLabel: string
  summary: string
  included: readonly string[]
  worksWith: string
  ctaLabel?: string
  onWaitlistSubmit?: (email: string) => void | Promise<void>
}

/**
 * Waitlist-first, agent-readable offer card wired to the zero-dependency
 * createAgent state container with synchronized JSON-LD, explicit <label for>,
 * 16px input floor (no iOS zoom), and readable role="status" outcomes.
 * Zero invented prices, countdowns, or seat counts.
 * License: MIT.
 */
export function AgentReadableOfferCard({
  productId,
  productName,
  stageLabel,
  summary,
  included,
  worksWith,
  ctaLabel = 'Join waitlist',
  onWaitlistSubmit,
}: AgentReadableOfferCardProps) {
  const inputId = useId()
  const [email, setEmail] = useState('')
  const [statusMessage, setStatusMessage] = useState<string>('')
  const [submitted, setSubmitted] = useState(false)

  const agent = useMemo(
    () =>
      createAgent({
        id: `offer-${productId}`,
        description: `Waitlist state for ${productName}. Read-only preview; no autonomous payments.`,
        initialState: {
          productId,
          productName,
          stage: stageLabel,
          submitted: false,
          lastEmailDomain: '',
        },
        actions: {
          recordLocalInterest: {
            description: 'Record validated email domain in local UI state only (no checkout or network charge).',
            inputSchema: {
              type: 'object',
              required: ['email'],
              additionalProperties: false,
              properties: {
                email: { type: 'string', minLength: 5, maxLength: 160 },
              },
            },
            run: (state, args) => {
              const raw = String(args.email ?? '').trim()
              const parts = raw.split('@')
              return {
                ...state,
                submitted: true,
                lastEmailDomain: parts[1] ?? 'unknown',
              }
            },
          },
        },
      }),
    [productId, productName, stageLabel],
  )

  const schemaJson = useMemo(
    () =>
      JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: productName,
        description: summary,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: worksWith,
      }).replace(/</g, '\\u003c'),
    [productName, summary, worksWith],
  )

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const clean = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setSubmitted(false)
      setStatusMessage('Enter a valid email address before joining.')
      return
    }
    if (onWaitlistSubmit) {
      try {
        await onWaitlistSubmit(clean)
      } catch (err) {
        setSubmitted(false)
        setStatusMessage(
          err instanceof Error ? err.message : 'Submission failed. Please try again.',
        )
        return
      }
    }
    const receipt = agent.act('recordLocalInterest', { email: clean })
    if (!receipt.ok) {
      setSubmitted(false)
      setStatusMessage(receipt.error ?? 'Could not record request.')
      return
    }
    setStatusMessage(
      onWaitlistSubmit
        ? `Request submitted for ${clean}.`
        : `Preview recorded locally for ${productName}. No network email sent.`,
    )
    setSubmitted(true)
    setEmail('')
  }

  return (
    <section
      aria-label={productName}
      className="rounded-[2rem] border border-white/10 bg-[#111114] p-6 sm:p-8"
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaJson }} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          {stageLabel}
        </span>
        <span className="font-mono text-xs text-zinc-400">Works with: {worksWith}</span>
      </div>

      <h3 className="mt-4 text-2xl font-semibold tracking-tight text-zinc-50">{productName}</h3>
      <p className="mt-2 max-w-2xl text-base leading-relaxed text-zinc-300">{summary}</p>

      <ul className="mt-5 space-y-2.5 text-sm text-zinc-200">
        {included.map((item) => (
          <li key={item} className="flex items-start gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-zinc-200">
            Email address
          </label>
          <input
            id={inputId}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="min-h-[48px] w-full rounded-full border border-white/15 bg-[#0a0a0b] px-5 text-base text-zinc-50 placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          />
        </div>
        <button
          type="submit"
          className="min-h-[48px] shrink-0 rounded-full bg-emerald-400 px-6 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          {ctaLabel}
        </button>
      </form>

      <p
        role="status"
        aria-live="polite"
        className={`mt-3 min-h-[20px] text-sm ${submitted ? 'text-emerald-300' : 'text-zinc-400'}`}
      >
        {statusMessage}
      </p>
    </section>
  )
}
