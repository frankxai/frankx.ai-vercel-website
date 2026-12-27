import { ArrowDown, ExternalLink } from "lucide-react";
import {
  X_DROP_TYPE_LABELS,
  type XDrop,
  type XDropType,
} from "@/lib/x-drops";

const FOLLOW_URL = "https://x.com/intent/follow?screen_name=frankx_ai";

// Same order as the filter row in the library below, so the two line up.
const TYPE_ORDER: XDropType[] = ["skill", "guide", "prompt", "asset"];

export default function XHero({ drops }: { drops: XDrop[] }) {
  const counts: Record<XDropType, number> = {
    skill: 0,
    guide: 0,
    prompt: 0,
    asset: 0,
  };
  for (const drop of drops) counts[drop.type] += 1;

  const total = drops.length;
  const typeRows = TYPE_ORDER.map((type) => {
    const label = X_DROP_TYPE_LABELS[type];
    const count = counts[type];
    return {
      type,
      label: count === 1 ? label : `${label}s`,
      count,
    };
  }).filter((row) => row.count > 0);

  const browseLabel = total
    ? `Browse all ${total} ${total === 1 ? "drop" : "drops"}`
    : "Browse the library";

  return (
    <section
      aria-labelledby="x-hero-heading"
      className="relative overflow-hidden border-b border-white/10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,rgba(16,185,129,0.14),transparent_45%),radial-gradient(circle_at_88%_8%,rgba(6,182,212,0.10),transparent_42%)]"
      />
      {/* Column rules line up with the library grid below. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 right-0 mx-auto hidden max-w-6xl px-6 md:block"
      >
        <div className="grid h-full grid-cols-3">
          {[0, 1, 2].map((column) => (
            <span
              key={column}
              className="border-l border-white/[0.04] last:border-r"
            />
          ))}
        </div>
      </div>

      <div className="relative mx-auto max-w-6xl px-6 pb-16 pt-28 md:pb-20 md:pt-36">
        <p className="inline-flex items-center gap-2.5 rounded-full border border-emerald-400/25 bg-emerald-400/[0.08] px-4 py-2 text-xs uppercase tracking-[0.3em] text-emerald-200/85">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-emerald-300"
          />
          frankx.ai/x · Free drops
        </p>

        <h1
          id="x-hero-heading"
          className="mt-6 max-w-4xl text-balance font-display text-4xl font-bold leading-[0.98] tracking-[-0.04em] text-white sm:text-5xl md:text-6xl lg:text-7xl"
        >
          The good stuff from X,{" "}
          <span className="font-serif font-normal italic tracking-[-0.01em] text-emerald-200">
            free in one place.
          </span>
        </h1>

        <div className="mt-10 grid gap-10 lg:mt-12 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="lg:col-span-7">
            <p className="max-w-xl text-lg leading-relaxed text-white/70">
              Every drop is open right now. Each one links to a public GitHub
              repo and comes with the prompt to copy; most include an install
              command.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href="#x-library"
                className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#0a0a0b] transition-colors hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]"
              >
                {browseLabel}
                <ArrowDown
                  className="h-4 w-4 transition-transform group-hover:translate-y-0.5 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </a>
              <a
                href={FOLLOW_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-sm font-semibold text-white/70 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]"
              >
                Follow @frankx_ai on X
                <ExternalLink
                  className="h-3.5 w-3.5 text-white/45 transition-colors group-hover:text-emerald-200"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>

          <aside
            aria-labelledby="x-shelf-heading"
            className="rounded-3xl border border-white/10 bg-[#050a12] p-6 sm:p-7 lg:col-span-5"
          >
            <div className="flex items-baseline justify-between gap-4">
              <h2
                id="x-shelf-heading"
                className="text-xs uppercase tracking-[0.3em] text-emerald-200/60"
              >
                On the shelf
              </h2>
              <span className="font-mono text-xs tabular-nums text-white/55">
                {total} {total === 1 ? "drop" : "drops"}
              </span>
            </div>

            {typeRows.length ? (
              <>
                <dl className="mt-5 divide-y divide-white/[0.07] border-y border-white/[0.07]">
                  {typeRows.map((row) => (
                    <div
                      key={row.type}
                      className="flex items-baseline justify-between gap-4 py-3.5"
                    >
                      <dt className="text-sm text-white/75">{row.label}</dt>
                      <dd className="font-mono text-sm font-medium tabular-nums text-white">
                        {row.count}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 text-xs leading-relaxed text-white/60">
                  The filters in the library below match these types.
                </p>
              </>
            ) : null}
          </aside>
        </div>
      </div>
    </section>
  );
}
