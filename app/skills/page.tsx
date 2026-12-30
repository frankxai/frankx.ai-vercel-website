import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { EmailSignup } from '@/components/email-signup'
import JsonLd, { buildFAQPageData } from '@/components/seo/JsonLd'
import { InstallPanel } from './InstallPanel'
import {
  evalKitCommand,
  evalKitOutput,
  evalResults,
  evalResultsUrl,
} from './skills-data'

const primitiveRows = [
  {
    primitive: 'Skill (`SKILL.md`)',
    mechanism: 'Markdown folder with YAML frontmatter; the description stays in context for routing, the body loads when the task matches or you type /name.',
    scope: 'Domain standards, repeatable checklists, brand voice, framework rules.',
    contextCost: 'Model-invocable skills add a name and description to the skill listing (description plus when_to_use is cut off at 1,536 characters); the body loads only on use.',
  },
  {
    primitive: 'Plugin (`/plugin`)',
    mechanism: 'Installable bundle packaging skills, slash commands, subagents, hooks, and MCP configs from a marketplace repo.',
    scope: 'Versioned distribution across teams, IDEs (VS Code, JetBrains), and repositories.',
    contextCost: 'Depends on bundled components; skills inside plugins stay lazy-loaded.',
  },
  {
    primitive: 'Slash command (`.claude/commands/`)',
    mechanism: 'Single-file prompt invoked with `/command-name`. Commands are now merged into skills: `.claude/commands/ship.md` and `.claude/skills/ship/SKILL.md` both create `/ship`.',
    scope: 'Deterministic operator workflows such as `/ship`, `/handover`, or `/review`.',
    contextCost: 'Same as a skill. With `disable-model-invocation: true` its description leaves the listing and it runs only when you type /name.',
  },
  {
    primitive: 'Subagent (`.claude/agents/`)',
    mechanism: 'Isolated context window with its own system prompt, tool allowlist, and model assignment.',
    scope: 'Parallel research, independent code review, and bounded multi-file tasks.',
    contextCost: 'Separate token budget; returns a compact summary to the parent session.',
  },
  {
    primitive: 'MCP server (`.mcp.json`)',
    mechanism: 'JSON-RPC process or HTTP endpoint exposing live tools, schemas, and external API actions.',
    scope: 'Database queries, browser inspection, issue trackers, design systems, and cloud APIs.',
    contextCost: 'Tool schemas load into context unless lazy-loaded by the harness.',
  },
]

const guideCards = [
  {
    title: 'Claude Code templates & starter kit',
    description: 'Copy-paste CLAUDE.md, .claude/settings.json, SKILL.md, and hook templates for new repositories.',
    href: '/guides/claude-code-templates-starter-kit',
  },
  {
    title: 'Claude Code plugins vs skills',
    description: 'When to author a standalone SKILL.md folder versus shipping a marketplace plugin across VS Code, JetBrains, and Codex.',
    href: '/guides/claude-code-plugins-vs-skills',
  },
  {
    title: 'Best MCP servers for Claude Code & business workflows',
    description: 'Production MCP stack for engineering, analytics, CRM, and publishing with authentication and token-budget checks.',
    href: '/guides/mcp-servers-claude-code-business',
  },
  {
    title: 'AI-agent-ready website checklist',
    description: 'Verify llms.txt, AI search crawlers, JSON-LD entity graphs, and WebMCP discovery on your own domain.',
    href: '/guides/ai-agent-ready-website-checklist',
  },
  {
    title: '10 Claude Code skills worth installing first',
    description: 'Field notes from six months of daily Next.js, TypeScript, SEO, and accessibility shipping.',
    href: '/blog/claude-code-skills-2026-the-10-you-need',
  },
  {
    title: 'LLM gateway architecture guide',
    description: 'Routing, fallback chains, spend caps, and OpenTelemetry traces across Claude, Gemini, and OpenAI.',
    href: '/blog/llm-gateway-architecture-guide',
  },
]

const skillsFaqs = [
  {
    question: 'Is it safe to install a skill from someone else?',
    answer:
      'Read it first. A skill is text your agent will follow, and any scripts in its folder run with the permissions your agent already has. Open the SKILL.md and the scripts folder on GitHub, then install one skill at a time so you know what changed. The installer itself, the open source `skills` CLI, sends anonymous usage data unless you set `DISABLE_TELEMETRY=1`.',
  },
  {
    question: 'What is a Claude Code skill (`SKILL.md`)?',
    answer:
      'A Claude Code skill is a directory containing a SKILL.md file with YAML frontmatter plus optional scripts, templates, and reference files. Every frontmatter field is optional; `description` is the one to write well, and `name` defaults to the folder name. Claude keeps the name and description in a short listing and reads the full instructions when the task matches.',
  },
  {
    question: 'Where do Claude Code skills live on disk?',
    answer:
      'Project-scoped skills live in `.claude/skills/<skill-name>/SKILL.md` inside your repository so every contributor shares them through Git. Personal skills shared across repositories live in `~/.claude/skills/<skill-name>/SKILL.md`.',
  },
  {
    question: 'How do Claude Code skills differ from plugins and MCP servers?',
    answer:
      'A skill teaches the model how to perform a workflow using markdown instructions and local scripts. An MCP server connects the model to external tools or live data sources over JSON-RPC or HTTP. A plugin packages skills, commands, hooks, subagents, and MCP configurations into a single installable unit.',
  },
  {
    question: 'Do SKILL.md files work in Codex, Gemini CLI, and Cursor?',
    answer:
      'Yes. The open Agent Skills directory layout (`SKILL.md` with YAML frontmatter and optional `scripts/` and `references/` folders) works across Claude Code, OpenAI Codex CLI, Gemini CLI, OpenCode, Antigravity, and Cursor adapters.',
  },
  {
    question: 'Can I install the whole library as a Claude Code plugin?',
    answer:
      'Yes. In Claude Code run `/plugin marketplace add frankxai/claude-skills-library`, then open `/plugin` and install the library from the list. Every skill adds its name and description to your context, so start with one if you are unsure.',
  },
  {
    question: 'How do I remove a skill?',
    answer:
      'Delete its folder. For a project install in Claude Code that is `.claude/skills/<skill-name>`. Codex, Gemini CLI and Cursor installs from this page go to `.agents/skills/<skill-name>`.',
  },
]

const skillAnatomySnippet = `---
name: release-contract-check
description: Verify Next.js build, internal links, JSON-LD schema, and WCAG contrast before opening a pull request. Use when shipping routes or MDX guides.
---

# Release contract check

## Steps
1. Run \`pnpm run type-check\` and \`pnpm run content:check\`.
2. Inspect canonical URLs and JSON-LD blocks on every changed route.
3. Verify keyboard focus states and heading hierarchy (\`h1\` then \`h2\` then \`h3\`).
4. Summarize test output in the pull request body.`

const folderParts = [
  { name: 'SKILL.md', role: 'The description that decides when the skill loads, then the steps to follow.' },
  { name: 'scripts/', role: 'Optional Python, Bash or Node checks. The agent runs them and reads the output.' },
  { name: 'references/', role: 'Optional longer material, opened only when a step needs it.' },
]

const textLink =
  'rounded text-emerald-300 underline decoration-emerald-300/40 underline-offset-4 transition-colors hover:text-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300'

const sectionTitle = 'font-display text-3xl font-semibold tracking-tight text-white [text-wrap:balance] sm:text-4xl'

const codeBlock =
  'whitespace-pre-wrap break-words font-mono text-sm leading-relaxed'

/** Renders the `backticked` parts of a data string as code. */
function withCode(text: string) {
  return text.split('`').map((part, index) =>
    index % 2 ? (
      <code key={index} translate="no" className="break-words font-mono text-[0.92em] text-white">
        {part}
      </code>
    ) : (
      part
    ),
  )
}

export default function SkillsPage() {
  return (
    <main className="min-h-screen bg-[#0a0a0b] text-white">
      <JsonLd
        type="CollectionPage"
        id="skills-collection-jsonld"
        data={{
          '@id': 'https://www.frankx.ai/skills#collection',
          name: 'Claude Code Skills & Agent Skill Library',
          description:
            'Install open SKILL.md skills for Claude Code, Codex, Gemini CLI and Cursor, read their test results, and build your own.',
          url: 'https://www.frankx.ai/skills',
          isPartOf: { '@id': 'https://www.frankx.ai/#website' },
          author: { '@id': 'https://www.frankx.ai/#frank-riemer' },
        }}
      />
      <JsonLd type="FAQPage" id="skills-faq-jsonld" data={buildFAQPageData(skillsFaqs)} />

      <section className="mx-auto grid max-w-6xl gap-7 px-6 pb-20 pt-20 sm:gap-10 sm:pt-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16 lg:pb-28 lg:pt-28">
        <div className="min-w-0 lg:pt-6">
          <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight [text-wrap:balance] sm:text-5xl lg:text-6xl">
            Install a Claude Code skill with one command
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed sm:mt-6 text-white/75">
            A skill is a folder of written instructions your coding agent opens when a task needs it. Choose a job and
            copy the command. These six are free and MIT licensed, and you can read each one first.
          </p>
          <a href="#results" className={`mt-5 hidden text-base sm:inline-block ${textLink}`}>
            See the test scores, including the failures
          </a>
        </div>
        <InstallPanel />
      </section>

      <section id="results" className="scroll-mt-24 border-t border-white/5">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-x-16 lg:py-28">
          <div className="min-w-0">
            <h2 className={sectionTitle}>See the test scores before you install</h2>
            <p className="mt-5 text-base leading-relaxed text-white/75">
              Seven skills have been tested so far, and none has passed yet. On 6 October 2026 one model answered the same
              prompts with and without them. A pass needs a score of 0.8 or higher and a better result than the model
              alone.
            </p>
            <p className="mt-4 text-base leading-relaxed text-white/75">
              There were at most four runs per side, so read a gap as a hint. The two that improved most are{' '}
              <span translate="no" className="whitespace-nowrap">langgraph-patterns</span> and <span translate="no" className="whitespace-nowrap">ai-architect-review</span>.
            </p>
            <p className="mt-4 text-base leading-relaxed text-white/75">
              Four of the six skills you can install above are in the table, and one of those four had an invalid test.{' '}
              <span translate="no" className="whitespace-nowrap">nextjs-expert</span> and <span translate="no" className="whitespace-nowrap">model-routing</span> have no score yet.
            </p>
            <a href={evalResultsUrl} target="_blank" rel="noopener noreferrer" className={`mt-6 inline-block text-base ${textLink}`}>
              Read the method and every failure
            </a>
          </div>
          <table className="w-full border-collapse self-start text-left text-sm sm:text-base lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <caption className="sr-only">Average score with and without each skill, from 0 to 1</caption>
            <thead>
              <tr className="border-b border-white/15 text-sm text-white/65">
                <th scope="col" className="py-3 pr-3 font-medium">Skill</th>
                <th scope="col" className="px-2 py-3 text-right font-medium">Without</th>
                <th scope="col" className="py-3 pl-2 text-right font-medium sm:pr-6">With</th>
                <th scope="col" className="hidden py-3 font-medium sm:table-cell">What happened</th>
              </tr>
            </thead>
            <tbody>
              {evalResults.map((row) => (
                <tr key={row.skill} className="border-b border-white/[0.07] align-top">
                  <th scope="row" className="py-3.5 pr-3 font-normal">
                    <span translate="no" className="break-words font-mono text-sm text-white">{row.skill}</span>
                    <span className="mt-1 block text-sm text-white/60 sm:hidden">{row.reading}</span>
                  </th>
                  <td className="px-2 py-3.5 text-right tabular-nums text-white/65">{row.without.toFixed(2)}</td>
                  <td className="py-3.5 pl-2 text-right tabular-nums text-white sm:pr-6">{row.withSkill.toFixed(2)}</td>
                  <td className="hidden py-3.5 text-white/70 sm:table-cell">{row.reading}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="min-w-0 border-t border-white/10 pt-8">
            <h3 className="text-lg font-semibold text-white">Get the FrankX newsletter</h3>
            <p className="mb-5 mt-2 text-base leading-relaxed text-white/75">
              Research, builds and field notes, sent occasionally.
            </p>
            <EmailSignup compact listType="newsletter" source="skills-hub" buttonText="Subscribe" />
          </div>
        </div>
      </section>

      <section className="border-t border-white/5">
        <div className="mx-auto max-w-6xl px-6 py-20 lg:py-28">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div className="min-w-0">
              <h2 className={sectionTitle}>Check the skills you already have</h2>
              <p className="mt-5 text-base leading-relaxed text-white/75">
                The free kit reads a folder of skills and reports overlapping descriptions, oversized files, broken
                references and text that looks like a secret. It needs Node, makes no model calls, and sends nothing
                from your machine.
              </p>
              <pre translate="no" className={`mt-6 rounded-2xl border border-white/10 bg-[#050a12] p-5 text-emerald-200 ${codeBlock}`}>
                <code>{evalKitCommand}</code>
              </pre>
              <p className="mt-4 text-sm leading-relaxed text-white/65">
                It checks how a skill is written. It cannot tell you whether the skill helps.
              </p>
            </div>
            <figure className="min-w-0 lg:pt-2">
              <pre translate="no" className="overflow-x-auto rounded-2xl border border-white/10 bg-[#050a12] p-5 font-mono text-xs leading-relaxed text-white/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 sm:text-sm" tabIndex={0} aria-label="Example output from the kit">
                <code>{evalKitOutput}</code>
              </pre>
              <figcaption className="mt-3 text-sm text-white/60">
                Two of the warnings from my own library, 29 December 2026.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="border-t border-white/5">
        <div className="mx-auto max-w-6xl px-6 py-20 lg:py-28">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
            <div className="min-w-0">
              <h2 className={sectionTitle}>What goes inside a SKILL.md folder</h2>
              <p className="mt-5 text-base leading-relaxed text-white/75">
                Your agent keeps only the name and description in view. When a task matches the description, it opens the
                rest. A vague description means the skill never loads.
              </p>
              <dl className="mt-7">
                {folderParts.map((part) => (
                  <div key={part.name} className="border-t border-white/10 py-4">
                    <dt translate="no" className="font-mono text-sm text-emerald-200">{part.name}</dt>
                    <dd className="mt-1.5 text-base leading-relaxed text-white/70">{part.role}</dd>
                  </div>
                ))}
              </dl>
              <Link
                href="/skills/builder"
                className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-6 py-2.5 text-base font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                Write your own skill
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <figure className="min-w-0 self-start rounded-2xl border border-white/10 bg-[#050a12] p-5 sm:p-7">
              <figcaption translate="no" className="break-words border-b border-white/10 pb-4 font-mono text-sm text-white/60">
                .claude/skills/release-contract-check/SKILL.md
              </figcaption>
              <pre translate="no" className={`mt-5 text-white/85 ${codeBlock}`}>
                <code>{skillAnatomySnippet}</code>
              </pre>
            </figure>
          </div>
        </div>
      </section>

      <section className="border-t border-white/5">
        <div className="mx-auto max-w-6xl px-6 py-20 lg:py-28">
          <h2 className={`max-w-3xl ${sectionTitle}`}>Skill, plugin, slash command, subagent or MCP server</h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/75">
            Start with a skill when the agent needs instructions. Use an MCP server when it needs live data, and a
            subagent when work should happen in a separate context.
          </p>
          <div
            className="relative mt-10 overflow-x-auto rounded-2xl border border-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            tabIndex={0}
            role="region"
            aria-label="Comparison table, scrolls sideways"
          >
            <table className="w-full min-w-[56rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.04] text-white/90">
                  <th scope="col" className="w-[18%] px-4 py-3.5 font-semibold">Type</th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">How it works</th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">Use it for</th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">Effect on context</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-white/75">
                {primitiveRows.map((row) => (
                  <tr key={row.primitive} className="align-top">
                    <th scope="row" className="px-4 py-4 font-medium text-white">{withCode(row.primitive)}</th>
                    <td className="px-4 py-4 leading-relaxed">{withCode(row.mechanism)}</td>
                    <td className="px-4 py-4 leading-relaxed">{withCode(row.scope)}</td>
                    <td className="px-4 py-4 leading-relaxed">{withCode(row.contextCost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 flex flex-col gap-3 text-base sm:flex-row sm:flex-wrap sm:gap-x-8">
            <Link href="/ask/claude-skills-vs-agents" className={textLink}>Claude skills vs subagents</Link>
            <Link href="/ask/claude-code-plugins-vs-skills" className={textLink}>Claude Code plugins vs skills</Link>
            <Link href="/ai-architecture" className={textLink}>AI architecture blueprints</Link>
          </div>
        </div>
      </section>

      <section className="border-t border-white/5">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 lg:grid-cols-[minmax(0,0.6fr)_minmax(0,1.4fr)] lg:gap-16 lg:py-28">
          <div className="min-w-0">
            <h2 className={sectionTitle}>Guides for the next step</h2>
            <p className="mt-5 text-base leading-relaxed text-white/75">
              Templates and files to download are in{' '}
              <Link href="/vault" className={textLink}>the vault</Link>.
            </p>
          </div>
          <ul className="min-w-0">
            {guideCards.map((card) => (
              <li key={card.href} className="border-t border-white/10 last:border-b">
                <Link
                  href={card.href}
                  className="group block rounded-lg py-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                >
                  <h3 className="text-lg font-semibold text-white transition-colors group-hover:text-emerald-200">{card.title}</h3>
                  <p className="mt-1.5 text-base leading-relaxed text-white/65">{card.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-white/5">
        <div className="mx-auto max-w-3xl px-6 py-20 lg:py-28">
          <h2 className={sectionTitle}>Questions about skills</h2>
          <div className="mt-8">
            {skillsFaqs.map((faq) => (
              <details key={faq.question} className="group border-t border-white/10 last:border-b">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 rounded-lg py-5 text-lg font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 [&::-webkit-details-marker]:hidden">
                  <h3>{withCode(faq.question)}</h3>
                  <span aria-hidden className="shrink-0 text-2xl font-light text-emerald-300">
                    <span className="group-open:hidden">+</span>
                    <span className="hidden group-open:inline">−</span>
                  </span>
                </summary>
                <p className="pb-6 text-base leading-relaxed text-white/75">{withCode(faq.answer)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-white/5 bg-[#050a12]">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-20 lg:flex-row lg:items-end lg:justify-between lg:gap-16 lg:py-28">
          <div className="min-w-0">
            <h2 className={sectionTitle}>Get your agent setup reviewed</h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75">
              I work with teams as a fractional AI Architect: architecture reviews, design sessions and team coaching.
              If you would rather build alongside other people, look at the{' '}
              <Link href="/inner-circle" className={textLink}>Inner Circle</Link>.
            </p>
          </div>
          <Link
            href="/work-with-me"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-emerald-400 px-7 py-3 text-base font-semibold text-[#07120d] transition-colors hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050a12] lg:self-auto"
          >
            See how I work
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>
    </main>
  )
}
