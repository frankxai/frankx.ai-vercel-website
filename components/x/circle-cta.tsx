import Link from "next/link";
import { ArrowRight } from "lucide-react";

/**
 * Soft Circle CTA for the /x hub. Links to the existing on-site Inner Circle
 * page; the repo has no public Circle community URL yet.
 */
export default function XCircleCta() {
  return (
    <section className="border-t border-white/10 bg-[#05060c]">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-emerald-500/10 via-transparent to-cyan-500/10 p-8 text-center md:p-12">
          <p className="text-xs uppercase tracking-[0.3em] text-emerald-200/70">
            Next step
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold md:text-4xl">
            Build the full system inside the Inner Circle.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-white/65">
            Weekly runnable agent skills, multi-model benchmarks, the Living
            Builder Vault, and async architecture teardowns.
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              href="/inner-circle"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-3 text-sm font-semibold text-[#04120c] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#05060c]"
            >
              Explore the Inner Circle
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
