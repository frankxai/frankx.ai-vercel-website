import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { STOREFRONT_TIERS, type StorefrontTierKey } from './storefront-data'

const TIER_ACCENT: Record<StorefrontTierKey, string> = {
  free: 'text-emerald-300 border-emerald-400/25 bg-emerald-500/10',
  kit: 'text-cyan-300 border-cyan-400/25 bg-cyan-500/10',
  system: 'text-amber-200 border-amber-300/25 bg-amber-400/10',
  books: 'text-[#e8dcc5] border-[#e8dcc5]/25 bg-[#e8dcc5]/10',
}

export default function TierHierarchyBand() {
  return (
    <section
      aria-labelledby="tier-hierarchy-heading"
      className="border-b border-white/[0.06] bg-[#0d0e11]"
    >
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-white/50">
              Storefront structure
            </p>
            <h2
              id="tier-hierarchy-heading"
              className="mt-1 font-display text-2xl font-semibold tracking-tight text-white"
            >
              Four ways into the catalog
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-white/60">
            Free resources and books open today without an account. Commercial kits and operator systems show exact contents and waitlist status.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STOREFRONT_TIERS.map((tier) => (
            <Link
              key={tier.key}
              href={tier.ctaHref}
              className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111216] p-5 transition-[border-color,background-color] duration-200 hover:border-white/[0.18] hover:bg-[#15171d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 motion-reduce:transition-none"
            >
              <div>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${TIER_ACCENT[tier.key]}`}
                  >
                    {tier.label}
                  </span>
                  <span className="font-mono text-[11px] text-white/50">
                    {tier.priceBand}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-white">
                  {tier.headline}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">
                  {tier.description}
                </p>
              </div>
              <div className="mt-5 flex items-center gap-2 border-t border-white/[0.06] pt-3 text-xs font-medium text-white/80 group-hover:text-emerald-300">
                <span>{tier.ctaLabel}</span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
