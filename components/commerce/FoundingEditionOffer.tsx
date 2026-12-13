import { openExternalOffer } from '@/lib/external-offers'

/**
 * Renders a buy block for a hosted-checkout offer, and nothing while the
 * offer is closed. See lib/external-offers.ts for how an offer opens.
 */
export function FoundingEditionOffer({ slug }: { slug: string }) {
  const offer = openExternalOffer(slug)
  if (!offer) return null

  return (
    <section aria-labelledby={`${slug}-heading`} className="border-t border-white/5 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <p className="text-[11px] uppercase tracking-[0.25em] text-white/60">Founding edition</p>
        <h2 id={`${slug}-heading`} className="mt-3 text-2xl font-semibold tracking-tight text-white">
          {offer.name}
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">{offer.summary}</p>
        <a
          href={offer.href}
          rel="noopener noreferrer"
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald-400 px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors motion-reduce:transition-none hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-void"
        >
          Buy the founding edition, {offer.priceDisplay}
        </a>
        <p className="mt-3 text-xs text-white/50">Checkout and EU VAT handled by Polar.</p>
      </div>
    </section>
  )
}
