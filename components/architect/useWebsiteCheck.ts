'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { trackEvent } from '@/lib/analytics'
import type { Checked } from '@/lib/architect/website/report-text'
import type { StopReason, WebsiteEvent } from '@/lib/architect/website/run'

import { readEvents } from './readEvents'

const KEY = 'architect-website'

export type WebsiteProblem = StopReason | 'invalid' | 'closed' | 'slow-down' | 'lost'
export type Form = { address: string; task: string }
const BLANK: Form = { address: '', task: '' }

export function useWebsiteCheck() {
  const [form, setForm] = useState<Form>(BLANK)
  const [checked, setChecked] = useState<Checked | null>(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<WebsiteProblem | null>(null)
  const request = useRef<AbortController | null>(null)

  // Storage exists only in the browser, so a finished check is laid out after the first paint.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const saved = window.sessionStorage.getItem(KEY)
        if (saved) {
          const result = JSON.parse(saved) as Checked & { address?: string }
          // Older reports kept the final URL only, after any redirects.
          setForm({ address: result.address ?? result.pages[0]?.url ?? result.site, task: result.task })
          setChecked(result)
        }
      } catch {
        /* No storage: start with an empty form. */
      }
    })
    return () => {
      cancelAnimationFrame(frame)
      request.current?.abort()
    }
  }, [])

  const check = useCallback(async ({ address, task }: Form) => {
    if (busy) return
    const controller = new AbortController()
    request.current = controller
    let now: Checked = {
      site: '',
      task: task.trim(),
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
      pages: [],
      checks: [],
      report: null,
      offer: null,
    }
    setBusy(true)
    setProblem(null)
    setChecked(now)
    trackEvent('website_check_started')

    const stop = (reason: WebsiteProblem) => {
      setProblem(reason)
      setChecked(null)
      trackEvent('website_check_problem', { reason })
    }
    const keep = () => {
      setChecked(now)
      try {
        window.sessionStorage.setItem(KEY, JSON.stringify({ ...now, address }))
      } catch {
        /* The result stays on screen; it will not survive a reload. */
      }
      trackEvent('website_check_done', { written: Boolean(now.report) })
    }
    try {
      const response = await fetch('/api/architect/website', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address, task }),
        signal: controller.signal,
      })
      if (!response.ok || !response.body) {
        const byStatus: Record<number, WebsiteProblem> = { 400: 'invalid', 429: 'slow-down', 503: 'closed' }
        stop(byStatus[response.status] ?? 'lost')
        return
      }
      for await (const event of readEvents<WebsiteEvent>(response.body)) {
        if (event.type === 'page') now = { ...now, pages: [...now.pages, { url: event.url, note: event.note }] }
        else if (event.type === 'checked') now = { ...now, site: event.site, checks: event.checks }
        else if (event.type === 'report') now = { ...now, report: event.report, offer: event.offer }
        else if (event.type === 'stopped') return stop(event.reason)
        setChecked(now)
      }
      if (now.site) keep()
      else stop('lost')
    } catch {
      if (controller.signal.aborted) return
      // The facts are worth keeping even when the connection drops before the written part.
      if (now.site) keep()
      else stop('lost')
    } finally {
      if (request.current === controller) {
        request.current = null
        setBusy(false)
      }
    }
  }, [busy])

  const again = useCallback(() => {
    request.current?.abort()
    request.current = null
    setBusy(false)
    setChecked(null)
    try {
      window.sessionStorage.removeItem(KEY)
    } catch {
      /* Nothing was kept. */
    }
  }, [])

  return { form, setForm, checked, busy, problem, check, again }
}
