'use client'

import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

import { trackEvent } from '@/lib/analytics'

export type AgentAnswer = { ask: string; tool: string; heading: string; lines: readonly string[] }

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]'

/** The connect command, and what comes back for three questions. The answers are built from the live tools' own data. */
export function AgentConnect({ command, endpoint, answers }: { command: string; endpoint: string; answers: readonly AgentAnswer[] }) {
  const [shown, setShown] = useState(0)
  const [copied, setCopied] = useState<'command' | 'endpoint' | 'failed' | null>(null)
  const answer = answers[shown]

  const copy = async (what: 'command' | 'endpoint') => {
    try {
      await navigator.clipboard.writeText(what === 'command' ? command : endpoint)
      setCopied(what)
      trackEvent('agent_connect_copied', { what })
    } catch {
      setCopied('failed')
    }
  }
  const lines = [
    { what: 'command', label: 'Claude Code', value: command },
    { what: 'endpoint', label: 'Any other MCP client', value: endpoint },
  ] as const

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
      <ol className="min-w-0 space-y-9">
        <li>
          <h3 className="text-xl font-semibold text-white">1. Connect it</h3>
          <p className="mt-2 text-base leading-7 text-white/70">No account and no key.</p>
          <dl className="mt-5 space-y-5">
            {lines.map(({ what, label, value }) => (
              <div key={what}>
                <dt className="text-base text-white/75">{label}</dt>
                <dd className="mt-2 flex items-center gap-2 rounded-2xl border border-white/15 bg-[#111413] p-2 pl-4">
                  <code translate="no" className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap py-2 font-mono text-sm text-emerald-200" tabIndex={0} aria-label={`${label}: ${value}`}>
                    {value}
                  </code>
                  <button
                    type="button"
                    onClick={() => copy(what)}
                    aria-label={`Copy for ${label}`}
                    className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white/80 transition-colors hover:bg-white/10 hover:text-white motion-reduce:transition-none ${FOCUS}`}
                  >
                    {copied === what ? <Check className="h-4 w-4 text-emerald-300" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
                  </button>
                </dd>
              </div>
            ))}
          </dl>
          <p role="status" className={copied === 'failed' ? 'mt-3 text-base text-amber-200' : 'sr-only'}>
            {copied === 'failed' ? 'Copying was blocked. Select the text to copy it.' : copied ? 'Copied' : ''}
          </p>
        </li>
        <li>
          <h3 className="text-xl font-semibold text-white">2. Ask it something</h3>
          <div role="group" aria-label="Example questions" className="mt-4 space-y-2.5">
            {answers.map((item, i) => (
              <button
                key={item.ask}
                type="button"
                aria-pressed={i === shown}
                onClick={() => setShown(i)}
                className={`block min-h-14 w-full rounded-2xl border px-5 py-3.5 text-left text-base leading-6 transition-colors motion-reduce:transition-none ${FOCUS} ${
                  i === shown ? 'border-emerald-300 bg-emerald-300/[0.09] text-white' : 'border-white/15 bg-white/[0.03] text-white/75 hover:border-white/40 hover:text-white'
                }`}
              >
                {item.ask}
              </button>
            ))}
          </div>
        </li>
      </ol>

      <figure className="min-w-0 self-start rounded-[1.75rem] border border-white/15 bg-[radial-gradient(120%_90%_at_70%_0%,rgba(16,185,129,0.13),transparent_60%)] p-6 sm:p-9 lg:sticky lg:top-28">
        <figcaption className="text-base text-white/70">
          What your agent gets back from <code translate="no" className="break-words font-mono text-sm text-emerald-200">{answer.tool}</code>
        </figcaption>
        <div key={shown} aria-live="polite" className="mt-7 border-t border-white/10 pt-7 motion-safe:animate-[fadeIn_240ms_ease-out] lg:min-h-[21rem]">
          <p className="font-display text-2xl font-semibold leading-tight tracking-[-0.025em] text-white [text-wrap:balance] sm:text-3xl">{answer.heading}</p>
          <ul className="mt-5 divide-y divide-white/10">
            {answer.lines.map((line) => (
              <li key={line} className="py-3.5 text-base leading-7 text-white/80">{line}</li>
            ))}
          </ul>
        </div>
      </figure>
    </div>
  )
}
