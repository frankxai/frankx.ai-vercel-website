'use client'

import { ArrowRight, Download } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type FormEvent } from 'react'

import { trackEvent } from '@/lib/analytics'
import { intakeText, saveIntake } from '@/lib/architect/intake'
import { STARTER_KIT_PATH, TEAM_WORKING_STYLE, WEEK_STARTERS } from '@/lib/muse/facts'

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-void'

/** Hands the visitor's week to the existing AI Architect. Nothing is sent from this page. */
export function TeamBrief() {
  const router = useRouter()
  const [week, setWeek] = useState('')
  const [blocked, setBlocked] = useState(false)
  const weekBox = useRef<HTMLTextAreaElement>(null)
  const copyBox = useRef<HTMLTextAreaElement>(null)
  const intake = { week: week.trim(), work: TEAM_WORKING_STYLE }

  useEffect(() => {
    if (!blocked) return
    copyBox.current?.focus()
    copyBox.current?.select()
  }, [blocked])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!intake.week) return
    if (!saveIntake(intake)) {
      setBlocked(true)
      return
    }
    trackEvent('muse_blueprint_started')
    router.push('/architect')
  }

  return (
    <form onSubmit={submit}>
      <label htmlFor="muse-week" className="block font-display text-2xl font-semibold text-white">
        What eats your week?
      </label>
      <textarea
        ref={weekBox}
        id="muse-week"
        name="week"
        required
        rows={4}
        maxLength={1000}
        value={week}
        onChange={event => setWeek(event.target.value)}
        placeholder="One job, in your own words"
        className={`mt-4 block w-full resize-y rounded-3xl border border-white/15 bg-white/[0.05] px-5 py-4 text-base leading-7 text-white placeholder:text-white/50 ${FOCUS}`}
      />
      <ul className="mt-3 flex flex-wrap gap-2">
        {WEEK_STARTERS.map(starter => (
          <li key={starter}>
            <button
              type="button"
              onClick={() => {
                setWeek(starter)
                weekBox.current?.focus()
              }}
              className={`min-h-11 rounded-full border border-white/15 px-4 py-2 text-left text-sm text-white/80 transition-colors hover:border-white/40 hover:text-white motion-reduce:transition-none ${FOCUS}`}
            >
              {starter}
            </button>
          </li>
        ))}
      </ul>
      <button
        type="submit"
        className={`mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-emerald-400 px-7 text-base font-semibold text-black transition-colors hover:bg-emerald-300 motion-reduce:transition-none ${FOCUS}`}
      >
        Take it to the AI Architect
        <ArrowRight className="h-4 w-4" aria-hidden />
      </button>
      <p className="mt-3 text-sm leading-6 text-white/65">
        Your words stay in this browser tab until you press send on the next page. The blueprint is free.
      </p>
      {blocked ? (
        <div className="mt-6">
          <label htmlFor="muse-copy" className="block text-base leading-7 text-white">
            Your browser blocked the handover. Copy this text and paste it on the next page.
          </label>
          <textarea
            ref={copyBox}
            id="muse-copy"
            readOnly
            rows={6}
            value={intakeText(JSON.stringify(intake))}
            className={`mt-3 block w-full resize-y rounded-3xl border border-white/15 bg-white/[0.05] px-5 py-4 text-base leading-7 text-white ${FOCUS}`}
          />
          <a
            href="/architect"
            target="_blank"
            rel="noopener"
            className={`mt-3 inline-flex min-h-11 items-center rounded-full border border-white/20 px-5 text-sm font-semibold text-white transition-colors hover:border-white/45 motion-reduce:transition-none ${FOCUS}`}
          >
            Open the AI Architect in a new tab
          </a>
        </div>
      ) : null}
    </form>
  )
}

export function KitDownload() {
  return (
    <a
      href={STARTER_KIT_PATH}
      download
      onClick={() => trackEvent('muse_kit_downloaded')}
      className={`inline-flex min-h-12 items-center gap-2 rounded-full border border-white/20 px-6 text-sm font-semibold text-white transition-colors hover:border-white/45 motion-reduce:transition-none ${FOCUS}`}
    >
      <Download className="h-4 w-4" aria-hidden />
      Download the starter kit
    </a>
  )
}
