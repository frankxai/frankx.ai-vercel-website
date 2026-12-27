import { createMetadata } from "@/lib/seo";
import {
  extractTweetId,
  findXDropByTweetId,
  getAllXDrops,
  getXDrop,
} from "@/lib/x-drops";
import XHero from "@/components/x/x-hero";
import XHubClient, { type XDeepLink } from "@/components/x/x-hub-client";
import XCircleCta from "@/components/x/circle-cta";

export const metadata = createMetadata({
  title: "Free Drops from X | Skills, Guides & Prompts",
  description:
    "Free skill packs, guides, prompt packs, and tools shared by Frank on X. Every drop is open now: a public GitHub repo, a prompt to copy, and the steps to use it.",
  path: "/x",
  image: "/x/opengraph-image",
});

const UNMATCHED_DROP_MESSAGE =
  "That drop link does not match anything yet. Browse the full library below.";
const INVALID_LINK_MESSAGE =
  "That does not look like an X post link. Paste a link like https://x.com/frankx_ai/status/…";
const UNLINKED_POST_MESSAGE =
  "No drop is linked to that post yet. Every drop is open in the library.";

function firstParam(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

// Deep links open a drop immediately: /x?drop=<slug> or /x?post=<tweetId | post URL>.
function resolveDeepLink(
  searchParams: Record<string, string | string[] | undefined>,
): XDeepLink {
  const dropSlug = firstParam(searchParams.drop);
  if (dropSlug) {
    const drop = getXDrop(dropSlug.trim());
    return drop ? { drop } : { message: UNMATCHED_DROP_MESSAGE };
  }
  const post = firstParam(searchParams.post);
  if (post) {
    const id = extractTweetId(post);
    const drop = findXDropByTweetId(id);
    if (drop) return { drop };
    return { message: id ? UNLINKED_POST_MESSAGE : INVALID_LINK_MESSAGE };
  }
  return null;
}

export default async function XHubPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const drops = getAllXDrops();
  const deepLink = resolveDeepLink(await searchParams);
  return (
    <main className="min-h-screen bg-[#0a0a0b] text-white">
      {deepLink ? null : <XHero drops={drops} />}

      <div className={deepLink ? "pt-28 md:pt-36" : "pt-10 md:pt-12"}>
        <XHubClient drops={drops} deepLink={deepLink} />
      </div>

      <XCircleCta />
    </main>
  );
}
