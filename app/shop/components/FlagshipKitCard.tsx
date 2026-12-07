import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, CheckCircle2, MinusCircle } from 'lucide-react'
import type { FlagshipKitItem } from './storefront-data'

interface FlagshipKitCardProps {
  kit: FlagshipKitItem
  highlighted?: boolean
}

export default function FlagshipKitCard({
  kit,
  highlighted = false,
}: FlagshipKitCardProps) {
  return (
    <article
      className={`flex flex-col justify-between overflow-hidden rounded-2xl border bg-[#111216] transition-[border-color,background-color] duration-200 motion-reduce:transition-none ${
        highlighted
          ? 'border-emerald-400/45 bg-[#13161d]'
          : 'border-white/[0.09] hover:border-white/[0.2]'
      }`}
    >
      <div>
        {/* Technical Schematic Plate */}
        <div className="relative border-b border-white/[0.07] bg-[#0a0b0e]">
          <Image
            src={kit.plateSvg}
            alt={`${kit.name} schematic plate`}
            width={640}
            height={360}
            unoptimized
            className="aspect-video h-auto w-full object-cover"
          />
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <span className="rounded-full border border-white/15 bg-[#0a0a0b]/85 px-2.5 py-1 text-[11px] font-medium text-white/85 backdrop-blur-sm">
              {kit.tier}
            </span>
            <span className="rounded-full border border-white/10 bg-[#0a0a0b]/85 px-2.5 py-1 text-[11px] text-white/65 backdrop-blur-sm">
              {kit.badge}
            </span>
          </div>
          <div className="absolute top-3 right-3 rounded-full border border-emerald-400/30 bg-[#0a0a0b]/90 px-3 py-1 font-mono text-xs font-semibold text-emerald-300 backdrop-blur-sm">
            {kit.priceDisplay}
          </div>
        </div>

        {/* Core Offer Copy */}
        <div className="p-6">
          <p className="font-mono text-[11px] text-white/45">{kit.railNote}</p>
          <h3 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-white">
            {kit.name}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-white/70">
            {kit.headline}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-white/55">
            {kit.summary}
          </p>

          {/* Included Deliverables */}
          <div className="mt-5 border-t border-white/[0.06] pt-4">
            <p className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.1em] text-white/45">
              Included modules
            </p>
            <ul className="space-y-1.5">
              {kit.deliverables.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs leading-relaxed text-white/75"
                >
                  <CheckCircle2
                    aria-hidden="true"
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Buy If / Skip If Boundaries */}
          {(kit.buyIf.length > 0 || kit.skipIf.length > 0) && (
            <div className="mt-5 grid grid-cols-1 gap-3 border-t border-white/[0.06] pt-4 text-xs sm:grid-cols-2">
              {kit.buyIf[0] && (
                <div className="rounded-xl border border-emerald-500/15 bg-emerald-500/[0.03] p-3">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                    Best fit
                  </span>
                  <p className="mt-1 leading-relaxed text-white/65">
                    {kit.buyIf[0]}
                  </p>
                </div>
              )}
              {kit.skipIf[0] && (
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3">
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-white/50">
                    <MinusCircle aria-hidden="true" className="h-3 w-3" />
                    Skip if
                  </span>
                  <p className="mt-1 leading-relaxed text-white/55">
                    {kit.skipIf[0]}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Actions: Waitlist + Inspect (Zero unregistered CheckoutButton SKUs) */}
      <div className="flex flex-wrap items-center gap-3 border-t border-white/[0.07] bg-[#0e0f13] px-6 py-4">
        <Link
          href={kit.waitlistHref}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#0a0a0b] transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <span>Join waitlist</span>
          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
        </Link>
        <Link
          href={kit.inspectHref}
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-white/85 transition-colors hover:border-white/[0.25] hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
        >
          Inspect scope
        </Link>
      </div>
    </article>
  )
}
