import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Github } from "lucide-react";
import { createMetadata } from "@/lib/seo";
import { X_DROP_TYPE_LABELS, getAllXDrops, getXDrop } from "@/lib/x-drops";
import CopyButton from "@/components/x/copy-button";
import XCircleCta from "@/components/x/circle-cta";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllXDrops().map((drop) => ({ slug: drop.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const drop = getXDrop(slug);
  if (!drop) {
    return createMetadata({
      title: "Drop Not Found",
      description: "The requested drop could not be found.",
      path: `/x/${slug}`,
      noindex: true,
    });
  }
  return createMetadata({
    title: `${drop.title} | Free Drop from X`,
    description: drop.summary,
    path: `/x/${drop.slug}`,
    keywords: drop.tags,
    type: "article",
    publishedTime: drop.publishedDate,
  });
}

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default async function XDropPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const drop = getXDrop(slug);
  if (!drop) notFound();

  return (
    <main className="min-h-screen bg-[#0a0a0b] text-white">
      <article className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(16,185,129,0.10),transparent_45%),radial-gradient(circle_at_85%_10%,rgba(6,182,212,0.08),transparent_40%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-4xl px-6 pb-20 pt-28 md:pt-36">
          <Link
            href="/x"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white/70 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            All drops on frankx.ai/x
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.2em]">
            <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 font-semibold text-emerald-200">
              {X_DROP_TYPE_LABELS[drop.type]}
            </span>
            <time dateTime={drop.publishedDate} className="text-white/45">
              {formatDate(drop.publishedDate)}
            </time>
          </div>

          <h1 className="mt-5 font-display text-4xl font-bold leading-tight md:text-5xl">
            {drop.title}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-white/70">
            {drop.summary}
          </p>

          <div className="mt-6">
            <a
              href={drop.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2 text-sm font-semibold text-white/85 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              <Github className="h-4 w-4" aria-hidden />
              View the source on GitHub
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
          </div>

          {drop.installCommand ? (
            <section aria-labelledby="x-install" className="mt-12">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                  id="x-install"
                  className="font-display text-2xl font-semibold"
                >
                  Install
                </h2>
                <CopyButton text={drop.installCommand} label="Copy command" />
              </div>
              <pre className="mt-4 overflow-x-auto whitespace-pre-wrap break-all rounded-2xl border border-white/10 bg-black/40 p-4 font-mono text-sm text-emerald-100">
                <code>{drop.installCommand}</code>
              </pre>
            </section>
          ) : null}

          <section aria-labelledby="x-prompt" className="mt-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="x-prompt" className="font-display text-2xl font-semibold">
                Copy the prompt
              </h2>
              <CopyButton text={drop.copyablePrompt} label="Copy prompt" />
            </div>
            <pre className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-2xl border border-white/10 bg-black/40 p-4 font-mono text-sm leading-relaxed text-white/85">
              <code>{drop.copyablePrompt}</code>
            </pre>
          </section>

          <section aria-labelledby="x-steps" className="mt-12">
            <h2 id="x-steps" className="font-display text-2xl font-semibold">
              How to use it
            </h2>
            <ol className="mt-5 space-y-4">
              {drop.guideSteps.map((step, index) => (
                <li
                  key={step}
                  className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 text-sm font-semibold text-emerald-200">
                    {index + 1}
                  </span>
                  <span className="pt-1 text-sm leading-relaxed text-white/80">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          {drop.tags.length ? (
            <ul className="mt-10 flex flex-wrap gap-2" aria-label="Tags">
              {drop.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/55"
                >
                  #{tag}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </article>

      <XCircleCta />
    </main>
  );
}
