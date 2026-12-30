import Link from 'next/link'
import { ArrowUpRight, CheckCircle2, Clock, Info } from 'lucide-react'
import programs from '@/data/affiliate/programs.json'
import weeklyDeals from '@/data/affiliate/weekly-deals.json'
import { resolveProgramDestination } from '@/lib/affiliates/resolve-destination'

interface PartnerDealModuleProps {
  partnerId: string
  note?: string
}

export function PartnerDealModule({ partnerId, note }: PartnerDealModuleProps) {
  const partner = weeklyDeals.partners.find((p) => p.id === partnerId)
  if (!partner) return null

  const resolved = resolveProgramDestination(partner.id, programs.programs, {
    name: partner.partner,
    url: partner.officialUrl,
  })
  const isSponsored = Boolean(resolved?.sponsored)
  const targetHref = isSponsored && resolved ? resolved.href : partner.officialUrl
  const isExternal = targetHref.startsWith('http')
  const rel = isSponsored
    ? isExternal
      ? 'sponsored noopener noreferrer'
      : 'sponsored'
    : 'noopener noreferrer'

  const statusLabel = isSponsored
    ? partner.currentOfferStatus === 'active'
      ? 'Partner program active'
      : 'Affiliate link active'
    : 'Editorial link · check due'

  return (
    <aside className="my-8 rounded-2xl border border-white/[0.1] bg-[#111216] p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={
              isSponsored
                ? 'inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.04em] text-emerald-300'
                : 'inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] tracking-[0.04em] text-white/75'
            }
          >
            {isSponsored ? (
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Info className="h-3 w-3" aria-hidden="true" />
            )}
            {partner.category}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-white/50">
            <Clock className="h-3 w-3" aria-hidden="true" />
            Checked {partner.lastVerified}
          </span>
        </div>
        <span
          className={
            isSponsored
              ? 'font-mono text-[10px] tracking-[0.04em] text-emerald-300/90'
              : 'font-mono text-[10px] tracking-[0.04em] text-amber-300/90'
          }
        >
          {statusLabel}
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
        {isSponsored
          ? partner.affiliateDisclosure
          : 'Editorial link: referral verification exceeded the 45-day check window, so this link currently goes directly to the vendor site without affiliate attribution.'}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {isExternal ? (
          <a
            href={targetHref}
            target="_blank"
            rel={rel}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#0a0a0b] transition-colors hover:bg-emerald-400"
          >
            {isSponsored
              ? `Check current ${partner.partner} offer`
              : `Visit ${partner.partner}`}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : (
          <Link
            href={targetHref}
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
          All deals and tools
        </Link>
      </div>
    </aside>
  )
}

export default PartnerDealModule
