import Link from 'next/link'
import { ArrowUpRight, CheckCircle2, Clock } from 'lucide-react'
import weeklyDeals from '@/data/affiliate/weekly-deals.json'

interface PartnerDealModuleProps {
  partnerId: string
  note?: string
}

export function PartnerDealModule({ partnerId, note }: PartnerDealModuleProps) {
  const partner = weeklyDeals.partners.find((p) => p.id === partnerId)
  if (!partner) return null

  const isExternal = partner.hopUrl.startsWith('http')
  const rel = isExternal ? 'sponsored noopener noreferrer' : 'sponsored'

  return (
    <aside className="my-8 rounded-2xl border border-white/[0.1] bg-[#111216] p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-emerald-300">
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
            {partner.category}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-white/50">
            <Clock className="h-3 w-3" aria-hidden="true" />
            Checked {partner.lastVerified}
          </span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-amber-300/90">
          {partner.currentOfferStatus === 'active' ? 'Partner program active' : 'Verify live pricing'}
        </span>
      </div>

      <h3 className="mt-3 text-lg font-semibold text-white">{partner.partner}: {partner.headline}</h3>
      <p className="mt-2 text-sm leading-relaxed text-white/70">
        {note || partner.officialPitch}
      </p>
      <p className="mt-2 text-xs leading-relaxed text-white/55">
        {partner.verifiedPricingNote}
      </p>
      <p className="mt-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-[11px] leading-relaxed text-white/55">
        {partner.disclosure}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {isExternal ? (
          <a
            href={partner.hopUrl}
            target="_blank"
            rel={rel}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#0a0a0b] transition-colors hover:bg-emerald-400"
          >
            Check current {partner.partner} offer
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : (
          <Link
            href={partner.hopUrl}
            prefetch={false}
            rel={rel}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#0a0a0b] transition-colors hover:bg-emerald-400"
          >
            Check current {partner.partner} offer
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )}
        <a
          href={partner.officialDocsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs font-medium text-white/75 transition-colors hover:border-white/30 hover:text-white"
        >
          Official pricing / docs
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
        <Link
          href="/deals"
          className="text-xs text-white/55 underline decoration-white/20 underline-offset-4 hover:text-white"
        >
          All verified deals
        </Link>
      </div>
    </aside>
  )
}

export default PartnerDealModule
