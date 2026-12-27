"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Check, ExternalLink, Github, Search } from "lucide-react";
import {
  X_DROP_TYPE_LABELS,
  extractTweetId,
  findXDropByTweetId,
  getXDrop,
  type XDrop,
  type XDropType,
} from "@/lib/x-drops";
import CopyButton from "@/components/x/copy-button";

const FOLLOW_URL = "https://x.com/intent/follow?screen_name=frankx_ai";
const STORAGE_KEY = "frankx:x-hub:followed";

const FILTERS: { id: "all" | XDropType; label: string }[] = [
  { id: "all", label: "All" },
  { id: "skill", label: "Skills" },
  { id: "guide", label: "Guides" },
  { id: "prompt", label: "Prompts" },
  { id: "asset", label: "Assets" },
];

const INVALID_LINK_MESSAGE =
  "That does not look like an X post link. Paste a link like https://x.com/frankx_ai/status/…";
const UNLINKED_POST_MESSAGE =
  "No drop is linked to that post yet. Every drop is open in the library.";

function formatDate(iso: string) {
  const date = new Date(`${iso}T00:00:00Z`);
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function DropCard({
  drop,
  compact = false,
}: {
  drop: XDrop;
  compact?: boolean;
}) {
  return (
    <article className="flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.04] p-6 transition-colors hover:border-emerald-400/25 hover:bg-white/[0.055]">
      <div className="flex flex-wrap items-center gap-2.5 text-xs uppercase tracking-[0.2em]">
        <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 font-semibold text-emerald-200">
          {X_DROP_TYPE_LABELS[drop.type]}
        </span>
        {drop.license ? (
          <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10px] text-white/60">
            {drop.license}
          </span>
        ) : null}
        <time dateTime={drop.publishedDate} className="text-white/45">
          {formatDate(drop.publishedDate)}
        </time>
      </div>
      <h3 className="mt-4 font-display text-xl font-semibold text-white">
        {drop.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-white/65">
        {drop.summary}
      </p>
      {drop.tags.length ? (
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tags">
          {drop.tags.slice(0, 3).map((tag) => (
            <li
              key={tag}
              className="rounded-full border border-white/10 bg-black/25 px-2.5 py-0.5 text-[11px] text-white/55"
            >
              #{tag}
            </li>
          ))}
        </ul>
      ) : null}
      {compact && drop.installCommand ? (
        <pre className="mt-4 overflow-x-auto whitespace-pre-wrap break-all rounded-xl border border-white/10 bg-black/40 p-3 font-mono text-xs text-emerald-100">
          <code>{drop.installCommand}</code>
        </pre>
      ) : null}
      <div className="mt-auto flex flex-wrap items-center gap-3 pt-5">
        <Link
          href={`/x/${drop.slug}`}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#0a0a0b] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]"
        >
          Open drop
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
        {compact ? (
          <CopyButton text={drop.copyablePrompt} label="Copy prompt" />
        ) : null}
        {drop.guideUrl ? (
          <Link
            href={drop.guideUrl}
            className="inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-semibold text-emerald-200 hover:text-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]"
          >
            Guide
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        ) : null}
        <a
          href={drop.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 px-2 text-sm font-semibold text-white/70 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]"
        >
          <Github className="h-4 w-4" aria-hidden />
          GitHub
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </a>
      </div>
    </article>
  );
}

function DropNotice({ message }: { message: string }) {
  return (
    <p className="rounded-2xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm text-amber-100">
      {message}{" "}
      <a
        href="#x-library"
        className="font-semibold underline underline-offset-4"
      >
        Browse all drops
      </a>
    </p>
  );
}

export default function XHubClient({ drops }: { drops: XDrop[] }) {
  const searchParams = useSearchParams();
  const [followed, setFollowed] = useState(false);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<{
    drop?: XDrop;
    message?: string;
  } | null>(null);
  const [filter, setFilter] = useState<"all" | XDropType>("all");

  // Returning visitors keep their follow confirmation.
  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "1") setFollowed(true);
    } catch {
      // Storage can be unavailable (private mode); the page works without it.
    }
  }, []);

  // Deep links open a drop immediately: /x?drop=<slug> or /x?post=<tweetId | post URL>.
  const deepLink = useMemo(() => {
    const dropSlug = searchParams.get("drop");
    if (dropSlug) {
      const drop = getXDrop(dropSlug.trim());
      return drop
        ? { drop }
        : {
            message:
              "That drop link does not match anything yet. Browse the full library below.",
          };
    }
    const post = searchParams.get("post");
    if (post) {
      const id = extractTweetId(post);
      const drop = findXDropByTweetId(id);
      if (drop) return { drop };
      return { message: id ? UNLINKED_POST_MESSAGE : INVALID_LINK_MESSAGE };
    }
    return null;
  }, [searchParams]);

  function markFollowed() {
    setFollowed(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage failures.
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = extractTweetId(input);
    if (!id) {
      setResult({ message: INVALID_LINK_MESSAGE });
      return;
    }
    const drop = findXDropByTweetId(id);
    setResult(drop ? { drop } : { message: UNLINKED_POST_MESSAGE });
  }

  const counts = useMemo(() => {
    const map: Record<"all" | XDropType, number> = {
      all: drops.length,
      skill: 0,
      guide: 0,
      prompt: 0,
      asset: 0,
    };
    for (const drop of drops) {
      map[drop.type] += 1;
    }
    return map;
  }, [drops]);
  const visible =
    filter === "all" ? drops : drops.filter((drop) => drop.type === filter);

  return (
    <>
      {deepLink ? (
        <section
          aria-label="Drop from your link"
          className="mx-auto max-w-6xl px-6 pb-12"
        >
          <div aria-live="polite">
            {deepLink.drop ? (
              <div className="rounded-3xl border border-emerald-400/20 bg-emerald-400/[0.04] p-6 md:p-8">
                <p className="text-xs uppercase tracking-[0.3em] text-emerald-200/70">
                  From your link
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold">
                  Here is your drop.
                </h2>
                <div className="mt-5">
                  <DropCard drop={deepLink.drop} compact />
                </div>
              </div>
            ) : deepLink.message ? (
              <DropNotice message={deepLink.message} />
            ) : null}
          </div>
        </section>
      ) : null}

      <section
        id="x-library"
        aria-labelledby="x-library-heading"
        className="mx-auto max-w-6xl scroll-mt-24 px-6 pb-20"
      >
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-emerald-200/60">
              Library
            </p>
            <h2
              id="x-library-heading"
              className="mt-3 font-display text-3xl font-semibold"
            >
              Browse all drops
            </h2>
            <p className="mt-2 text-white/60">
              Every drop is free and open here. No follow, no email, no post
              link needed.
            </p>
          </div>
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter drops by type"
          >
            {FILTERS.map((item) => {
              const active = filter === item.id;
              const count = counts[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(item.id)}
                  className={`min-h-11 rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b] ${
                    active
                      ? "border-emerald-300/60 bg-emerald-400/15 text-emerald-100"
                      : "border-white/15 bg-white/5 text-white/70 hover:text-white"
                  }`}
                >
                  {item.label}{" "}
                  <span className={active ? "text-emerald-200/80" : "text-white/40"}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {visible.length ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((drop) => (
              <DropCard key={drop.slug} drop={drop} />
            ))}
          </div>
        ) : (
          <p className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm text-white/60">
            No drops of this type yet. Check back soon, or pick another filter.
          </p>
        )}
      </section>

      <section
        aria-labelledby="x-follow-heading"
        className="mx-auto max-w-6xl px-6 pb-16"
      >
        <div className="grid gap-6 rounded-3xl border border-white/10 bg-white/[0.04] p-6 md:grid-cols-2 md:p-10">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-emerald-200/70">
              On X
            </p>
            <h2
              id="x-follow-heading"
              className="mt-3 font-display text-2xl font-semibold md:text-3xl"
            >
              New drops land on X first.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/60">
              Follow @frankx_ai for the next drop. Nothing on this page is
              behind a follow.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={FOLLOW_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={markFollowed}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#0a0a0b] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]"
              >
                {followed ? (
                  <Check className="h-4 w-4 text-emerald-600" aria-hidden />
                ) : null}
                {followed ? "Following on X" : "Follow @frankx_ai on X"}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              </a>
              {!followed ? (
                <button
                  type="button"
                  onClick={markFollowed}
                  className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white/75 transition-colors hover:border-white/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]"
                >
                  Already following
                </button>
              ) : null}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#050a12] p-5">
            <details className="group">
              <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-white/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050a12]">
                <Search className="h-4 w-4 text-emerald-300" aria-hidden />
                Have an X post link? Find its drop
              </summary>
              <p id="x-post-hint" className="mt-3 text-sm text-white/60">
                Paste the link to the post that shared a drop. It opens right
                here, and every drop stays open in the library above.
              </p>
              <form
                onSubmit={onSubmit}
                className="mt-4 flex flex-col gap-3 sm:flex-row"
              >
                <label htmlFor="x-post-url" className="sr-only">
                  X post link
                </label>
                <input
                  id="x-post-url"
                  type="text"
                  inputMode="url"
                  autoComplete="off"
                  spellCheck={false}
                  aria-describedby="x-post-hint"
                  value={input}
                  onChange={(event) => {
                    setInput(event.target.value);
                    if (result) setResult(null);
                  }}
                  placeholder="https://x.com/frankx_ai/status/…"
                  className="min-h-11 w-full flex-1 rounded-full border border-white/15 bg-black/40 px-4 py-2 text-sm text-white placeholder:text-white/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050a12]"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-emerald-300/40 bg-emerald-400/15 px-5 py-2 text-sm font-semibold text-emerald-100 transition-colors hover:bg-emerald-400/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050a12]"
                >
                  Find drop
                </button>
              </form>
            </details>
            <div aria-live="polite" className="mt-4 empty:hidden">
              {result?.drop ? (
                <div>
                  <p className="mb-3 text-sm font-semibold text-emerald-200">
                    Here is your drop.
                  </p>
                  <DropCard drop={result.drop} compact />
                </div>
              ) : result?.message ? (
                <DropNotice message={result.message} />
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
