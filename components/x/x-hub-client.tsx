"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Check,
  ExternalLink,
  Github,
  Lock,
  Unlock,
} from "lucide-react";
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

export default function XHubClient({ drops }: { drops: XDrop[] }) {
  const searchParams = useSearchParams();
  const [followed, setFollowed] = useState(false);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<{
    drop?: XDrop;
    message?: string;
  } | null>(null);
  const [filter, setFilter] = useState<"all" | XDropType>("all");

  // Returning visitors stay unlocked.
  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "1") setFollowed(true);
    } catch {
      // Storage can be unavailable (private mode); the gate still works for this visit.
    }
  }, []);

  // Deep links: /x?drop=<slug> or /x?post=<tweetId or post URL>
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
      return {
        message: id
          ? "No drop is linked to that post yet. Every drop is open in the library below."
          : "That does not look like an X post link. Paste a link like https://x.com/frankx_ai/status/…",
      };
    }
    return null;
  }, [searchParams]);

  function markFollowed(focusInput = false) {
    setFollowed(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage failures.
    }
    if (focusInput) {
      window.requestAnimationFrame(() => {
        document.getElementById("x-post-url")?.focus();
      });
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = extractTweetId(input);
    if (!id) {
      setResult({
        message:
          "That does not look like an X post link. Paste a link like https://x.com/frankx_ai/status/…",
      });
      return;
    }
    const drop = findXDropByTweetId(id);
    setResult(
      drop
        ? { drop }
        : {
            message:
              "No drop is linked to that post yet. Every drop is open in the library below.",
          },
    );
  }

  const shown = result ?? deepLink;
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
      <section
        aria-labelledby="x-unlock-heading"
        className="mx-auto max-w-6xl px-6 pb-16"
      >
        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 md:p-10">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-emerald-200/70">
            {followed ? (
              <Unlock className="h-4 w-4" aria-hidden />
            ) : (
              <Lock className="h-4 w-4" aria-hidden />
            )}
            Unlock a drop
          </div>
          <h2
            id="x-unlock-heading"
            className="mt-3 font-display text-2xl font-semibold md:text-3xl"
          >
            Two steps. No email, no DM.
          </h2>

          <ol className="mt-8 grid gap-6 md:grid-cols-2">
            <li className="rounded-2xl border border-white/10 bg-[#050a12] p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
                Step 1
              </p>
              <p className="mt-2 text-base font-semibold text-white">
                Follow @frankx_ai on X
              </p>
              <p className="mt-1 text-sm text-white/60">
                New drops land there first.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href={FOLLOW_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => markFollowed(false)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#0a0a0b] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050a12]"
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
                    onClick={() => markFollowed(true)}
                    className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white/75 transition-colors hover:border-white/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050a12]"
                  >
                    Already following
                  </button>
                ) : null}
              </div>
            </li>

            <li
              className={`rounded-2xl border border-white/10 bg-[#050a12] p-5 transition-opacity ${followed ? "" : "opacity-65"}`}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
                Step 2
              </p>
              <p className="mt-2 text-base font-semibold text-white">
                Paste the X post link
              </p>
              <p id="x-step2-hint" className="mt-1 text-sm text-white/60">
                {followed
                  ? "Unlocked. Copy the link of the post that shared the drop."
                  : "Unlocks after Step 1. Complete Step 1 or select Already following."}
              </p>
              <form
                onSubmit={onSubmit}
                className="mt-5 flex flex-col gap-3 sm:flex-row"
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
                  disabled={!followed}
                  aria-describedby="x-step2-hint"
                  value={input}
                  onChange={(event) => {
                    setInput(event.target.value);
                    if (result) setResult(null);
                  }}
                  placeholder="https://x.com/frankx_ai/status/…"
                  className="min-h-11 w-full flex-1 rounded-full border border-white/15 bg-black/40 px-4 py-2 text-sm text-white placeholder:text-white/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050a12] disabled:cursor-not-allowed"
                />
                <button
                  type="submit"
                  disabled={!followed}
                  className="inline-flex min-h-11 items-center justify-center rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-2 text-sm font-semibold text-[#04120c] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050a12] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Get resource
                </button>
              </form>
            </li>
          </ol>

          <div aria-live="polite" className="mt-6">
            {shown?.drop ? (
              <div>
                <p className="mb-3 text-sm font-semibold text-emerald-200">
                  Here is your drop.
                </p>
                <DropCard drop={shown.drop} compact />
              </div>
            ) : shown?.message ? (
              <p className="rounded-2xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm text-amber-100">
                {shown.message}{" "}
                <a
                  href="#x-library"
                  className="font-semibold underline underline-offset-4"
                >
                  Browse all drops
                </a>
              </p>
            ) : null}
          </div>
        </div>
      </section>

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
              Every drop is free and open here, with or without a post link.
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
    </>
  );
}
