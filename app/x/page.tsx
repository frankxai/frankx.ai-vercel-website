import { Suspense } from "react";
import { createMetadata } from "@/lib/seo";
import { getAllXDrops } from "@/lib/x-drops";
import XHubClient from "@/components/x/x-hub-client";
import XCircleCta from "@/components/x/circle-cta";

export const metadata = createMetadata({
  title: "Free Drops from X | Skills, Guides & Prompts",
  description:
    "Free skills, guides, and prompt packs shared by Frank on X. Follow @frankx_ai, paste a post link, or browse the full library.",
  path: "/x",
});

export default function XHubPage() {
  const drops = getAllXDrops();
  return (
    <main className="min-h-screen bg-[#0a0a0b] text-white">
      <section className="relative overflow-hidden border-b border-white/10">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(16,185,129,0.12),transparent_45%),radial-gradient(circle_at_85%_10%,rgba(6,182,212,0.10),transparent_40%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-6xl px-6 pb-14 pt-28 md:pt-36">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.3em] text-emerald-200/80">
            frankx.ai/x · Free drops
          </p>
          <h1 className="mt-6 max-w-3xl font-display text-4xl font-bold leading-tight md:text-6xl">
            The good stuff from X, free and in one place.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-white/65">
            Skills, guides, and prompt packs pulled straight from Frank&apos;s
            public GitHub repos. Follow along on X, paste the post link, and
            take the drop. Or skip ahead and browse everything below.
          </p>
        </div>
      </section>

      <div className="pt-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl px-6 pb-16 text-sm text-white/40">
              Loading drops…
            </div>
          }
        >
          <XHubClient drops={drops} />
        </Suspense>
      </div>

      <XCircleCta />
    </main>
  );
}
