import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

/**
 * Closing next-step panel for the /x hub and /x/[slug] drop pages. Links to the
 * existing on-site Inner Circle page; the repo has no public Circle community
 * URL yet.
 */
const INSIDE_INNER_CIRCLE = [
  "Weekly runnable agent skills",
  "Multi-model benchmarks",
  "The Living Builder Vault",
  "Async architecture teardowns",
] as const;

export default function XCircleCta() {
  return (
    <section
      aria-labelledby="x-circle-heading"
      className="relative overflow-hidden border-t border-white/10 bg-[#05060c]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_120%,rgba(16,185,129,0.14),transparent_60%),radial-gradient(ellipse_at_90%_0%,rgba(6,182,212,0.07),transparent_45%)]"
      />
      <div className="relative mx-auto max-w-6xl px-6 py-16 md:py-20 lg:py-24">
        <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-emerald-500/[0.10] via-transparent to-cyan-500/[0.08] p-6 sm:p-8 md:p-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-7">
              <p className="text-xs uppercase tracking-[0.3em] text-emerald-200/70">
                Next step
              </p>
              <h2
                id="x-circle-heading"
                className="mt-4 max-w-xl font-display text-3xl font-semibold leading-[1.05] tracking-[-0.02em] text-white sm:text-4xl"
              >
                Build the full system inside the Inner Circle.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
                The drops are the pieces. The Inner Circle is where they fit
                together.
              </p>
              <div className="mt-8">
                <Link
                  href="/inner-circle"
                  className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-3 text-sm font-semibold text-[#04120c] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#05060c]"
                >
                  Explore the Inner Circle
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>

            <ul
              aria-label="Inside the Inner Circle"
              className="divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-[#050a12]/80 lg:col-span-5"
            >
              {INSIDE_INNER_CIRCLE.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 px-5 py-3.5 text-sm text-white/80"
                >
                  <Check
                    className="h-4 w-4 shrink-0 text-emerald-300"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
