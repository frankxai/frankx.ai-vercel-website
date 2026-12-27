/**
 * frankx.ai/x drop catalog.
 *
 * One entry per free drop shared on X (@frankx_ai). To ship a new drop:
 *   1. Add an entry here with an empty `tweetIds` array.
 *   2. After the X post is live, paste its status ID into `tweetIds`.
 * Until an ID is attached, the drop is still reachable from the library on /x
 * and from its own page at /x/<slug>. Deep links: /x?drop=<slug> or /x?post=<tweetId>.
 */

export type XDropType = "skill" | "guide" | "prompt" | "asset";

export interface XDrop {
  slug: string;
  title: string;
  type: XDropType;
  summary: string;
  /** ISO date, e.g. 2026-12-27 */
  publishedDate: string;
  /** Numeric X post IDs that unlock this drop. Empty until the post is live. */
  tweetIds: string[];
  githubUrl: string;
  installCommand?: string;
  copyablePrompt: string;
  guideSteps: string[];
  tags: string[];
  featured?: boolean;
}

export const X_DROPS: XDrop[] = [
  {
    slug: "motion-design-agent-skills",
    title: "Motion Design Agent Skills",
    type: "skill",
    summary:
      "Five installable SKILL.md workflows for AI coding agents: motion direction, cinematic site choreography, Remotion video, generative media, and web motion audits. Released under CC0-1.0.",
    publishedDate: "2026-12-27",
    tweetIds: [],
    githubUrl: "https://github.com/frankxai/awesome-motion-design-agent-skills",
    installCommand:
      "npx --yes skills add frankxai/awesome-motion-design-agent-skills -a claude-code -y",
    copyablePrompt:
      "Use the web-motion-auditor skill to review the animations on this page. Inspect load, hover, focus, click, route transition, scroll, and loading states. Check prefers-reduced-motion, focus visibility, and any motion that blocks reading or interaction. Check performance at desktop and mobile widths, then return concrete fixes with file references.",
    guideSteps: [
      "List what is in the pack before installing: npx --yes skills add frankxai/awesome-motion-design-agent-skills --list",
      "Install all five skills for Claude Code with the install command above. For Codex, swap the agent flag to -a codex.",
      "Confirm the install with npx --yes skills list.",
      "Pick one skill per job: motion-director, site-motion-excellence-director, remotion-video-agent, generative-media-director, or web-motion-auditor.",
      "Ask your agent to audit a page you already shipped, then apply the fixes it returns with file references.",
    ],
    tags: ["skills", "motion", "gsap", "remotion", "claude-code", "codex"],
    featured: true,
  },
  {
    slug: "acos-quick-start",
    title: "Agentic Creator OS Quick Start",
    type: "guide",
    summary:
      "A careful install path for Agentic Creator OS: inspect the installer first, try it in an isolated Claude profile, then install for real and ask your agent what it gained.",
    publishedDate: "2026-12-27",
    tweetIds: [],
    githubUrl: "https://github.com/frankxai/agentic-creator-os",
    installCommand:
      "git clone https://github.com/frankxai/agentic-creator-os.git",
    copyablePrompt:
      "Read CLAUDE.md and AGENTS.md. List the ACOS skills and commands that are relevant to this project, using only files that exist locally.",
    guideSteps: [
      "Clone the repository and read the installer before running it: sed -n '1,220p' install.sh",
      "Back up same-named files if you already maintain a customized agent profile.",
      'Run an isolated install with a temporary profile: export CLAUDE_HOME="$(mktemp -d)" then ./install.sh --platform=claude --minimal',
      'See exactly what was copied: find "$CLAUDE_HOME" -type f | sort',
      "When the isolated result matches your expectations, run unset CLAUDE_HOME and ./install.sh --platform=claude",
      "Open a project with Claude Code and paste the prompt below to see which skills and commands apply.",
    ],
    tags: ["guide", "workflow", "acos", "claude-code", "install"],
    featured: true,
  },
  {
    slug: "arcanean-prompt-language",
    title: "Arcanean Prompt Language: Spark, Shape, Sharpen",
    type: "prompt",
    summary:
      "A three-word prompt pattern that works with any model: name the one detail that makes the work yours, describe the sensory world, then say what it must not be.",
    publishedDate: "2026-12-27",
    tweetIds: [],
    githubUrl: "https://github.com/frankxai/arcanean-prompt-language",
    copyablePrompt: [
      "SPARK:    She counts things when she's nervous — ceiling tiles,",
      "          buttons, heartbeats",
      "SHAPE:    ROOT — she's earthy, grounded, heavy. Smells like",
      "          coffee and old paper. Moves slowly and deliberately.",
      "SHARPEN:  NOT a manic pixie. NOT tragically broken. NOT saved",
      "          by love. She's brilliant and she knows it, which makes",
      "          her terrible at asking for help.",
      "",
      "A data scientist who quit her job to open a bakery.",
      "Her sourdough starter is named after her thesis advisor.",
      "She's funnier than she realizes and sadder than she admits.",
    ].join("\n"),
    guideSteps: [
      "Think of something you want to create.",
      "Find the SPARK: the one detail so specific it could only come from you.",
      "Add SHAPE: what it feels, sounds, or smells like.",
      "Add SHARPEN: what it must NOT be, so the model cuts its defaults.",
      "Write your actual request underneath in plain language.",
      "For more, use the ten templates in the repository, from character and location to music direction and visual style.",
    ],
    tags: ["prompt", "writing", "image", "music", "creative"],
    featured: true,
  },
];
