'use client'

import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { Check, Copy } from 'lucide-react'
import type { ConnectSnippet } from '@/lib/mcp/connect-directory'

type CopyState = { target: string; status: 'copied' | 'failed' } | null

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]'

function CopyButton({ label, state, onCopy }: { label: string; state: 'idle' | 'copied' | 'failed'; onCopy: () => void }) {
  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={label}
      className={`inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-white/15 px-4 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.06] ${focusRing}`}
    >
      {state === 'copied' ? <Check className="h-4 w-4 text-emerald-300" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
      <span>{state === 'copied' ? 'Copied' : state === 'failed' ? 'Select and copy' : 'Copy'}</span>
    </button>
  )
}

/**
 * Endpoint plus one connect snippet per client. Tabs follow the WAI-ARIA pattern:
 * arrow keys, Home and End move between tabs; Tab moves into the panel.
 */
export function ConnectPanel({ endpoint, snippets }: { endpoint: string; snippets: readonly ConnectSnippet[] }) {
  const baseId = useId()
  const [active, setActive] = useState(snippets[0].id)
  const [copy, setCopy] = useState<CopyState>(null)
  const tabs = useRef<Array<HTMLButtonElement | null>>([])
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const current = snippets.find((snippet) => snippet.id === active) ?? snippets[0]

  async function copyText(target: string, text: string) {
    if (timer.current) clearTimeout(timer.current)
    try {
      await navigator.clipboard.writeText(text)
      setCopy({ target, status: 'copied' })
    } catch {
      setCopy({ target, status: 'failed' })
    }
    timer.current = setTimeout(() => setCopy(null), 2000)
  }

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = snippets.length - 1
    const next =
      event.key === 'ArrowRight' ? (index === last ? 0 : index + 1)
      : event.key === 'ArrowLeft' ? (index === 0 ? last : index - 1)
      : event.key === 'Home' ? 0
      : event.key === 'End' ? last
      : null
    if (next === null) return
    event.preventDefault()
    setActive(snippets[next].id)
    tabs.current[next]?.focus()
  }

  const stateFor = (target: string) => (copy?.target === target ? copy.status : 'idle')

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.02]">
      <div className="flex flex-col gap-3 border-b border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="min-w-0">
          <p className="text-sm text-slate-300">Endpoint · no key, no sign-in</p>
          <code className="mt-1 block overflow-x-auto whitespace-nowrap font-mono text-base text-white">{endpoint}</code>
        </div>
        <CopyButton label="Copy the endpoint URL" state={stateFor('endpoint')} onCopy={() => copyText('endpoint', endpoint)} />
      </div>

      <div
        role="tablist"
        aria-label="Client"
        className="flex gap-1 overflow-x-auto border-b border-white/10 px-3 py-2 sm:px-4"
      >
        {snippets.map((snippet, index) => {
          const selected = snippet.id === current.id
          return (
            <button
              key={snippet.id}
              ref={(node) => { tabs.current[index] = node }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${snippet.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(snippet.id)}
              onKeyDown={(event) => onTabKey(event, index)}
              className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-4 text-sm transition-colors ${focusRing} ${
                selected ? 'bg-white font-semibold text-slate-950' : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              {snippet.client}
            </button>
          )
        })}
      </div>

      <div
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={`${baseId}-tab-${current.id}`}
        tabIndex={0}
        className={`rounded-b-2xl p-4 sm:p-5 ${focusRing}`}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-sm text-slate-300">
            {current.where === 'Terminal' ? 'Run in a terminal' : <>Add to <code className="font-mono text-slate-100">{current.where}</code></>}
          </p>
          <CopyButton
            label={`Copy the ${current.client} snippet`}
            state={stateFor(current.id)}
            onCopy={() => copyText(current.id, current.code)}
          />
        </div>
        <pre className="max-w-full overflow-x-auto rounded-xl border border-white/10 bg-black/40 p-4 font-mono text-sm leading-relaxed text-slate-100">
          <code>{current.code}</code>
        </pre>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {copy?.status === 'copied' ? 'Copied to clipboard' : copy?.status === 'failed' ? 'Copy failed. Select the text and copy it.' : ''}
      </p>
    </div>
  )
}
