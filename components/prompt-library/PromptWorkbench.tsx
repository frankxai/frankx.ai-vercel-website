'use client'

import { useState } from 'react'

import { getPromptVariables, renderPrompt } from '@/lib/prompt-hub/template'
import { CopyButton } from './CopyButton'

type Variant = { label: string; body: string }
type Props = { body: string; variants: Variant[]; exampleInput?: string }

export function PromptWorkbench({ body, variants, exampleInput }: Props) {
  const [variantIndex, setVariantIndex] = useState(0)
  const [values, setValues] = useState<Record<string, string>>({})
  const template = variants[variantIndex - 1]?.body ?? body
  const variables = getPromptVariables(template)
  const prompt = renderPrompt(template, values)
  const openVariables = variables.filter((name) => !Object.hasOwn(values, name) || !values[name].trim())

  return (
    <div className="space-y-4">
      {(variables.length > 0 || variants.length > 0) && (
        <div className="space-y-5 rounded-2xl border border-slate-700 bg-slate-900/60 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-white">Customize this prompt</h2>
            {exampleInput && variables.includes('input') && (
              <button
                className="rounded-md border border-slate-600 px-3 py-2 text-sm text-emerald-200 hover:border-emerald-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
                type="button"
                onClick={() => setValues((current) => ({ ...current, input: exampleInput }))}
              >
                Load worked example
              </button>
            )}
          </div>
          {variants.length > 0 && (
            <label className="block max-w-xs text-sm font-medium text-slate-200">
              Model adaptation
              <select
                className="mt-2 block w-full rounded-md border border-slate-600 bg-slate-950 px-3 py-2 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400"
                value={variantIndex}
                onChange={(event) => setVariantIndex(Number(event.target.value))}
              >
                <option value={0}>Base pattern</option>
                {variants.map((variant, index) => (
                  <option key={variant.label} value={index + 1}>{variant.label}</option>
                ))}
              </select>
            </label>
          )}
          {variables.map((name) => (
            <label key={name} className="block text-sm font-medium text-slate-200">
              {name === 'input' ? 'Your input' : name.replace(/[_-]/g, ' ')}
              <textarea
                className="mt-2 block min-h-24 w-full resize-y rounded-md border border-slate-600 bg-slate-950 px-3 py-2 text-base text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400"
                value={Object.hasOwn(values, name) ? values[name] : ''}
                onChange={(event) => {
                  const value = event.target.value
                  setValues((current) => ({ ...current, [name]: value }))
                }}
                rows={3}
                spellCheck={false}
              />
            </label>
          ))}
          {variables.length > 0 && (
            <p className="text-sm text-slate-300">
              Your input stays in this browser tab until you copy and share it.
            </p>
          )}
        </div>
      )}

      <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-700 bg-slate-900/40">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 px-5 py-3">
          <span className="text-sm font-medium text-slate-200">
            {openVariables.length > 0 ? 'Prompt preview · placeholders remain' : 'Prompt preview'}
          </span>
          <CopyButton text={prompt} label={openVariables.length > 0 ? 'Copy template' : 'Copy prompt'} />
        </div>
        <pre className="whitespace-pre-wrap break-words p-5 font-mono text-[13px] leading-relaxed text-slate-200 sm:p-6">
          {prompt}
        </pre>
      </div>
    </div>
  )
}
