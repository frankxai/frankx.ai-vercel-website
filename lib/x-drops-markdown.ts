import {
  X_DROP_TYPE_LABELS,
  getAllXDrops,
  getXDrop,
  type XDrop,
} from "@/lib/x-drops";

const SITE_URL = "https://www.frankx.ai";

export const X_DROPS_JSON_PATH = "/x/drops.json";

export function xDropMarkdownPath(slug: string): string {
  return `/x/${slug}/md`;
}

/** One message a visitor can paste into any coding agent. */
export function xDropAgentPrompt(drop: XDrop): string {
  return [
    `Read ${SITE_URL}${xDropMarkdownPath(drop.slug)} and help me use "${drop.title}".`,
    "Look at the source repository first. Show me each command and what it changes, and wait for my yes before you run it.",
    "When we are done, tell me what you checked and what you could not check.",
  ].join(" ");
}

// The longest run of backticks inside the text decides the fence, so a prompt
// that contains a code block cannot close it early.
function fence(text: string, lang: string): string {
  const longest = Math.max(0, ...(text.match(/`+/g) ?? []).map((run) => run.length));
  const ticks = "`".repeat(Math.max(3, longest + 1));
  return `${ticks}${lang}\n${text}\n${ticks}`;
}

export function xDropToMarkdown(drop: XDrop): string {
  const facts = [
    `- Page: ${SITE_URL}/x/${drop.slug}`,
    `- Type: ${X_DROP_TYPE_LABELS[drop.type]}`,
    `- Source: ${drop.githubUrl}`,
    `- License: ${drop.license ?? "see the source repository"}`,
    `- Published: ${drop.publishedDate}`,
    ...(drop.guideUrl ? [`- Full guide: ${SITE_URL}${drop.guideUrl}`] : []),
  ];
  const sections = [`# ${drop.title}`, drop.summary, facts.join("\n")];
  if (drop.highlights?.length) {
    sections.push("## What is inside", drop.highlights.map((item) => `- ${item}`).join("\n"));
  }
  if (drop.installCommand) sections.push("## Install", fence(drop.installCommand, "bash"));
  if (drop.verifyCommand) {
    sections.push("## Inspect or verify", fence(drop.verifyCommand, "bash"));
  }
  sections.push(
    "## Prompt",
    fence(drop.copyablePrompt, "text"),
    "## Steps",
    drop.guideSteps.map((step, index) => `${index + 1}. ${step}`).join("\n"),
    `All drops: ${SITE_URL}/x/md\nAs JSON: ${SITE_URL}${X_DROPS_JSON_PATH}`,
  );
  return `${sections.join("\n\n")}\n`;
}

function xHubToMarkdown(): string {
  const drops = getAllXDrops();
  return `${[
    "# Free drops from X",
    `${drops.length} free skill packs, guides, prompts and tools shared by Frank Riemer on X. Each one has a public source repository. No account or email needed.`,
    drops
      .map(
        (drop) =>
          `- [${drop.title}](${SITE_URL}${xDropMarkdownPath(drop.slug)}) (${X_DROP_TYPE_LABELS[drop.type]}): ${drop.summary}`,
      )
      .join("\n"),
    `As JSON: ${SITE_URL}${X_DROPS_JSON_PATH}`,
  ].join("\n\n")}\n`;
}

/** Markdown for /x and /x/<slug>; null when the path is not a published drop page. */
export function xMarkdownForPath(pathname: string): string | null {
  const clean = pathname.split(/[?#]/)[0].replace(/\/+$/, "");
  if (clean === "/x") return xHubToMarkdown();
  const match = clean.match(/^\/x\/([a-z0-9-]+)$/);
  const drop = match ? getXDrop(match[1]) : undefined;
  return drop ? xDropToMarkdown(drop) : null;
}

export function xDropsJson() {
  const drops = getAllXDrops();
  return {
    name: "Free drops from X",
    url: `${SITE_URL}/x`,
    count: drops.length,
    drops: drops.map((drop) => ({
      slug: drop.slug,
      title: drop.title,
      type: drop.type,
      summary: drop.summary,
      publishedDate: drop.publishedDate,
      url: `${SITE_URL}/x/${drop.slug}`,
      markdownUrl: `${SITE_URL}${xDropMarkdownPath(drop.slug)}`,
      sourceUrl: drop.githubUrl,
      guideUrl: drop.guideUrl ? `${SITE_URL}${drop.guideUrl}` : null,
      license: drop.license ?? null,
      installCommand: drop.installCommand ?? null,
      verifyCommand: drop.verifyCommand ?? null,
      prompt: drop.copyablePrompt,
      steps: drop.guideSteps,
      tags: drop.tags,
    })),
  };
}
