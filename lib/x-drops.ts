import { X_DROPS, type XDrop, type XDropType } from "@/data/x-drops";

export { X_DROPS };
export type { XDrop, XDropType };

export const X_DROP_TYPE_LABELS: Record<XDropType, string> = {
  skill: "Skill pack",
  guide: "Guide",
  prompt: "Prompt pack",
  asset: "Asset pack",
};

/**
 * Pull the numeric status ID out of an X/Twitter post URL, or accept a raw ID.
 * Handles x.com and twitter.com (with or without www./mobile.), /status/ and
 * /statuses/, trailing paths, query strings, and fragments.
 */
export function extractTweetId(input: string): string | null {
  if (typeof input !== "string") return null;
  const value = input.trim();
  if (!value) return null;
  if (/^\d{1,25}$/.test(value)) return value;

  const match = value.match(
    /^(?:https?:\/\/)?(?:www\.|mobile\.|m\.)?(?:x|twitter)\.com\/(?:[^/?#\s]+\/)?status(?:es)?\/(\d{1,25})(?:[/?#]|$)/i,
  );
  if (match) return match[1];

  // Links such as x.com/i/web/status/<id>
  const webMatch = value.match(
    /^(?:https?:\/\/)?(?:www\.|mobile\.|m\.)?(?:x|twitter)\.com\/i\/(?:web\/)?status(?:es)?\/(\d{1,25})(?:[/?#]|$)/i,
  );
  return webMatch ? webMatch[1] : null;
}

export function getAllXDrops(): XDrop[] {
  return [...X_DROPS].sort((a, b) =>
    b.publishedDate.localeCompare(a.publishedDate),
  );
}

export function getXDrop(slug: string): XDrop | undefined {
  return X_DROPS.find((drop) => drop.slug === slug);
}

export function findXDropByTweetId(
  tweetId: string | null | undefined,
): XDrop | undefined {
  if (!tweetId) return undefined;
  return X_DROPS.find((drop) => drop.tweetIds.includes(tweetId));
}
