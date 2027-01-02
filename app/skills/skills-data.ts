// Facts for the /skills install panel and test results.
//
// Source: github.com/frankxai/claude-skills-library at f9b6a25 (27 December 2026).
// - Library size: `.claude-plugin/marketplace.json`, first plugin.
// - Eval rows: packs/skills-with-evals/results/2026-10-06/table.md, verdict rows only.
// - Kit output: `skills-eval.mjs free-skills`, run on 29 December 2026.
// Re-measure before changing any number.

export const LIBRARY_REPO = 'frankxai/claude-skills-library'
export const LIBRARY_URL = `https://github.com/${LIBRARY_REPO}`
export const LIBRARY_SKILL_COUNT = 151

export const agents = [
  { id: 'claude-code', label: 'Claude Code', folder: '.claude/skills' },
  { id: 'codex', label: 'Codex', folder: '.agents/skills' },
  { id: 'gemini-cli', label: 'Gemini CLI', folder: '.agents/skills' },
  { id: 'cursor', label: 'Cursor', folder: '.agents/skills' },
] as const

export type AgentId = (typeof agents)[number]['id']

export const starterSkills = [
  {
    id: 'mcp-architecture',
    job: 'Design an MCP server',
    detail: 'Works through resources, tools, prompts and security before any server code is written.',
  },
  {
    id: 'ai-architect-review',
    job: 'Review an AI system',
    detail: 'Checks agent loops, retrieval paths and tool access before a demo goes to production.',
  },
  {
    id: 'nextjs-expert',
    job: 'Build with Next.js',
    detail: 'Covers App Router, server and client boundaries, caching and production problems.',
  },
  {
    id: 'langgraph-patterns',
    job: 'Build with LangGraph',
    detail: 'Covers graph state, checkpoints and the points where a person approves the next step.',
  },
  {
    id: 'model-routing',
    job: 'Choose a Claude model',
    detail: 'Matches a task to a model and effort level, with model IDs and token prices.',
  },
  {
    id: 'loop-designer',
    job: 'Write an agent loop',
    detail: 'Turns a goal into a folder of files that an agent reads and updates on every pass.',
  },
] as const

export type StarterSkillId = (typeof starterSkills)[number]['id']

/** The command in pieces, so a narrow screen wraps between flags and never inside one. */
export function installCommandParts(skill: StarterSkillId, agent: AgentId): string[] {
  return [`npx skills add ${LIBRARY_REPO}`, `--skill ${skill}`, `-a ${agent}`]
}

export function installCommand(skill: StarterSkillId, agent: AgentId): string {
  return installCommandParts(skill, agent).join(' ')
}

export function installFolder(skill: StarterSkillId, agent: AgentId): string {
  const match = agents.find((item) => item.id === agent) ?? agents[0]
  return `${match.folder}/${skill}/`
}

export function skillSourceUrl(skill: StarterSkillId): string {
  return `${LIBRARY_URL}/blob/main/free-skills/${skill}/SKILL.md`
}

// "Invalid test" marks prompts that pointed at files the test folder did not contain.
export const evalResults = [
  { skill: 'langgraph-patterns', without: 0.08, withSkill: 0.5, reading: 'Better, still below 0.8' },
  { skill: 'ai-architect-review', without: 0.5, withSkill: 0.75, reading: 'Better, still below 0.8' },
  { skill: 'mcp-architecture', without: 1, withSkill: 1, reading: 'The model already knew it' },
  { skill: 'agentic-orchestration', without: 1, withSkill: 0.75, reading: 'Worse with the skill' },
  { skill: 'hooks-automation', without: 0.38, withSkill: 0.25, reading: 'The skill never loaded' },
  { skill: 'feynman-thinking', without: 0, withSkill: 0, reading: 'Invalid test, needs a rerun' },
  { skill: 'loop-designer', without: 0, withSkill: 0, reading: 'Invalid test, needs a rerun' },
] as const

export const evalResultsUrl = `${LIBRARY_URL}/blob/main/packs/skills-with-evals/RESULTS.md`

export const evalKitCommand = `git clone --depth 1 ${LIBRARY_URL}.git
node claude-skills-library/packs/skills-eval-kit/bin/skills-eval.mjs ~/.claude/skills`

export const evalKitOutput = `skills-eval-kit 0.1.0: 151 skill(s) in free-skills

CHECK    SKILLS  TITLE
TRG005   3       Description overlaps another skill
SIZE001  13      SKILL.md body over 500 lines

pass 122 · warn 29 · fail 0`
