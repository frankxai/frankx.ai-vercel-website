import Link from 'next/link'
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Compass,
  FolderKanban,
  HeartHandshake,
  Layers3,
  Map,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'

import { anaLinks } from '@/data/ana-collaboration'
import {
  anaHermesEducationMeta,
  firstFifteenMinutes,
  flowMap,
  ladderSteps,
  promptCards,
  scaleWithoutOverwhelm,
  systemAndSopsPath,
  toolRoles,
} from '@/data/ana-hermes-education'
import {
  architectureLayers,
  contentPlacement,
  designResearchPrinciples,
  explainToAna,
  surfaces,
} from '@/data/ana-surface-architecture'
import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  title: anaHermesEducationMeta.title,
  description: anaHermesEducationMeta.description,
  path: anaHermesEducationMeta.path,
  noindex: true,
})

export default function AnaHermesAgentEducationPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-ana-obsidian text-ana-cream">
      {/* Hero */}
      <section className="relative isolate overflow-hidden px-5 pb-16 pt-28 sm:px-8 md:pb-24 md:pt-36 lg:px-12">
        <div className="absolute inset-0 -z-20 bg-ana-aurora" />
        <div className="absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-ana-gold/55 to-transparent" />

        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.12fr_0.88fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-ana-gold/25 bg-ana-gold/[0.09] px-4 py-2 text-xs font-semibold tracking-[0.08em] text-ana-cream">
              <HeartHandshake className="h-4 w-4" aria-hidden="true" />
              Ana × FrankX · Simple start · Deeper when ready
            </div>

            <h1 className="mt-6 max-w-4xl text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-5xl md:text-6xl">
              Run your HR agency with calm AI help—without losing the human center.
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-ana-cream/70 md:text-xl">
              You already know how to find talent, care for teams, and design growth and retreats.
              This guide shows a gentle ladder: where Google Drive stays, when to open Hermes Agent,
              when Codex plugins help, and how to scale only after the basics feel boring.
            </p>
            <p className="mt-4 max-w-2xl border-l border-ana-gold/35 pl-4 text-sm leading-6 text-ana-cream/70">
              Para Ana: no necesitas convertirte en ingeniera. Mantienes el juicio humano. Los
              asistentes preparan, ordenan y revisan. Tú apruebas lo que importa.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href="#architecture"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ana-cream px-6 py-3 text-sm font-semibold text-ana-obsidian transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ana-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ana-obsidian"
              >
                See the map
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#ladder"
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/15 bg-white/[0.045] px-6 py-3 text-sm font-semibold text-ana-cream/80 transition hover:border-white/35 hover:text-ana-cream"
              >
                Start with the ladder
              </a>
              <Link
                href={anaLinks.friendPage}
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/15 bg-white/[0.045] px-6 py-3 text-sm font-semibold text-ana-cream/80 transition hover:border-white/35 hover:text-ana-cream"
              >
                Back to collaboration hub
              </Link>
              <Link
                href={anaLinks.teamPlan}
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/15 bg-white/[0.045] px-6 py-3 text-sm font-semibold text-ana-cream/80 transition hover:border-white/35 hover:text-ana-cream"
              >
                Team workflow &amp; Codex
              </Link>
            </div>
          </div>

          <aside className="rounded-[2.5rem] border border-white/10 bg-white/[0.055] p-5 shadow-[0_36px_130px_rgba(0,0,0,0.44)] backdrop-blur-2xl">
            <div className="rounded-[2rem] border border-white/10 bg-black/25 p-6 sm:p-8">
              <ShieldCheck className="h-6 w-6 text-ana-gold" aria-hidden="true" />
              <p className="mt-6 text-xs font-semibold tracking-[0.08em] text-ana-gold">
                THE ONE RULE
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight">
                AI prepares. Ana decides.
              </h2>
              <ul className="mt-5 space-y-3 text-sm leading-6 text-ana-cream/70">
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ana-gold" />
                  People, price, invoice, publish, and send need your named yes.
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ana-gold" />
                  Candidates stay in the ATS—not in public pages or chat history.
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ana-gold" />
                  Neuroscience &amp; team growth work is voluntary practice—not a hiring filter.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>

      {/* Architecture map — visual education */}
      <section id="architecture" className="px-5 pb-16 sm:px-8 md:pb-24 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold tracking-[0.08em] text-ana-gold">THE MAP</p>
          <h2 className="mt-4 max-w-3xl text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
            {explainToAna.headline}
          </h2>
          <div className="mt-6 max-w-3xl space-y-3 text-base leading-7 text-ana-cream/70">
            {explainToAna.paragraphs.map((p) => (
              <p key={p.slice(0, 48)}>{p}</p>
            ))}
          </div>
          <p className="mt-5 max-w-2xl rounded-2xl border border-ana-gold/20 bg-ana-gold/[0.07] p-5 text-sm leading-6 text-ana-cream/80">
            {explainToAna.metaphor}
          </p>

          {/* Layer stack visual */}
          <div className="mt-12 space-y-3">
            {architectureLayers.map((layer, index) => (
              <article
                key={layer.id}
                className="grid gap-4 rounded-[1.5rem] border border-white/10 bg-white/[0.035] p-5 md:grid-cols-[0.35fr_1fr_1fr] md:items-start"
              >
                <div>
                  <span className="font-mono text-[11px] tracking-[0.14em] text-ana-gold">
                    L{index}
                  </span>
                  <h3 className="mt-1 text-lg font-semibold tracking-tight">{layer.name}</h3>
                </div>
                <p className="text-sm leading-6 text-ana-cream/75">{layer.plain}</p>
                <p className="text-sm leading-6 text-ana-cream/50">
                  <span className="font-semibold text-ana-cream/65">Built as: </span>
                  {layer.build}
                </p>
              </article>
            ))}
          </div>

          {/* Surfaces grid */}
          <h3 className="mt-14 text-2xl font-semibold tracking-tight">Where each thing lives</h3>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ana-cream/55">
            frankx.ai hosts collaboration and product stories. starlightintelligence.org hosts the
            open protocol only. Live client work never leaves your private systems.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {surfaces.map((surface) => {
              const isExternal = surface.url.startsWith('http')
              const isPrivateLabel = surface.url.startsWith('(')
              const card = (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-ana-cream/45">
                      {surface.kind}
                    </span>
                    <span className="text-[10px] text-ana-cream/40">
                      {surface.indexable ? 'Public' : 'Private / unlisted'}
                    </span>
                  </div>
                  <h4 className="mt-3 text-lg font-semibold">{surface.name}</h4>
                  <p className="mt-2 text-xs leading-5 text-ana-gold/90">{surface.audience}</p>
                  <p className="mt-3 text-sm leading-6 text-ana-cream/70">
                    <span className="font-semibold text-ana-cream/90">Owns: </span>
                    {surface.owns}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-ana-cream/45">
                    <span className="font-semibold text-ana-cream/60">Not: </span>
                    {surface.doesNotOwn}
                  </p>
                </>
              )
              const className =
                'rounded-[1.6rem] border border-white/10 bg-black/20 p-5 transition hover:border-ana-gold/30'
              if (isPrivateLabel) {
                return (
                  <div key={surface.id} className={className}>
                    {card}
                  </div>
                )
              }
              if (isExternal) {
                return (
                  <a
                    key={surface.id}
                    href={surface.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${className} block`}
                  >
                    {card}
                  </a>
                )
              }
              return (
                <Link key={surface.id} href={surface.url} className={`${className} block`}>
                  {card}
                </Link>
              )
            })}
          </div>

          {/* Placement + principles */}
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <div className="rounded-[1.8rem] border border-white/10 bg-white/[0.04] p-6">
              <h3 className="text-xl font-semibold">What content goes where</h3>
              <ul className="mt-5 space-y-4">
                {contentPlacement.map((row) => (
                  <li key={row.content} className="border-t border-white/10 pt-4 first:border-0 first:pt-0">
                    <p className="text-sm font-semibold text-ana-cream">{row.content}</p>
                    <p className="mt-1 text-sm text-ana-gold/90">{row.place}</p>
                    <p className="mt-1 text-xs leading-5 text-ana-cream/50">{row.why}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-[1.8rem] border border-white/10 bg-white/[0.04] p-6">
              <h3 className="text-xl font-semibold">Sound architecture principles</h3>
              <ul className="mt-5 space-y-4">
                {designResearchPrinciples.map((row) => (
                  <li key={row.title} className="border-t border-white/10 pt-4 first:border-0 first:pt-0">
                    <p className="text-sm font-semibold text-ana-cream">{row.title}</p>
                    <p className="mt-1 text-sm leading-6 text-ana-cream/60">{row.detail}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link
                  href={anaLinks.anaIntelligenceSystem}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-ana-cream/80 hover:border-ana-gold/40"
                >
                  Ana Intelligence System
                  <ArrowRight className="h-3 w-3" />
                </Link>
                <Link
                  href={anaLinks.starlightIntelligenceSystem}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-ana-cream/80 hover:border-ana-gold/40"
                >
                  Starlight IS
                  <ArrowRight className="h-3 w-3" />
                </Link>
                <a
                  href={anaLinks.starlightProtocol}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-ana-cream/80 hover:border-ana-gold/40"
                >
                  SIP protocol
                  <ArrowRight className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ladder */}
      <section id="ladder" className="px-5 pb-16 sm:px-8 md:pb-24 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold tracking-[0.08em] text-ana-gold">COMPLEXITY LADDER</p>
          <h2 className="mt-4 max-w-3xl text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
            Simple start. Real results. Depth only when you want it.
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-ana-cream/65">
            Do not install everything on day one. Climb when the previous step already saves you
            time.
          </p>

          <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {ladderSteps.map((step) => (
              <article
                key={step.level}
                className="rounded-[1.8rem] border border-white/10 bg-white/[0.04] p-6 transition hover:border-ana-gold/25"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs tracking-[0.14em] text-ana-gold">
                    LEVEL {step.level}
                  </span>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-[11px] text-ana-cream/55">
                    {step.time}
                  </span>
                </div>
                <h3 className="mt-4 text-xl font-semibold tracking-tight">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-ana-cream/55">{step.doThis}</p>
                <p className="mt-4 border-t border-white/10 pt-4 text-sm font-medium text-ana-cream/80">
                  Result: {step.result}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Tool roles */}
      <section id="tools" className="px-5 pb-16 sm:px-8 md:pb-24 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold tracking-[0.08em] text-ana-gold">WHO DOES WHAT</p>
          <h2 className="mt-4 max-w-3xl text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
            Think of tools as seats at the table—not a new job for you.
          </h2>
          <div className="mt-10 grid gap-4 lg:grid-cols-2">
            {toolRoles.map((tool) => (
              <article
                key={tool.name}
                className="rounded-[1.8rem] border border-white/10 bg-black/20 p-6 sm:p-7"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-xl font-semibold">{tool.name}</h3>
                  <span className="text-xs font-semibold tracking-[0.08em] text-ana-gold">
                    {tool.role}
                  </span>
                </div>
                <p className="mt-4 text-sm leading-6 text-ana-cream/70">
                  <span className="font-semibold text-ana-cream/90">Best for: </span>
                  {tool.bestFor}
                </p>
                <p className="mt-3 text-sm leading-6 text-ana-cream/50">
                  <span className="font-semibold text-ana-cream/70">Not for: </span>
                  {tool.notFor}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Hermes vs Codex */}
      <section id="hermes-codex" className="px-5 pb-16 sm:px-8 md:pb-24 lg:px-12">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-2">
          <article className="rounded-[2.2rem] border border-ana-gold/25 bg-ana-gold/[0.07] p-7 sm:p-9">
            <Sparkles className="h-6 w-6 text-ana-gold" aria-hidden="true" />
            <h2 className="mt-5 text-3xl font-semibold tracking-tight">Hermes Agent</h2>
            <p className="mt-2 text-sm font-semibold tracking-[0.06em] text-ana-gold">
              Your daily partner · skill: HR Agency Agentic OS
            </p>
            <ul className="mt-6 space-y-3 text-sm leading-6 text-ana-cream/75">
              <li>Talk in plain language: board, first call, packages, retreat outline.</li>
              <li>Works with Google Workspace when connected; never invents money facts.</li>
              <li>Great for education, bilingual drafts, and “what should I do next?”</li>
              <li>Stops at gates: no silent send, no hire decision, no fake tax numbers.</li>
            </ul>
            <p className="mt-6 rounded-2xl border border-white/10 bg-black/25 p-4 text-sm leading-6 text-ana-cream/65">
              Say: <em>“Use HR Agency Agentic OS…”</em> and paste one of the prompt cards below.
            </p>
          </article>

          <article className="rounded-[2.2rem] border border-white/10 bg-white/[0.04] p-7 sm:p-9">
            <Layers3 className="h-6 w-6 text-ana-gold" aria-hidden="true" />
            <h2 className="mt-5 text-3xl font-semibold tracking-tight">Codex + plugin</h2>
            <p className="mt-2 text-sm font-semibold tracking-[0.06em] text-ana-gold">
              Structured ops desk · Ana HR Operations
            </p>
            <ul className="mt-6 space-y-3 text-sm leading-6 text-ana-cream/75">
              <li>Installable plugin with SOP-00…07, validation, and template studio.</li>
              <li>Best when the team wants the same sequence every engagement.</li>
              <li>Practice mode before live templates and live clients.</li>
              <li>Deep install lives on the team workflow page—not required on day one.</li>
            </ul>
            <Link
              href={anaLinks.teamPlan}
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-ana-cream/85 transition hover:border-ana-gold/40 hover:text-ana-cream"
            >
              Open team workflow &amp; install
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>
        </div>
      </section>

      {/* Flow map */}
      <section id="flow" className="px-5 pb-16 sm:px-8 md:pb-24 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.08em] text-ana-gold">BUSINESS FLOW</p>
              <h2 className="mt-4 max-w-3xl text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
                One path. Each seat accelerates a part—never the whole without you.
              </h2>
            </div>
            <Map className="hidden h-8 w-8 text-ana-gold/70 md:block" aria-hidden="true" />
          </div>

          <div className="mt-10 overflow-x-auto rounded-[1.8rem] border border-white/10">
            <table className="min-w-[880px] w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.04] text-xs uppercase tracking-[0.08em] text-ana-cream/50">
                  <th className="px-4 py-4 font-semibold">Stage</th>
                  <th className="px-4 py-4 font-semibold">Hermes</th>
                  <th className="px-4 py-4 font-semibold">Codex</th>
                  <th className="px-4 py-4 font-semibold">Drive / systems</th>
                  <th className="px-4 py-4 font-semibold">Ana</th>
                </tr>
              </thead>
              <tbody>
                {flowMap.map((row) => (
                  <tr key={row.stage} className="border-b border-white/10 align-top">
                    <td className="px-4 py-4 font-semibold text-ana-cream">{row.stage}</td>
                    <td className="px-4 py-4 text-ana-cream/65">{row.hermes}</td>
                    <td className="px-4 py-4 text-ana-cream/65">{row.codex}</td>
                    <td className="px-4 py-4 text-ana-cream/65">{row.drive}</td>
                    <td className="px-4 py-4 text-ana-cream/80">{row.ana}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Drive + SOPs */}
      <section id="drive-sops" className="px-5 pb-16 sm:px-8 md:pb-24 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <FolderKanban className="h-7 w-7 text-ana-gold" aria-hidden="true" />
              <p className="mt-5 text-xs font-semibold tracking-[0.08em] text-ana-gold">
                DRIVE · LOCAL · SOPs
              </p>
              <h2 className="mt-4 text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
                Keep Google Drive. Keep your Docs. Add assistants around them.
              </h2>
              <p className="mt-4 text-base leading-7 text-ana-cream/65">
                Local apps help you work. Drive holds the company memory. Assistants draft and check.
                Nothing replaces your judgment—or your filing cabinet.
              </p>
            </div>
            <div className="space-y-4">
              {systemAndSopsPath.map((item, index) => (
                <article
                  key={item.title}
                  className="rounded-[1.5rem] border border-white/10 bg-white/[0.035] p-5"
                >
                  <p className="font-mono text-[11px] tracking-[0.12em] text-ana-gold">
                    {String(index + 1).padStart(2, '0')}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-ana-cream/65">{item.detail}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="mt-10 rounded-[2rem] border border-white/10 bg-black/25 p-6 sm:p-8">
            <p className="text-xs font-semibold tracking-[0.08em] text-ana-gold">
              SUGGESTED DRIVE SHAPE
            </p>
            <pre className="mt-4 overflow-x-auto font-mono text-[12px] leading-6 text-ana-cream/70 sm:text-sm">{`00 Governance & Team Setup
01 Master Templates — view only
02 Active Engagements / ENG-[ALIAS]
03 Approved Deliverables
04 Research Library
05 Content Studio — drafts only
90 Archive — restricted`}</pre>
            <p className="mt-4 text-sm leading-6 text-ana-cream/55">
              Invoices: pretty surface (Canva/HTML) + engagement folder + finance system + archive.
              Canva alone is not enough for Spain/US recordkeeping—your accountant still owns the
              legal path.
            </p>
          </div>
        </div>
      </section>

      {/* Founder zone */}
      <section id="founder-zone" className="px-5 pb-16 sm:px-8 md:pb-24 lg:px-12">
        <div className="mx-auto max-w-7xl rounded-[2.4rem] border border-white/10 bg-gradient-to-br from-white/[0.06] to-transparent p-8 sm:p-12">
          <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
            <div>
              <Brain className="h-7 w-7 text-ana-gold" aria-hidden="true" />
              <h2 className="mt-5 text-4xl font-semibold tracking-[-0.035em]">
                Your zone: people, growth, teams, retreats.
              </h2>
              <p className="mt-4 text-base leading-7 text-ana-cream/70">
                Recruiting companies, improving how humans work together, and designing retreats
                is the work only you should lead. Assistants can research ordinary collaboration
                practices, draft agendas, and handle logistics—never diagnose people or rank
                candidates with personality or “brain type” claims.
              </p>
            </div>
            <ul className="space-y-3 text-sm leading-6 text-ana-cream/75">
              {scaleWithoutOverwhelm.map((item) => (
                <li
                  key={item.title}
                  className="rounded-2xl border border-white/10 bg-black/20 px-5 py-4"
                >
                  <span className="font-semibold text-ana-cream">{item.title}. </span>
                  {item.detail}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Prompts */}
      <section id="prompts" className="px-5 pb-16 sm:px-8 md:pb-24 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold tracking-[0.08em] text-ana-gold">COPY-PASTE PROMPTS</p>
          <h2 className="mt-4 max-w-3xl text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
            Three safe starts in Hermes.
          </h2>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {promptCards.map((card) => (
              <article
                key={card.label}
                className="flex flex-col rounded-[1.8rem] border border-white/10 bg-white/[0.04] p-6"
              >
                <span className="text-xs font-semibold tracking-[0.1em] text-ana-gold">
                  {card.label}
                </span>
                <p className="mt-4 flex-1 text-sm leading-6 text-ana-cream/70">{card.prompt}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* First 15 minutes */}
      <section id="start" className="px-5 pb-20 sm:px-8 md:pb-28 lg:px-12">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] border border-white/10 bg-ana-panel">
          <div className="grid lg:grid-cols-[1.1fr_0.9fr]">
            <div className="p-8 sm:p-12">
              <Compass className="h-7 w-7 text-ana-gold" aria-hidden="true" />
              <h2 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">
                First fifteen minutes.
              </h2>
              <ol className="mt-6 space-y-3">
                {firstFifteenMinutes.map((item, index) => (
                  <li key={item} className="flex gap-3 text-sm leading-6 text-ana-cream/75">
                    <span className="font-mono text-ana-gold">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="border-t border-white/10 bg-black/25 p-8 sm:p-12 lg:border-l lg:border-t-0">
              <Users className="h-7 w-7 text-ana-gold" aria-hidden="true" />
              <h3 className="mt-5 text-2xl font-semibold">Where to go next</h3>
              <div className="mt-6 flex flex-col gap-3">
                <Link
                  href={anaLinks.friendPage}
                  className="inline-flex min-h-12 items-center justify-between gap-2 rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-ana-cream/85 transition hover:border-white/35"
                >
                  Collaboration hub
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={anaLinks.teamPlan}
                  className="inline-flex min-h-12 items-center justify-between gap-2 rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-ana-cream/85 transition hover:border-white/35"
                >
                  Team workflow &amp; Codex plugin
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={anaLinks.kitStart}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-between gap-2 rounded-full bg-ana-cream px-5 py-3 text-sm font-semibold text-ana-obsidian transition hover:bg-white"
                >
                  Start-here for Ana (kit)
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
              <p className="mt-8 text-xs leading-5 text-ana-cream/45">
                Unlisted · noindex. Hub context stays in the hub. This page does not publish client
                data and is not legal, tax, or clinical advice.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
