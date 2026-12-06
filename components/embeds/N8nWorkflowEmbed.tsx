'use client'

import { useMemo, useState } from 'react'
import { parseN8nWorkflow, type RawN8nWorkflow } from '@/lib/embeds/n8n-workflow'

interface N8nWorkflowEmbedProps {
  workflow: RawN8nWorkflow
  titleOverride?: string
  guideHref?: string
  className?: string
}

const ROLE_COLOR: Record<string, string> = {
  trigger: 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200',
  router: 'border-cyan-400/40 bg-cyan-500/10 text-cyan-200',
  'human-gate': 'border-amber-400/40 bg-amber-500/10 text-amber-200',
  action: 'border-white/15 bg-white/[0.04] text-white',
}

export function N8nWorkflowEmbed({
  workflow,
  titleOverride,
  guideHref,
  className = '',
}: N8nWorkflowEmbedProps) {
  const parsed = useMemo(() => parseN8nWorkflow(workflow), [workflow])
  const [showJson, setShowJson] = useState(false)
  const [copied, setCopied] = useState('')

  async function copyJson() {
    try {
      await navigator.clipboard.writeText(parsed.sanitizedJson)
      setCopied('Workflow JSON copied — paste into your n8n canvas.')
    } catch {
      setCopied('Clipboard blocked — use Download .json.')
    }
  }

  function downloadJson() {
    const slug = (titleOverride ?? parsed.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const blob = new Blob([parsed.sanitizedJson], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${slug || 'workflow'}.n8n.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setCopied('Downloaded importable n8n JSON.')
  }

  return (
    <section
      className={`my-8 rounded-xl border border-white/15 bg-[#090d16] p-5 text-white ${className}`}
      aria-label={`n8n workflow preview: ${titleOverride ?? parsed.name}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <span className="inline-block rounded border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-amber-200">
            Visual Preview Only · Non-Executable
          </span>
          <h3 className="mt-2 text-xl font-semibold text-white">{titleOverride ?? parsed.name}</h3>
          <p className="mt-1 text-sm text-white/70">{parsed.summary}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowJson((v) => !v)}
            className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white hover:border-white/30"
          >
            {showJson ? 'Hide JSON' : 'Inspect JSON'}
          </button>
          <button
            type="button"
            onClick={copyJson}
            className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white hover:border-white/30"
          >
            Copy n8n JSON
          </button>
          <button
            type="button"
            onClick={downloadJson}
            className="rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25"
          >
            Download .json
          </button>
        </div>
      </div>

      {copied && (
        <p className="mt-2 text-xs text-emerald-300" role="status" aria-live="polite">
          {copied}
        </p>
      )}

      <div className="mt-4 overflow-x-auto">
        <ol className="flex min-w-[600px] items-stretch gap-3">
          {parsed.nodes.map((node, idx) => (
            <li
              key={node.id}
              className={`flex-1 rounded-lg border p-3.5 ${ROLE_COLOR[node.role] ?? ROLE_COLOR.action}`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider opacity-80">
                <span>
                  0{idx + 1} · {node.role}
                </span>
                <span className="font-mono">{node.shortType}</span>
              </div>
              <div className="mt-1.5 text-sm font-semibold text-white">{node.name}</div>
              <div className="mt-1 font-mono text-[11px] text-white/70 break-all">{node.endpointSummary}</div>
            </li>
          ))}
        </ol>
      </div>

      {showJson && (
        <pre className="mt-4 max-h-72 overflow-auto rounded-lg border border-white/10 bg-black/50 p-3 text-xs text-slate-200">
          <code>{parsed.sanitizedJson}</code>
        </pre>
      )}

      <div className="mt-4 grid gap-4 md:grid-cols-3 text-xs">
        <div className="rounded-lg border border-white/10 bg-white/[0.02] p-3.5">
          <h4 className="font-semibold uppercase tracking-wider text-cyan-300">Credentials & Env</h4>
          <ul className="mt-2 space-y-1 text-white/75">
            {parsed.credentialsChecklist.map((c) => (
              <li key={c}>• {c}</li>
            ))}
            {parsed.envChecklist.map((env) => (
              <li key={env} className="font-mono text-amber-200">
                • $env.{env}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border border-white/10 bg-white/[0.02] p-3.5">
          <h4 className="font-semibold uppercase tracking-wider text-amber-300">Human Checkpoints</h4>
          <ul className="mt-2 space-y-1 text-white/75">
            {parsed.humanCheckpoints.map((cp) => (
              <li key={cp}>• {cp}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border border-white/10 bg-white/[0.02] p-3.5">
          <h4 className="font-semibold uppercase tracking-wider text-emerald-300">Failure Handling</h4>
          <ul className="mt-2 space-y-1 text-white/75">
            {parsed.failureHandlingNotes.map((note) => (
              <li key={note}>• {note}</li>
            ))}
          </ul>
          {guideHref && (
            <a href={guideHref} className="mt-2 inline-block font-medium text-cyan-300 hover:underline">
              Read implementation guide →
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
