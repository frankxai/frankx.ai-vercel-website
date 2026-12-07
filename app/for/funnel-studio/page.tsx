import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { FunnelCommandDeck } from '@/components/funnel/FunnelCommandDeck'

export default function FunnelStudioPage() {
  return (
    <main className="min-h-screen bg-[#0a0a0b] pb-24 pt-28 text-white">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/for/architects"
              className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to /for/architects
            </Link>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Visual Versioning, Cloudflare Previews &amp; Campaign Studio
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/65">
              Inspect every split test variant, Meta/Google/ChatGPT channel alignment, immutable R2 asset
              revision, and zero-egress preview cost estimate under strict Doctrine 0 governance.
            </p>
          </div>
        </div>

        <FunnelCommandDeck />
      </div>
    </main>
  )
}
