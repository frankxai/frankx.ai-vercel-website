'use client'

import { Check, Copy, Download, Printer } from 'lucide-react'
import { useState } from 'react'

import { trackEvent } from '@/lib/analytics'

import { QUIET } from './styles'

export const today = () =>
  new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

export function saveFile(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}

export function KeepIt({
  resource,
  file,
  markdown,
}: {
  resource: string
  file: string
  markdown: () => string
}) {
  const [copied, setCopied] = useState<'yes' | 'no' | null>(null)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(markdown())
      setCopied('yes')
      trackEvent('resource_kept', { resource, method: 'copy' })
    } catch {
      setCopied('no')
    }
  }
  const download = () => {
    saveFile(file, markdown())
    trackEvent('resource_kept', { resource, method: 'download' })
  }
  const print = () => {
    trackEvent('resource_kept', { resource, method: 'print' })
    window.print()
  }
  return (
    <div className="print:hidden">
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={copy} className={QUIET}>
          {copied === 'yes' ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
          Copy
        </button>
        <button type="button" onClick={download} className={QUIET}>
          <Download className="h-4 w-4" aria-hidden />
          Download
        </button>
        <button type="button" onClick={print} className={QUIET}>
          <Printer className="h-4 w-4" aria-hidden />
          Print
        </button>
      </div>
      <p role="status" className="mt-2 min-h-5 text-sm text-white/70">
        {copied === 'yes' ? 'Copied as Markdown.' : copied === 'no' ? 'Your browser blocked copying. Use Download.' : ''}
      </p>
    </div>
  )
}

/** A native radio group drawn as chips. Arrow keys and labels come from the browser. */
export function Choice<T extends string>({
  name,
  legend,
  hint,
  options,
  value,
  onChange,
}: {
  name: string
  legend: string
  hint?: string
  options: { id: T; label: string }[]
  value: T | undefined
  onChange: (id: T) => void
}) {
  return (
    <fieldset>
      <legend className="font-medium leading-6 text-white">{legend}</legend>
      {hint ? <p className="mt-1 text-sm leading-6 text-white/70">{hint}</p> : null}
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option.id} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              value={option.id}
              checked={value === option.id}
              onChange={() => onChange(option.id)}
              className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
            <span className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-4 text-sm font-medium text-white/85 transition-colors hover:border-white/35 peer-checked:border-[#e9d8b4] peer-checked:bg-[#e9d8b4] peer-checked:text-[#171915] peer-focus-visible:ring-2 peer-focus-visible:ring-[#e9d8b4] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-void motion-reduce:transition-none">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
