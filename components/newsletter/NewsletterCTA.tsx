'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export default function NewsletterCTA() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-5xl px-6">
        <div className="grid gap-10 border-t border-[#202020] pt-14 md:grid-cols-[1.2fr_0.8fr] md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#f34e3f]">
              Next edition · Friday 11:00 CET
            </p>
            <h2 className="mt-3 text-3xl font-medium tracking-[-0.03em] text-[#ededed] sm:text-4xl">
              Build with sharper signal.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#a9a9a9]">
              Start free with Frontier Intelligence every Friday, or register for the Founding 100
              cohort inside Frontier Lab for runnable agent skills, model benchmarks, and full Vault
              access.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 md:justify-end">
            <a
              href="#creation-chronicles"
              className="inline-flex items-center gap-2 rounded-lg bg-[#ededed] px-5 py-3 text-sm font-medium text-[#0a0a0b] transition-colors hover:bg-white"
            >
              Join Frontier Intelligence
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              href="/inner-circle"
              className="inline-flex items-center gap-2 rounded-lg border border-[#343434] px-5 py-3 text-sm font-medium text-[#ededed] transition-colors hover:border-[#ededed]"
            >
              Explore Frontier Lab
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
