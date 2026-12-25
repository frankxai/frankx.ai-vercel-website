'use client'

import { useRef, useState, type KeyboardEvent } from 'react'
import { nextTabIndexForKey } from './media-contracts'

export interface ArchitectureFlowNode {
  id: string
  step: string
  title: string
  layer: string
  summary: string
  inputs: string
  mechanism: string
  output: string
  reference: string
}

export interface InteractiveArchitectureFlowProps {
  caption?: string
  nodes: ArchitectureFlowNode[]
}

/**
 * Interactive system schematic with deterministic WAI-ARIA tablist navigation
 * (ArrowLeft/ArrowRight/ArrowUp/ArrowDown/Home/End) and responsive vertical reflow.
 */
export function InteractiveArchitectureFlow({
  caption = 'Select any stage to inspect its inputs, mechanism, and signed output.',
  nodes,
}: InteractiveArchitectureFlowProps) {
  const [selectedId, setSelectedId] = useState<string>(nodes[0]?.id ?? '')
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const active = nodes.find((node) => node.id === selectedId) ?? nodes[0]

  if (!active) return null

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, idx: number) {
    const nextIdx = nextTabIndexForKey(event.key, idx, nodes.length)
    if (nextIdx === null) return
    event.preventDefault()
    const targetNode = nodes[nextIdx]
    if (!targetNode) return
    setSelectedId(targetNode.id)
    tabRefs.current[nextIdx]?.focus()
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-space)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 py-3 text-xs text-[var(--text-tertiary)]">
        <span>System architecture schematic · {nodes.length} stages</span>
        <span>{caption}</span>
      </div>

      <div
        role="tablist"
        aria-label="Architecture workflow stages"
        className="grid border-b border-[var(--border-subtle)] md:grid-cols-4"
      >
        {nodes.map((node, idx) => {
          const isSelected = node.id === active.id
          return (
            <button
              key={node.id}
              ref={(el) => {
                tabRefs.current[idx] = el
              }}
              type="button"
              role="tab"
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setSelectedId(node.id)}
              onKeyDown={(event) => handleTabKeyDown(event, idx)}
              className={`group relative flex flex-col items-start justify-between border-b border-[var(--border-subtle)] p-5 text-left transition-colors last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0 ${
                isSelected ? 'bg-[var(--bg-elevated)]' : 'bg-[var(--bg-space)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="font-mono text-xs text-[var(--text-tertiary)]">{node.step}</span>
                <span
                  className={`h-2 w-2 rounded-full transition-colors ${
                    isSelected
                      ? 'bg-[var(--brand-emerald)]'
                      : 'bg-[var(--border-strong)] group-hover:bg-[var(--text-tertiary)]'
                  }`}
                  aria-hidden="true"
                />
              </div>

              <p className="mt-4 text-lg font-semibold leading-snug text-[var(--text-primary)]">{node.title}</p>
              <p className="mt-1.5 text-xs text-[var(--text-secondary)]">{node.layer}</p>

              {idx < nodes.length - 1 ? (
                <span
                  className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-tertiary)]"
                  aria-hidden="true"
                >
                  Next stage →
                </span>
              ) : (
                <span className="mt-4 font-mono text-[11px] text-[var(--brand-emerald)]">
                  Signed output
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div role="tabpanel" className="grid gap-6 p-6 md:grid-cols-[1.1fr_1.4fr] md:p-8">
        <div>
          <p className="text-xs font-medium text-[var(--brand-cyan)]">
            Stage {active.step} · {active.layer}
          </p>
          <h3 className="mt-2 text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">{active.title}</h3>
          <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">{active.summary}</p>
          <p className="mt-4 font-mono text-xs text-[var(--text-tertiary)]">Contract: {active.reference}</p>
        </div>

        <dl className="grid gap-px overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--border-default)] sm:grid-cols-3">
          <div className="bg-[var(--bg-elevated)] p-4">
            <dt className="text-xs text-[var(--text-tertiary)]">Inputs</dt>
            <dd className="mt-2 text-sm leading-relaxed text-[var(--text-primary)]">{active.inputs}</dd>
          </div>
          <div className="bg-[var(--bg-elevated)] p-4">
            <dt className="text-xs text-[var(--text-tertiary)]">Mechanism</dt>
            <dd className="mt-2 text-sm leading-relaxed text-[var(--text-primary)]">{active.mechanism}</dd>
          </div>
          <div className="bg-[var(--bg-elevated)] p-4">
            <dt className="text-xs text-[var(--text-tertiary)]">Output artifact</dt>
            <dd className="mt-2 text-sm leading-relaxed text-[var(--text-primary)]">{active.output}</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
