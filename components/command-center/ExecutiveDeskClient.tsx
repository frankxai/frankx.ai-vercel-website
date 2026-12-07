'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowRight, CheckSquare, Plus, RotateCcw, Square } from 'lucide-react'
import EstatePipelineDiagram from './EstatePipelineDiagram'
import type {
  EditorialIssueRecord,
  FrontierBlueprintRecord,
  FrontierSpokeRecord,
} from '@/lib/studio/editorial-state'

export interface ExecutiveInitiativeRow {
  slug: string
  title: string
  subtitle: string
  track: string
  status: string
  priority: string
  progress: number
  leadAgent: string
  lastUpdated: string
  doneTasks: number
  totalTasks: number
}

interface RitualItem {
  id: string
  text: string
  done: boolean
}

const DEFAULT_RITUALS: RitualItem[] = [
  { id: 'r1', text: 'Monday: Inspect Weekly Signal Brief from Frontier 01 Harvester', done: false },
  { id: 'r2', text: 'Wednesday: Package Beat 02 Deep Idea + Beat 03 Runnable Skill', done: false },
  { id: 'r3', text: 'Thursday: Run /content-studio 4-Gate Anti-Slop check before PR review', done: false },
  { id: 'r4', text: 'Friday 11:00 CET: Review staged Frontier Intelligence MDX before Resend send', done: false },
  { id: 'r5', text: 'Post-send: Generate 6-spoke draft bundle (Frontier 04) + update SIS Vault', done: false },
]

const RITUAL_STORAGE_ID = 'frankx.executive.rituals'

export default function ExecutiveDeskClient({
  issues,
  initiatives,
  blueprints,
  spokes,
  lockedWebhooksCount,
}: {
  issues: EditorialIssueRecord[]
  initiatives: ExecutiveInitiativeRow[]
  blueprints: FrontierBlueprintRecord[]
  spokes: FrontierSpokeRecord[]
  lockedWebhooksCount: number
}) {
  const [trackFilter, setTrackFilter] = useState<string>('all')
  const [rituals, setRituals] = useState<RitualItem[]>(DEFAULT_RITUALS)
  const [newRitualText, setNewRitualText] = useState('')

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(RITUAL_STORAGE_ID)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setRituals(parsed)
        }
      }
    } catch {
      // Ignore storage errors in private browsing modes
    }
  }, [])

  const persistRituals = (next: RitualItem[]) => {
    setRituals(next)
    try {
      window.localStorage.setItem(RITUAL_STORAGE_ID, JSON.stringify(next))
    } catch {
      // Ignore storage quota errors
    }
  }

  const toggleRitual = (id: string) => {
    persistRituals(rituals.map((r) => (r.id === id ? { ...r, done: !r.done } : r)))
  }

  const addRitual = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = newRitualText.trim()
    if (!clean) return
    persistRituals([...rituals, { id: `r-${Date.now()}`, text: clean, done: false }])
    setNewRitualText('')
  }

  const resetRituals = () => {
    persistRituals(DEFAULT_RITUALS)
  }

  const filteredInitiatives =
    trackFilter === 'all' ? initiatives : initiatives.filter((i) => i.track === trackFilter)

  const latestIssue = issues[0]
  const inProgressCount = initiatives.filter((i) => i.status === 'in-progress').length
  const shippedCount = initiatives.filter((i) => i.status === 'shipped').length
  const totalTasks = initiatives.reduce((s, i) => s + i.totalTasks, 0)
  const doneTasks = initiatives.reduce((s, i) => s + i.doneTasks, 0)

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 pt-28 sm:pt-32">
      {/* Header */}
      <header className="border-b border-[#202020] pb-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#f34e3f]">
            FrankX Executive Desk · Private Control Surface
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/content-studio"
              className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs text-[#ededed] underline decoration-[#343434] underline-offset-8 hover:decoration-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
            >
              Open Editorial Workbench
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/plan"
              className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs text-[#a9a9a9] underline decoration-[#343434] underline-offset-8 hover:text-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
            >
              Full Strategic Plan
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <h1 className="mt-4 max-w-3xl text-balance text-3xl font-medium tracking-[-0.03em] text-[#ededed] sm:text-5xl">
          Editorial velocity, n8n blueprints, and strategic initiatives in one desk.
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#a9a9a9] sm:text-base">
          Every figure below comes directly from committed repo files. Live infrastructure probes run
          on your local Observatory (<code className="font-mono text-xs text-[#ededed]">127.0.0.1:4321</code>)
          rather than synthetic dashboard mocks.
        </p>

        {/* Grounded telemetry cards */}
        <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="border border-[#202020] bg-[#0e0e0e] p-4">
            <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#909090]">
              Newsletter Issues on Disk
            </dt>
            <dd className="mt-2 text-2xl font-medium text-[#ededed]">{issues.length}</dd>
            <p className="mt-1 font-mono text-[11px] text-[#606060]">
              Latest: {latestIssue ? `#${latestIssue.issue} (${latestIssue.status})` : 'None'}
            </p>
          </div>
          <div className="border border-[#202020] bg-[#0e0e0e] p-4">
            <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#909090]">
              Tracked Initiatives
            </dt>
            <dd className="mt-2 text-2xl font-medium text-[#ededed]">
              {inProgressCount} active · {shippedCount} shipped
            </dd>
            <p className="mt-1 font-mono text-[11px] text-[#606060]">
              {doneTasks} / {totalTasks} recorded tasks complete
            </p>
          </div>
          <div className="border border-[#202020] bg-[#0e0e0e] p-4">
            <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#909090]">
              n8n Frontier Blueprints
            </dt>
            <dd className="mt-2 text-2xl font-medium text-[#ededed]">{blueprints.length} staged</dd>
            <p className="mt-1 font-mono text-[11px] text-[#f34e3f]">
              active=false · {lockedWebhooksCount} AA-005 locks kept
            </p>
          </div>
          <div className="border border-[#202020] bg-[#0e0e0e] p-4">
            <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#909090]">
              Connected Spokes
            </dt>
            <dd className="mt-2 text-2xl font-medium text-[#ededed]">{spokes.length} properties</dd>
            <p className="mt-1 font-mono text-[11px] text-[#606060]">
              Draft-only cross-brand fanout
            </p>
          </div>
        </dl>
      </header>

      {/* Architecture Schematic */}
      <section className="mt-10">
        <EstatePipelineDiagram />
      </section>

      {/* Editorial Queue + Rituals */}
      <section className="mt-12 grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-medium text-[#ededed]">Newsletter Edition Queue</h2>
            <Link
              href="/content-studio"
              className="font-mono text-xs text-[#f34e3f] underline decoration-[#343434] underline-offset-4 hover:decoration-[#f34e3f]"
            >
              Compose Next Edition →
            </Link>
          </div>

          <div className="divide-y divide-[#202020] border border-[#202020] bg-[#0e0e0e]">
            {issues.slice(0, 6).map((item) => (
              <div key={item.issue} className="grid gap-3 p-4 sm:grid-cols-[72px_1fr_140px] sm:items-center">
                <span className="font-mono text-xs text-[#f34e3f]">ISS-{item.issue}</span>
                <div>
                  <p className="text-sm font-medium text-[#ededed]">{item.subject}</p>
                  <p className="mt-1 font-mono text-[11px] text-[#606060]">
                    {item.date || 'Unscheduled'} · {item.slug}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 sm:justify-end">
                  <span className="border border-[#343434] px-2 py-0.5 font-mono text-[10px] uppercase text-[#a9a9a9]">
                    {item.status}
                  </span>
                  <span className="border border-[#343434] px-2 py-0.5 font-mono text-[10px] uppercase text-[#ededed]">
                    gate:{item.gateStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Local Daily / Weekly Ritual Checklist */}
        <div className="border border-[#202020] bg-[#0e0e0e] p-5">
          <div className="flex items-center justify-between border-b border-[#202020] pb-3">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#ededed]">
              Founder Weekly Cadence
            </h2>
            <button
              type="button"
              onClick={resetRituals}
              aria-label="Reset weekly checklist"
              className="inline-flex min-h-[44px] items-center gap-1 px-2 font-mono text-[11px] text-[#606060] hover:text-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>

          <ul className="mt-3 space-y-1">
            {rituals.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => toggleRitual(r.id)}
                  className="flex min-h-[44px] w-full items-start gap-2.5 py-2 text-left text-xs leading-relaxed text-[#a9a9a9] hover:text-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
                >
                  {r.done ? (
                    <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#606060]" aria-hidden="true" />
                  )}
                  <span className={r.done ? 'line-through text-[#606060]' : ''}>{r.text}</span>
                </button>
              </li>
            ))}
          </ul>

          <form onSubmit={addRitual} className="mt-4 flex gap-2 border-t border-[#202020] pt-4">
            <input
              type="text"
              value={newRitualText}
              onChange={(e) => setNewRitualText(e.target.value)}
              aria-label="Add cadence checkpoint"
              placeholder="Add checkpoint..."
              className="min-h-[44px] min-w-0 flex-1 border border-[#343434] bg-[#0a0a0b] px-3 text-xs text-[#ededed] placeholder-[#606060] focus:border-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
            />
            <button
              type="submit"
              aria-label="Add checkpoint"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#343434] bg-[#141416] text-[#ededed] hover:border-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </section>

      {/* n8n Blueprints & Security Matrix */}
      <section className="mt-14">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-medium text-[#ededed]">
            n8n Automation Blueprints (Import-Ready · Active=False)
          </h2>
          <span className="font-mono text-xs text-[#909090]">
            SSOT: Starlight-Intelligence-System/workflows/n8n/
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {blueprints.map((bp) => (
            <article key={bp.id} className="border border-[#202020] bg-[#0e0e0e] p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase text-[#f34e3f]">
                  {bp.deliveryMode} · active=false
                </span>
                <span className="font-mono text-[11px] text-[#606060]">{bp.trigger}</span>
              </div>
              <h3 className="mt-2 text-base font-medium text-[#ededed]">{bp.name}</h3>
              <p className="mt-2 font-mono text-[11px] text-[#a9a9a9]">{bp.file}</p>
              <p className="mt-3 text-xs leading-relaxed text-[#a9a9a9]">
                Auth: <code className="text-[#ededed]">{bp.authMode}</code>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#909090]">Gate: {bp.humanGate}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Strategic Initiatives Filterable Ledger */}
      <section className="mt-14">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-medium text-[#ededed]">Strategic Initiative Registry</h2>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter initiatives by track">
            {['all', 'content', 'product', 'distribution', 'technical', 'creative'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTrackFilter(t)}
                className={`min-h-[44px] border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed] ${
                  trackFilter === t
                    ? 'border-[#ededed] bg-[#ededed] text-[#0a0a0b]'
                    : 'border-[#343434] bg-[#0e0e0e] text-[#a9a9a9] hover:border-[#ededed]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredInitiatives.map((init) => (
            <Link
              key={init.slug}
              href={`/plan/${init.slug}`}
              className="group flex flex-col justify-between border border-[#202020] bg-[#0e0e0e] p-5 transition-colors hover:border-[#343434] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase text-[#909090]">
                  <span>{init.track}</span>
                  <span className="text-[#f34e3f]">{init.status}</span>
                </div>
                <h3 className="mt-2 text-base font-medium text-[#ededed] group-hover:text-white">
                  {init.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#a9a9a9]">{init.subtitle}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#202020] pt-3 font-mono text-[11px] text-[#606060]">
                <span>{init.leadAgent}</span>
                <span>
                  {init.doneTasks}/{init.totalTasks} tasks ({init.progress}%)
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
