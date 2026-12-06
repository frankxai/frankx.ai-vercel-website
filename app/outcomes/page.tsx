import Link from 'next/link'
import { ArrowUpRight, CheckCircle2, Clock, Layers, ShieldCheck, Terminal, Users } from 'lucide-react'
import { createMetadata } from '@/lib/seo'
import snapshot from '@/data/outcomes-snapshot.json'

export const metadata = createMetadata({
  title: 'Public Outcomes & Self-Service Ledger',
  description:
    'Verified live shipments, self-service funnel stages, humans and agents served, engineering quality gates, and open human decisions.',
  path: '/outcomes',
})

function BasisBadge({ basis }: { basis: string }) {
  const isVerified = basis === 'verified'
  return (
    <span
      className={
        isVerified
          ? 'inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300'
          : 'inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-200'
      }
    >
      {isVerified ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
      {isVerified ? 'Verified' : 'Target model'}
    </span>
  )
}

export default function OutcomesPage() {
  return (
    <main className="min-h-screen bg-[#090a0d] text-white">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <header className="mb-14 border-b border-white/[0.08] pb-10">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <BasisBadge basis={snapshot.summary.basis} />
            <span className="text-xs text-white/50">Updated {snapshot.updatedAt}</span>
          </div>
          <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Public outcomes and self-service ledger
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/70 sm:text-lg">
            {snapshot.summary.headline}. {snapshot.summary.note}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-sm font-medium text-emerald-200 hover:bg-emerald-500/25 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400"
            >
              Open live shop
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-medium text-white/85 hover:bg-white/[0.08] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              Browse products
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </header>

        <section aria-labelledby="shipped-heading" className="mb-14">
          <div className="mb-6 flex items-center gap-2.5">
            <Layers className="h-5 w-5 text-emerald-400" />
            <h2 id="shipped-heading" className="text-2xl font-semibold text-white">
              Public artifacts you can inspect today
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {snapshot.shippedWorks.map((item) => {
              const isExternal = item.url.startsWith('https://')
              const cardClasses =
                'group flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111216]/90 p-5 hover:border-emerald-500/40 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400'
              const cardBody = (
                <>
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-white/50">{item.theme}</span>
                      <BasisBadge basis={item.basis} />
                    </div>
                    <h3 className="text-lg font-medium text-white group-hover:text-emerald-300 transition-colors">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/65">{item.summary}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-xs text-white/55">
                    <span>{item.status}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-300">
                      Open
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </>
              )

              return isExternal ? (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cardClasses}
                >
                  {cardBody}
                </a>
              ) : (
                <Link key={item.id} href={item.url} className={cardClasses}>
                  {cardBody}
                </Link>
              )
            })}
          </div>
        </section>

        <section aria-labelledby="funnel-heading" className="mb-14">
          <div className="mb-6 flex items-center gap-2.5">
            <Terminal className="h-5 w-5 text-emerald-400" />
            <h2 id="funnel-heading" className="text-2xl font-semibold text-white">
              How work moves from build to self-service
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {snapshot.funnelStages.map((step) => (
              <div
                key={step.stage}
                className="rounded-xl border border-white/[0.08] bg-[#111216]/90 p-5"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-white">{step.stage}</h3>
                  <BasisBadge basis={step.basis} />
                </div>
                <p className="text-xs font-medium text-emerald-300/90">{step.state}</p>
                <p className="mt-2 text-xs text-white/55">{step.surface}</p>
                <p className="mt-3 text-sm leading-relaxed text-white/75">{step.metric}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="audience-heading" className="mb-14 grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-white/[0.08] bg-[#111216]/90 p-6">
            <div className="mb-5 flex items-center gap-2.5">
              <Users className="h-5 w-5 text-emerald-400" />
              <h2 id="audience-heading" className="text-xl font-semibold text-white">
                Who we serve: humans and agents
              </h2>
            </div>
            <div className="space-y-4">
              {snapshot.audience.map((group) => (
                <div
                  key={group.group}
                  className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-white">{group.group}</h3>
                    <BasisBadge basis={group.basis} />
                  </div>
                  <p className="text-sm text-white/70">
                    <span className="font-medium text-white/90">Today: </span>
                    {group.howServedToday}
                  </p>
                  <p className="mt-1.5 text-sm text-white/60">
                    <span className="font-medium text-white/80">Next target: </span>
                    {group.nextTarget}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#111216]/90 p-6">
            <div className="mb-5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-emerald-400" />
                <h2 className="text-xl font-semibold text-white">
                  Engineering discipline, skills, and token budget
                </h2>
              </div>
              <BasisBadge basis={snapshot.discipline.basis} />
            </div>
            <p className="text-sm leading-relaxed text-white/75">{snapshot.discipline.routing}</p>
            <ul className="mt-4 space-y-2.5">
              {snapshot.discipline.skillsInProduction.map((skill) => (
                <li
                  key={skill.name}
                  className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 text-sm"
                >
                  <span className="font-mono text-xs font-semibold text-emerald-300">
                    {skill.name}
                  </span>
                  <p className="mt-1 text-white/70">{skill.purpose}</p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-white/50">
              {snapshot.discipline.tokenNote}
            </p>
          </div>
        </section>

        <section aria-labelledby="goals-heading">
          <h2 id="goals-heading" className="mb-6 text-2xl font-semibold text-white">
            Goal progress and open human gates
          </h2>
          <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.08] bg-[#111216]/90">
            {snapshot.goals.map((row) => (
              <div
                key={row.goal}
                className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-base font-medium text-white">{row.goal}</h3>
                    <BasisBadge basis={row.basis} />
                  </div>
                  <p className="mt-1 text-sm text-white/65">{row.detail}</p>
                </div>
                <span className="shrink-0 text-xs font-medium text-white/75">{row.status}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
