import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Check, ExternalLink, Github } from "lucide-react";
import { createMetadata } from "@/lib/seo";
import { X_DROP_TYPE_LABELS, getAllXDrops, getXDrop } from "@/lib/x-drops";
import { xDropAgentPrompt, xDropMarkdownPath } from "@/lib/x-drops-markdown";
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
  const metadata = createMetadata({
    title: `${drop.title} | Free Drop from X`,
    description: drop.summary,
    path: `/x/${drop.slug}`,
    image: `/x/${drop.slug}/opengraph-image`,
    keywords: drop.tags,
    type: "article",
    publishedTime: drop.publishedDate,
  });
  return {
    ...metadata,
    alternates: {
      ...metadata.alternates,
      types: { "text/markdown": xDropMarkdownPath(drop.slug) },
    },
  };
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

  const related = getAllXDrops()
    .filter((item) => item.slug !== drop.slug)
    .slice(0, 2);
  const agentPrompt = xDropAgentPrompt(drop);
  const shareUrl = `https://www.frankx.ai/x/${drop.slug}`;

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
            {drop.license ? (
              <span className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-white/65">
                {drop.license}
              </span>
            ) : null}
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

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {drop.guideUrl ? (
              <Link
                href={drop.guideUrl}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-semibold text-[#0a0a0b] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]"
              >
                <BookOpen className="h-4 w-4" aria-hidden />
                Read the canonical guide
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            ) : null}
            <a
              href={drop.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2 text-sm font-semibold text-white/85 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]"
            >
              <Github className="h-4 w-4" aria-hidden />
              View the source on GitHub
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
            <CopyButton text={shareUrl} label="Copy drop link" />
          </div>

          <section
            aria-labelledby="x-agent"
            className="mt-10 rounded-3xl border border-emerald-400/25 bg-emerald-400/[0.06] p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2
                id="x-agent"
                className="font-display text-2xl font-semibold"
              >
                Let your agent set it up
              </h2>
              <CopyButton text={agentPrompt} label="Copy for your agent" />
            </div>
            <p className="mt-3 text-base leading-relaxed text-white/75">
              Paste this into Claude Code, Codex or Cursor. It asks the agent to
              show you each command before running it.
            </p>
            <p className="mt-4 break-words font-mono text-base leading-relaxed text-emerald-100/90">
              {agentPrompt}
            </p>
            <a
              href={xDropMarkdownPath(drop.slug)}
              className="mt-3 inline-flex min-h-11 items-center gap-2 text-base font-semibold text-white/75 underline-offset-4 hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              See what the agent reads
              <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
          </section>

          {drop.cheatCardImage ? (
            <figure className="mt-10 overflow-hidden rounded-3xl border border-white/10 bg-[#0d0f13]">
              <Image
                src={drop.cheatCardImage}
                alt={`${drop.title} one-page dark editorial cheat card`}
                width={1200}
                height={1500}
                className="h-auto w-full"
                priority
              />
              <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-5 py-2 text-xs text-white/55">
                <span>One-page cheat card (1200×1500 PNG).</span>
                <a
                  href={drop.cheatCardImage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-emerald-200 transition-colors hover:bg-white/5 hover:text-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-300"
                >
                  Open full-size PNG
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </a>
              </figcaption>
            </figure>
          ) : null}

          {drop.highlights?.length ? (
            <section
              aria-labelledby="x-highlights"
              className="mt-10 rounded-3xl border border-white/10 bg-white/[0.03] p-6"
            >
              <h2
                id="x-highlights"
                className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-200/80"
              >
                What is inside
              </h2>
              <ul className="mt-4 space-y-3">
                {drop.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-relaxed text-white/80"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
                      aria-hidden
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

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

          {drop.verifyCommand ? (
            <section aria-labelledby="x-verify" className="mt-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                  id="x-verify"
                  className="font-display text-xl font-semibold text-white/90"
                >
                  Inspect or verify
                </h2>
                <CopyButton text={drop.verifyCommand} label="Copy check" />
              </div>
              <pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-all rounded-2xl border border-white/10 bg-black/30 p-4 font-mono text-sm text-cyan-100/90">
                <code>{drop.verifyCommand}</code>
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

          {related.length ? (
            <section
              aria-labelledby="x-more-drops"
              className="mt-14 border-t border-white/10 pt-10"
            >
              <h2
                id="x-more-drops"
                className="font-display text-2xl font-semibold"
              >
                More drops
              </h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {related.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/x/${item.slug}`}
                    className="group flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-colors hover:border-emerald-400/30 hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]"
                  >
                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-200/80">
                      {X_DROP_TYPE_LABELS[item.type]}
                    </span>
                    <span className="mt-2 font-display text-lg font-semibold text-white">
                      {item.title}
                    </span>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-white/70 group-hover:text-white">
                      Open drop
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </article>

      <XCircleCta />
    </main>
  );
}
