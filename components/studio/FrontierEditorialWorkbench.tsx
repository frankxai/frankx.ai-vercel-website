'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowRight, Check, Copy, Download, ShieldAlert, ShieldCheck } from 'lucide-react'
import { checkEditorialCraft } from '@/lib/studio/editorial-craft-checker'
import type { EditorialIssueRecord, FrontierSpokeRecord } from '@/lib/studio/editorial-state'

type StudioTab = 'composer' | 'visuals' | 'spokes'

const ASSET_TIERS = [
  {
    id: 'tier-1-live-ui',
    label: 'Tier 1 · Live Product Capture',
    ratio: '16:9 / 390px mobile',
    rule: 'Real DOM capture or interactive workbench — never fake email-client mockups.',
    defaultPrompt: 'Live Next.js workbench capture showing real anti-slop gate telemetry and canonical export controls.',
  },
  {
    id: 'tier-2-svg',
    label: 'Tier 2 · Code-Exact SVG Diagram',
    ratio: '920x220 vector',
    rule: 'Crisp accessible inline SVG schematics for architectures, data flows, and cost ledgers.',
    defaultPrompt: 'Obsidian grid SVG schematic connecting Signal Harvest -> Anti-Slop Lint -> Human Gate -> 6 Spokes.',
  },
  {
    id: 'tier-3-partner',
    label: 'Tier 3 · Official Partner Media',
    ratio: 'Source aspect',
    rule: 'Primary vendor docs, architecture charts, and release assets with explicit source attribution.',
    defaultPrompt: 'Primary release diagram or benchmark chart attributed directly to Anthropic, Cloudflare, or Vercel.',
  },
  {
    id: 'tier-4-art',
    label: 'Tier 4 · Native Art Direction (/hf-plan)',
    ratio: '16:9 editorial plate',
    rule: 'Antigravity native image / NanoBanana / Veo first; Higgsfield requires an approved /hf-plan cap.',
    defaultPrompt: 'Atmospheric obsidian editorial hero artwork with crisp architectural horizon lines and warm ember edge light.',
  },
] as const

const DEFAULT_DRAFT_BEATS = {
  horizonCut: `- Verified release shift across model routing and developer sandboxes.\n- What changes in practice this week, and what remains noise.`,
  deepIdea: `Document the core architecture decision, tradeoff, and verification boundary discovered during live shipping.`,
  theDrop: `One self-contained skill file, prompt spec, or script tested cleanly before publication.`,
  liveTelemetry: `Observed latency, token footprint, and build timings reported as measured snapshots without synthetic extrapolation.`,
}

function buildCanonicalMdx(params: {
  issueNum: number
  slug: string
  subject: string
  preview: string
  date: string
  theme: string
  body: string
}) {
  return `---
issue: ${params.issueNum}
slug: ${params.slug}
subject: ${JSON.stringify(params.subject)}
preview: ${JSON.stringify(params.preview)}
date: ${params.date}
theme: ${JSON.stringify(params.theme)}
status: draft
gateStatus: pending
author: Frank Riemer
---

${params.body.trim()}

---

_Disclosure: Researched and drafted by the FrankX agentic team, then reviewed and approved by Frank Riemer before send._
`
}

export default function FrontierEditorialWorkbench({
  issues,
  spokes,
}: {
  issues: EditorialIssueRecord[]
  spokes: FrontierSpokeRecord[]
}) {
  const maxIssue = issues.length ? Math.max(...issues.map((i) => i.issue)) : 9
  const nextIssueNum = maxIssue + 1

  const [tab, setTab] = useState<StudioTab>('composer')
  const [selectedIssueKey, setSelectedIssueKey] = useState<string>(String(nextIssueNum))
  const [subject, setSubject] = useState(`Issue ${nextIssueNum}: Frontier Intelligence`)
  const [preview, setPreview] = useState(
    'Frontier AI shifts, one system teardown, one runnable artifact, and field receipts.',
  )
  const [theme, setTheme] = useState('AI architecture, agent workflows, and creative leverage')
  const [date, setDate] = useState('2026-12-11')
  const [beat1, setBeat1] = useState(DEFAULT_DRAFT_BEATS.horizonCut)
  const [beat2, setBeat2] = useState(DEFAULT_DRAFT_BEATS.deepIdea)
  const [beat3, setBeat3] = useState(DEFAULT_DRAFT_BEATS.theDrop)
  const [beat4, setBeat4] = useState(DEFAULT_DRAFT_BEATS.liveTelemetry)
  const [rawModeBody, setRawModeBody] = useState<string | null>(null)
  // The slug a loaded issue is already published under. Null means a new draft.
  const [loadedSlug, setLoadedSlug] = useState<string | null>(null)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const [assetTierId, setAssetTierId] = useState<string>(ASSET_TIERS[1].id)
  const [assetSubject, setAssetSubject] = useState<string>(ASSET_TIERS[1].defaultPrompt)
  const [paletteLock, setPaletteLock] = useState('#0a0a0b obsidian canvas, #ededed ink, #202020 hairlines, #f34e3f accent')

  const activeIssueNum = Number(selectedIssueKey) || nextIssueNum
  // A loaded issue keeps the slug it was published under; only a new draft has one
  // generated. The archive route builds from stored slugs with dynamicParams = false,
  // so regenerating a slug from the subject would 404 a working URL.
  const slug = useMemo(() => {
    if (loadedSlug) return loadedSlug
    const clean = subject
      .toLowerCase()
      .replace(/^issue\s+\d+:\s*/i, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
    return `issue-${activeIssueNum}-${clean || 'frontier-intelligence'}`
  }, [loadedSlug, activeIssueNum, subject])

  const composedBody = useMemo(() => {
    if (rawModeBody !== null) return rawModeBody
    return [
      '## 01 · The Horizon Cut',
      beat1.trim(),
      '## 02 · The Deep Idea',
      beat2.trim(),
      '## 03 · The Drop',
      beat3.trim(),
      '## 04 · Live Telemetry',
      beat4.trim(),
    ].join('\n\n')
  }, [beat1, beat2, beat3, beat4, rawModeBody])

  const canonicalMdx = useMemo(
    () =>
      buildCanonicalMdx({
        issueNum: activeIssueNum,
        slug,
        subject,
        preview,
        date,
        theme,
        body: composedBody,
      }),
    [activeIssueNum, slug, subject, preview, date, theme, composedBody],
  )

  const craftReport = useMemo(
    () => checkEditorialCraft(composedBody, { negationThreshold: 1, subject, preview }),
    [composedBody, subject, preview],
  )

  const activeTier = ASSET_TIERS.find((t) => t.id === assetTierId) ?? ASSET_TIERS[0]
  const compiledAssetPacket = useMemo(
    () =>
      JSON.stringify(
        {
          issue: activeIssueNum,
          tier: activeTier.id,
          aspectRatio: activeTier.ratio,
          subject: assetSubject,
          paletteLock,
          negativeConstraints: [
            'No synthetic glow blobs or fake email chrome',
            'No unverified numbers rendered inside baked raster pixels',
            'No Higgsfield execution without approved /hf-plan credit cap',
          ],
          humanGateRequired: activeTier.id === 'tier-4-art',
        },
        null,
        2,
      ),
    [activeIssueNum, activeTier, assetSubject, paletteLock],
  )

  const handleLoadIssue = (key: string) => {
    setSelectedIssueKey(key)
    if (key === String(nextIssueNum)) {
      setRawModeBody(null)
      setLoadedSlug(null)
      setSubject(`Issue ${nextIssueNum}: Frontier Intelligence`)
      setPreview('Frontier AI shifts, one system teardown, one runnable artifact, and field receipts.')
      setTheme('AI architecture, agent workflows, and creative leverage')
      setDate('2026-12-11')
      setBeat1(DEFAULT_DRAFT_BEATS.horizonCut)
      setBeat2(DEFAULT_DRAFT_BEATS.deepIdea)
      setBeat3(DEFAULT_DRAFT_BEATS.theDrop)
      setBeat4(DEFAULT_DRAFT_BEATS.liveTelemetry)
      return
    }
    const found = issues.find((i) => String(i.issue) === key)
    if (!found) return
    setSubject(found.subject)
    setPreview(found.preview)
    setTheme(found.theme)
    setDate(found.date || '2026-12-07')
    setLoadedSlug(found.slug || null)
    setRawModeBody(found.body)
  }

  const copyText = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedKey(label)
      setTimeout(() => setCopiedKey(null), 1800)
    } catch {
      setCopiedKey(null)
    }
  }

  const downloadMdx = () => {
    const blob = new Blob([canonicalMdx], { type: 'text/mdx;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `issue-${activeIssueNum}.mdx`
    link.click()
    URL.revokeObjectURL(url)
  }

  const tabClass = (t: StudioTab) =>
    `min-h-[44px] border px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed] ${
      tab === t
        ? 'border-[#ededed] bg-[#ededed] text-[#0a0a0b]'
        : 'border-[#343434] bg-[#0e0e0e] text-[#a9a9a9] hover:border-[#ededed] hover:text-[#ededed]'
    }`

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 pt-28 sm:pt-32">
      {/* Header */}
      <header className="border-b border-[#202020] pb-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#f34e3f]">
            Frontier Editorial Workbench · Internal Studio
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/command-center"
              className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs text-[#a9a9a9] underline decoration-[#343434] underline-offset-8 hover:text-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
            >
              Executive Desk
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/newsletter"
              className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs text-[#a9a9a9] underline decoration-[#343434] underline-offset-8 hover:text-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
            >
              Public /newsletter
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <h1 className="mt-4 max-w-3xl text-balance text-3xl font-medium tracking-[-0.03em] text-[#ededed] sm:text-5xl">
          Compose cleanly. Gate anti-slop live. Export canonical MDX.
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#a9a9a9] sm:text-base">
          Grounded directly in your on-disk issue archive ({issues.length} editions detected in{' '}
          <code className="font-mono text-xs text-[#ededed]">content/newsletters/issues</code>). Zero
          autonomous sends: every draft exports with{' '}
          <code className="font-mono text-xs text-[#ededed]">status: draft</code> for explicit review.
        </p>

        {/* Tabs */}
        <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Editorial studio views">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'composer'}
            onClick={() => setTab('composer')}
            className={tabClass('composer')}
          >
            01 · 4-Beat Composer &amp; Lint
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'visuals'}
            onClick={() => setTab('visuals')}
            className={tabClass('visuals')}
          >
            02 · 4-Tier Visual Briefs
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'spokes'}
            onClick={() => setTab('spokes')}
            className={tabClass('spokes')}
          >
            03 · 6-Spoke Distribution Map
          </button>
        </div>
      </header>

      {/* TAB 1: Composer + Live 4-Gate Anti-Slop Checker */}
      {tab === 'composer' && (
        <section className="mt-10 grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="space-y-6">
            {/* Issue picker & frontmatter */}
            <div className="grid gap-4 border border-[#202020] bg-[#0e0e0e] p-5 sm:grid-cols-2">
              <label className="block">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#909090]">
                  Issue Source
                </span>
                <select
                  value={selectedIssueKey}
                  onChange={(e) => handleLoadIssue(e.target.value)}
                  className="mt-2 min-h-[44px] w-full border border-[#343434] bg-[#0a0a0b] px-3 text-sm text-[#ededed] focus:border-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
                >
                  <option value={String(nextIssueNum)}>
                    New Issue {nextIssueNum} (Next Draft)
                  </option>
                  {issues.map((i) => (
                    <option key={i.issue} value={String(i.issue)}>
                      Issue {i.issue} ({i.status}) — {i.subject.slice(0, 42)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#909090]">
                  Target Date
                </span>
                <input
                  type="text"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-2 min-h-[44px] w-full border border-[#343434] bg-[#0a0a0b] px-3 text-sm text-[#ededed] focus:border-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-[#909090]">
                  <span>Subject Line</span>
                  <span className={subject.length > 72 ? 'text-[#f34e3f]' : 'text-[#606060]'}>
                    {subject.length} / 72 chars
                  </span>
                </span>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-2 min-h-[44px] w-full border border-[#343434] bg-[#0a0a0b] px-3 text-sm text-[#ededed] focus:border-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-[#909090]">
                  <span>Inbox Preview Preheader</span>
                  <span className={preview.length > 140 ? 'text-[#f34e3f]' : 'text-[#606060]'}>
                    {preview.length} / 140 chars
                  </span>
                </span>
                <input
                  type="text"
                  value={preview}
                  onChange={(e) => setPreview(e.target.value)}
                  className="mt-2 min-h-[44px] w-full border border-[#343434] bg-[#0a0a0b] px-3 text-sm text-[#ededed] focus:border-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#909090]">
                  Edition Theme
                </span>
                <input
                  type="text"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  className="mt-2 min-h-[44px] w-full border border-[#343434] bg-[#0a0a0b] px-3 text-sm text-[#ededed] focus:border-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
                />
              </label>
            </div>

            {/* Body editor (4 beats or raw body when inspecting existing issue) */}
            {rawModeBody !== null ? (
              <div className="border border-[#202020] bg-[#0e0e0e] p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#ededed]">
                    Loaded Issue Body (MDX)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const hasUnsaved = Boolean(rawModeBody && rawModeBody.trim())
                      if (
                        hasUnsaved &&
                        !window.confirm(
                          'Switch to 4-Beat Mode? The loaded body and anything you typed here will be discarded.',
                        )
                      ) {
                        return
                      }
                      setRawModeBody(null)
                    }}
                    className="min-h-[44px] border border-[#343434] px-3 py-1.5 font-mono text-xs text-[#a9a9a9] hover:border-[#ededed] hover:text-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
                  >
                    Switch to 4-Beat Mode
                  </button>
                </div>
                <textarea
                  aria-label="Loaded issue markdown body"
                  rows={16}
                  value={rawModeBody}
                  onChange={(e) => setRawModeBody(e.target.value)}
                  className="mt-3 w-full border border-[#343434] bg-[#0a0a0b] p-3 font-mono text-xs leading-relaxed text-[#ededed] focus:border-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
                />
              </div>
            ) : (
              <div className="space-y-4">
                {[
                  { id: 'b1', label: 'Beat 01 · The Horizon Cut (Frontier AI Shifts)', val: beat1, set: setBeat1 },
                  { id: 'b2', label: 'Beat 02 · The Deep Idea (Architecture Teardown)', val: beat2, set: setBeat2 },
                  { id: 'b3', label: 'Beat 03 · The Drop (Runnable Skill / Workflow)', val: beat3, set: setBeat3 },
                  { id: 'b4', label: 'Beat 04 · Live Telemetry (Real Cost & Latency Receipts)', val: beat4, set: setBeat4 },
                ].map((beat) => (
                  <label key={beat.id} className="block border border-[#202020] bg-[#0e0e0e] p-5">
                    <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#f34e3f]">
                      {beat.label}
                    </span>
                    <textarea
                      rows={4}
                      value={beat.val}
                      onChange={(e) => beat.set(e.target.value)}
                      className="mt-3 w-full border border-[#343434] bg-[#0a0a0b] p-3 text-sm leading-relaxed text-[#ededed] focus:border-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
                    />
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Right column: Anti-Slop Gate & Export */}
          <aside className="space-y-6">
            <div className="border border-[#343434] bg-[#0e0e0e] p-5">
              <div className="flex items-center justify-between border-b border-[#202020] pb-4">
                <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#ededed]">
                  4-Gate Anti-Slop Telemetry
                </span>
                {craftReport.pass ? (
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    PASS
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#f34e3f]">
                    <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                    HOLD ({craftReport.errorCount})
                  </span>
                )}
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3 border-b border-[#202020] pb-4 font-mono text-xs">
                <div>
                  <dt className="text-[#606060]">Contrasts (, not / rather)</dt>
                  <dd className={craftReport.negationCount > 1 ? 'mt-1 text-[#f34e3f]' : 'mt-1 text-[#ededed]'}>
                    {craftReport.negationCount} / 1 max
                  </dd>
                </div>
                <div>
                  <dt className="text-[#606060]">Warnings</dt>
                  <dd className="mt-1 text-[#ededed]">{craftReport.warningCount}</dd>
                </div>
              </dl>

              {craftReport.findings.length === 0 ? (
                <p className="mt-4 text-sm text-[#a9a9a9]">
                  Zero structural AI tells, zero defensive disclaimers, zero stale Oracle claims, and zero
                  hardcoded vanity counters detected.
                </p>
              ) : (
                <ul className="mt-4 space-y-2.5 text-xs">
                  {craftReport.findings.map((f, idx) => (
                    <li
                      key={`${f.id}-${idx}`}
                      className="border border-[#343434] bg-[#0a0a0b] p-3"
                    >
                      <span
                        className={`font-mono uppercase ${
                          f.severity === 'error' ? 'text-[#f34e3f]' : 'text-amber-400'
                        }`}
                      >
                        [{f.category}]
                      </span>
                      <p className="mt-1 text-[#ededed]">{f.message}</p>
                      {f.excerpt && (
                        <p className="mt-1 font-mono text-[11px] text-[#606060]">{f.excerpt}</p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border border-[#202020] bg-[#0e0e0e] p-5">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#909090]">
                Canonical Output · issue-{activeIssueNum}.mdx
              </p>
              <p className="mt-2 font-mono text-[11px] text-[#606060]">slug: {slug}</p>

              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => copyText('mdx', canonicalMdx)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 bg-[#ededed] px-4 py-2.5 text-sm font-medium text-[#0a0a0b] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
                >
                  {copiedKey === 'mdx' ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Copied Canonical MDX
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      Copy Canonical MDX
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={downloadMdx}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#343434] bg-[#141416] px-4 py-2.5 text-sm font-medium text-[#ededed] transition-colors hover:border-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download issue-{activeIssueNum}.mdx
                </button>
              </div>
            </div>
          </aside>
        </section>
      )}

      {/* TAB 2: 4-Tier Visual & Diagram Brief Builder */}
      {tab === 'visuals' && (
        <section className="mt-10 grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#909090]">
              Select Visual Tier Before Generating Any Media
            </p>
            <div className="space-y-3">
              {ASSET_TIERS.map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => {
                    setAssetTierId(tier.id)
                    setAssetSubject(tier.defaultPrompt)
                  }}
                  className={`block min-h-[44px] w-full border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed] ${
                    assetTierId === tier.id
                      ? 'border-[#ededed] bg-[#141416]'
                      : 'border-[#202020] bg-[#0e0e0e] hover:border-[#343434]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[#ededed]">{tier.label}</span>
                    <span className="font-mono text-[11px] text-[#f34e3f]">{tier.ratio}</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#a9a9a9]">{tier.rule}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 border border-[#202020] bg-[#0e0e0e] p-5">
            <label className="block">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#909090]">
                Visual Subject &amp; Mechanical Job
              </span>
              <textarea
                rows={4}
                value={assetSubject}
                onChange={(e) => setAssetSubject(e.target.value)}
                className="mt-2 w-full border border-[#343434] bg-[#0a0a0b] p-3 text-sm text-[#ededed] focus:border-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
              />
            </label>

            <label className="block">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#909090]">
                Palette &amp; Style Lock
              </span>
              <input
                type="text"
                value={paletteLock}
                onChange={(e) => setPaletteLock(e.target.value)}
                className="mt-2 min-h-[44px] w-full border border-[#343434] bg-[#0a0a0b] px-3 text-sm text-[#ededed] focus:border-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
              />
            </label>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#909090]">
                Compiled Asset Packet
              </p>
              <pre className="mt-2 overflow-x-auto border border-[#202020] bg-[#0a0a0b] p-4 font-mono text-xs leading-relaxed text-[#a9a9a9]">
                {compiledAssetPacket}
              </pre>
            </div>

            <button
              type="button"
              onClick={() => copyText('asset', compiledAssetPacket)}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#ededed] px-4 py-2.5 text-sm font-medium text-[#0a0a0b] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
            >
              {copiedKey === 'asset' ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Copied Asset Packet
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Copy Asset Brief JSON
                </>
              )}
            </button>
          </div>
        </section>
      )}

      {/* TAB 3: 6-Spoke Distribution Map */}
      {tab === 'spokes' && (
        <section className="mt-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#202020] pb-4">
            <h2 className="text-xl font-medium text-[#ededed]">
              6-Spoke Estate Distribution · Issue {activeIssueNum}
            </h2>
            <span className="font-mono text-xs text-[#f34e3f]">
              All spokes stage drafts only · explicit human send gate
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {spokes.map((spoke) => (
              <article
                key={`${spoke.brand}-${spoke.publication}`}
                className="flex flex-col justify-between border border-[#202020] bg-[#0e0e0e] p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#f34e3f]">
                      {spoke.brand}
                    </span>
                    <span className="font-mono text-[11px] text-[#606060]">{spoke.cadence}</span>
                  </div>
                  <h3 className="mt-3 text-lg font-medium text-[#ededed]">{spoke.publication}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#a9a9a9]">{spoke.role}</p>
                </div>
                <p className="mt-5 border-t border-[#202020] pt-3 font-mono text-[11px] text-[#909090]">
                  Surface: {spoke.route} · Mode: Draft-Only
                </p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
