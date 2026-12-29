/**
 * Applied AI Career Navigator 2027: the whole method, as data and pure functions.
 *
 * It orders what to work on next. It does not score a person, predict hiring or
 * claim to assess anyone. The ordering rule is small enough to read:
 *
 *   need = how central the capability is to the target role (1-3)
 *        - what the visitor's background usually already covers (0-2)
 *        - what they say they have already done (0-2)
 *
 * The three highest needs become the priorities, ties broken by the order below.
 */

export const NAVIGATOR_VERSION = '2027.1'
export const POSTINGS_READ_ON = '29 December 2026'

export type BackgroundId =
  | 'cloud-architect'
  | 'solution-engineer'
  | 'consultant'
  | 'software-engineer'
  | 'ml-practitioner'
  | 'technical-founder'

export type AmbitionId =
  | 'applied-ai-architect'
  | 'forward-deployed-engineer'
  | 'applied-ai-engineer'
  | 'internal-lead'

export type CapabilityId =
  | 'evaluation'
  | 'discovery'
  | 'agents-tools'
  | 'production-code'
  | 'authority-security'
  | 'context-retrieval'
  | 'architecture-story'
  | 'cost-reliability'

export type ProofId = 'shipped' | 'eval' | 'discovery' | 'code' | 'permissions'
export type ProofAnswer = 'yes' | 'partly' | 'no'
export type ProofAnswers = Partial<Record<ProofId, ProofAnswer>>

export interface Source {
  label: string
  href: string
}

export const SOURCES = {
  anthropicFde: {
    label: 'Anthropic, Forward Deployed Engineer',
    href: 'https://job-boards.greenhouse.io/anthropic/jobs/5302966008',
  },
  anthropicArchitect: {
    label: 'Anthropic, Applied AI Architect, Commercial',
    href: 'https://job-boards.greenhouse.io/anthropic/jobs/5192805008',
  },
  openaiFde: {
    label: 'OpenAI, Forward Deployed Engineer, London',
    href: 'https://openai.com/careers/forward-deployed-engineer-london-london-uk/',
  },
} satisfies Record<string, Source>

export const BACKGROUNDS: Record<BackgroundId, { label: string; short: string; advantage: string }> = {
  'cloud-architect': {
    label: 'Cloud or solution architect',
    short: 'cloud architect',
    advantage:
      'You already design systems other people have to run. Most applied AI teams are short of exactly that.',
  },
  'solution-engineer': {
    label: 'Solution or sales engineer',
    short: 'solution engineer',
    advantage:
      'You can already sit with a customer, find the real problem and show something that works. Pre-sales AI roles are built on that.',
  },
  consultant: {
    label: 'Technical consultant',
    short: 'technical consultant',
    advantage:
      'You know how a decision moves through a client organisation, which is where many AI pilots stop.',
  },
  'software-engineer': {
    label: 'Software engineer',
    short: 'software engineer',
    advantage:
      'You ship code that other people depend on. All three postings used here ask for that.',
  },
  'ml-practitioner': {
    label: 'Data scientist or ML engineer',
    short: 'ML practitioner',
    advantage:
      'You already think in datasets, baselines and error analysis. That is most of what evaluation work needs.',
  },
  'technical-founder': {
    label: 'Technical founder',
    short: 'technical founder',
    advantage:
      'You have scoped, built and sold something yourself. The Anthropic FDE posting names former technical founders directly.',
  },
}

export const AMBITIONS: Record<
  AmbitionId,
  { label: string; summary: string; sources: Source[] }
> = {
  'applied-ai-architect': {
    label: 'Applied AI architect',
    summary:
      'You advise customers on what to build, prove it with prototypes and evaluations, and guide the design into their stack.',
    sources: [SOURCES.anthropicArchitect],
  },
  'forward-deployed-engineer': {
    label: 'Forward deployed engineer',
    summary:
      'You work inside a customer’s systems and own delivery from discovery to stable production.',
    sources: [SOURCES.anthropicFde, SOURCES.openaiFde],
  },
  'applied-ai-engineer': {
    label: 'Applied AI engineer',
    summary:
      'You build and run the AI features in a product, and you are the person who knows whether they still work.',
    sources: [],
  },
  'internal-lead': {
    label: 'AI lead where I already work',
    summary:
      'You choose which work gets an AI system, make it safe to use and show colleagues the result.',
    sources: [],
  },
}

interface Capability {
  label: string
  why: string
  /** What a stranger could open and check. */
  proof: string
  first48h: string
  resources: Source[]
}

export const CAPABILITIES: Record<CapabilityId, Capability> = {
  evaluation: {
    label: 'Evaluation',
    why: 'All three postings name it. It is how you show that a system works, and how you notice the day it stops.',
    proof: 'A repository where a bad change makes the evaluation fail.',
    first48h:
      'Pick one AI feature you can access. Write ten inputs with the answer you would accept, run them and record every miss.',
    resources: [
      { label: 'Anthropic: Demystifying evals for AI agents', href: 'https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents' },
      { label: 'Hamel Husain: AI evals, everything you need to know', href: 'https://hamel.dev/blog/posts/evals-faq/' },
    ],
  },
  discovery: {
    label: 'Customer discovery',
    why: 'Both forward deployed postings ask for discovery work with customers. A good model on the wrong problem still fails.',
    proof: 'A one-page brief: the task, who does it today, what it costs and what would make you stop.',
    first48h:
      'Ask one person to walk you through a task they repeated this week. Write down each step, each wait and each judgement call.',
    resources: [
      { label: 'AI Architect Academy: system brief module', href: 'https://github.com/frankxai/ai-architect-academy/tree/main/curriculum/production-agent-systems/01-system-brief' },
    ],
  },
  'agents-tools': {
    label: 'Agent and tool design',
    why: 'Anthropic lists MCP servers, sub-agents and agent skills as things its forward deployed engineers hand over.',
    proof: 'One small tool or MCP server that somebody else has installed and used.',
    first48h:
      'Take one internal API you know. Write the tool description an agent would need, then the three ways it could be misused.',
    resources: [
      { label: 'Anthropic: Building effective agents', href: 'https://www.anthropic.com/engineering/building-effective-agents' },
      { label: 'Anthropic: Writing effective tools for agents', href: 'https://www.anthropic.com/engineering/writing-tools-for-agents' },
      { label: 'Model Context Protocol: introduction', href: 'https://modelcontextprotocol.io/docs/getting-started/intro' },
    ],
  },
  'production-code': {
    label: 'Production code',
    why: 'The architect posting expects you to work inside a real codebase. Notebooks alone will not show that. Python is expected in both Anthropic roles.',
    proof: 'A deployed service with tests, logs and a rollback you have used.',
    first48h:
      'Put one existing script behind an endpoint with a test, a timeout and a log line you would want at 3am.',
    resources: [
      { label: 'AI Architect Academy: deployment module', href: 'https://github.com/frankxai/ai-architect-academy/tree/main/curriculum/production-agent-systems/07-deployment' },
    ],
  },
  'authority-security': {
    label: 'Permissions and security',
    why: 'An agent can do whatever its tools can do. Someone has to decide what that is and how to take it back.',
    proof: 'A table of every tool, the credential it runs under and the command that revokes it.',
    first48h:
      'List every tool one agent can call. Mark the ones that change something, then find which credential each uses.',
    resources: [
      { label: 'OWASP Top 10 for Agentic Applications 2026', href: 'https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/' },
      { label: 'Simon Willison: The lethal trifecta', href: 'https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/' },
      { label: 'AI Architect Academy: tool authority lab', href: 'https://github.com/frankxai/ai-architect-academy/tree/main/labs/05-tool-authority-gate' },
    ],
  },
  'context-retrieval': {
    label: 'Context and retrieval',
    why: 'Most wrong answers start with the wrong material in front of the model.',
    proof: 'A before-and-after on the same questions, showing what you changed in the context and what it fixed.',
    first48h:
      'Take three wrong answers from any assistant. For each, check whether the right material was in front of the model at all.',
    resources: [
      { label: 'Anthropic: Effective context engineering for AI agents', href: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents' },
      { label: 'AI Architect Academy: broken RAG lab', href: 'https://github.com/frankxai/ai-architect-academy/tree/main/labs/01-rag-pipeline' },
    ],
  },
  'architecture-story': {
    label: 'Explaining the design',
    why: 'The architect posting asks you to translate between technical and business people. The decision record is where that shows.',
    proof: 'One decision record with the option you rejected and what would change your mind.',
    first48h:
      'Write one page on a technical choice you made this year: the options, what you gave up and what would reverse it.',
    resources: [
      { label: 'Architectural Decision Records', href: 'https://adr.github.io/' },
      { label: 'AI Architect Academy: architecture decision module', href: 'https://github.com/frankxai/ai-architect-academy/tree/main/curriculum/production-agent-systems/02-architecture-decision' },
    ],
  },
  'cost-reliability': {
    label: 'Cost and reliability',
    why: 'A pilot that works at 50 requests a day has to be defended at 5,000.',
    proof: 'A cost per completed task, measured on real runs, with the retry and failure rate beside it.',
    first48h:
      'Take one AI task and work out what a finished, checked result costs, including the minutes a person spends reviewing it.',
    resources: [
      { label: 'Google SRE Book: Service level objectives', href: 'https://sre.google/sre-book/service-level-objectives/' },
      { label: 'AI Architect Academy: cost model module', href: 'https://github.com/frankxai/ai-architect-academy/tree/main/curriculum/production-agent-systems/06-cost-model' },
    ],
  },
}

export const CAPABILITY_ORDER = Object.keys(CAPABILITIES) as CapabilityId[]

/** 3 = central to the role, 2 = expected, 1 = useful. An editorial reading of the postings. */
const ROLE_NEED: Record<AmbitionId, Record<CapabilityId, number>> = {
  'applied-ai-architect': {
    evaluation: 3, discovery: 3, 'agents-tools': 2, 'production-code': 2,
    'authority-security': 2, 'context-retrieval': 2, 'architecture-story': 3, 'cost-reliability': 2,
  },
  'forward-deployed-engineer': {
    evaluation: 3, discovery: 3, 'agents-tools': 3, 'production-code': 3,
    'authority-security': 2, 'context-retrieval': 2, 'architecture-story': 1, 'cost-reliability': 2,
  },
  'applied-ai-engineer': {
    evaluation: 3, discovery: 1, 'agents-tools': 3, 'production-code': 3,
    'authority-security': 2, 'context-retrieval': 3, 'architecture-story': 1, 'cost-reliability': 2,
  },
  'internal-lead': {
    evaluation: 3, discovery: 3, 'agents-tools': 1, 'production-code': 1,
    'authority-security': 3, 'context-retrieval': 1, 'architecture-story': 2, 'cost-reliability': 3,
  },
}

const HEAD_START: Record<BackgroundId, Partial<Record<CapabilityId, number>>> = {
  'cloud-architect': { 'architecture-story': 2, 'cost-reliability': 2, 'authority-security': 1, discovery: 1 },
  'solution-engineer': { discovery: 2, 'architecture-story': 2 },
  consultant: { discovery: 2, 'architecture-story': 1 },
  'software-engineer': { 'production-code': 2, 'cost-reliability': 1, 'agents-tools': 1 },
  'ml-practitioner': { evaluation: 1, 'context-retrieval': 1, 'production-code': 1 },
  'technical-founder': { discovery: 1, 'production-code': 1, 'cost-reliability': 1 },
}

export const PROOFS: Record<ProofId, { question: string; covers: CapabilityId[] }> = {
  shipped: {
    question: 'Real users depend on an AI feature I shipped',
    covers: ['agents-tools', 'context-retrieval'],
  },
  eval: { question: 'I have written an evaluation that stopped a bad release', covers: ['evaluation'] },
  discovery: { question: 'I have led technical discovery with a customer or business team', covers: ['discovery'] },
  code: { question: 'I have shipped production code in the last six months', covers: ['production-code'] },
  permissions: { question: 'I have written down what an agent may and may not do', covers: ['authority-security'] },
}

export const PROOF_ORDER = Object.keys(PROOFS) as ProofId[]

const ANSWER_CREDIT: Record<ProofAnswer, number> = { yes: 2, partly: 1, no: 0 }

export function capabilityNeed(
  capability: CapabilityId,
  background: BackgroundId,
  ambition: AmbitionId,
  answers: ProofAnswers,
): number {
  let credit = 0
  for (const id of PROOF_ORDER) {
    const answer = answers[id]
    if (answer && PROOFS[id].covers.includes(capability)) credit = Math.max(credit, ANSWER_CREDIT[answer])
  }
  return ROLE_NEED[ambition][capability] - (HEAD_START[background][capability] ?? 0) - credit
}

export function rankCapabilities(
  background: BackgroundId,
  ambition: AmbitionId,
  answers: ProofAnswers = {},
): CapabilityId[] {
  return [...CAPABILITY_ORDER].sort(
    (a, b) =>
      capabilityNeed(b, background, ambition, answers) -
        capabilityNeed(a, background, ambition, answers) ||
      CAPABILITY_ORDER.indexOf(a) - CAPABILITY_ORDER.indexOf(b),
  )
}

interface Project {
  title: string
  brief: string
  deliver: string[]
  doneWhen: string
}

export const PROJECTS: Record<AmbitionId, Project> = {
  'applied-ai-architect': {
    title: 'The design review a customer could act on',
    brief:
      'A company wants an assistant that answers supplier contract questions. Write the design you would defend in front of its engineers and its finance lead, with a small prototype behind it.',
    deliver: [
      'One page on the problem, today’s process and the option of not building it',
      'A diagram with the trust boundary drawn on it',
      'Two options compared, with the one you rejected and why',
      'A prototype on ten contracts you wrote yourself, with twenty test questions',
      'Cost per answered question, including review time',
    ],
    doneWhen:
      'Someone who has never met you can read it, find the weakest assumption and rerun the twenty questions.',
  },
  'forward-deployed-engineer': {
    title: 'Ship into somebody else’s system',
    brief:
      'Find one person with a repeated task: a charity, a friend’s company, an open-source project. Put a working tool inside the software they already use, then hand it over.',
    deliver: [
      'Notes from watching the task done by hand',
      'A tool or MCP server running in their environment, with limited permissions',
      'Twenty real cases, anonymised, with the pass rate before and after',
      'A one-page runbook: how to switch it off, who to call, what it costs',
    ],
    doneWhen:
      'They use it for two weeks without you, and you can show one failure and what you changed.',
  },
  'applied-ai-engineer': {
    title: 'A small feature with an evaluation that can fail',
    brief:
      'Build one AI feature that reads documents and takes one action. Then spend as long on the evaluation as you did on the feature.',
    deliver: [
      'A deployed service with a test suite, logs and a timeout',
      'Fifty cases with expected results, ten held back until the end',
      'A CI check that blocks a change when quality drops',
      'A note on one prompt or retrieval change that looked better and scored worse',
    ],
    doneWhen: 'A pull request that quietly breaks the feature gets stopped by your own check.',
  },
  'internal-lead': {
    title: 'One workflow your colleagues keep using',
    brief:
      'Choose one recurring task in your own team. Measure it by hand, run it with AI on material you are allowed to use, and decide together whether it stays.',
    deliver: [
      'A baseline: ten runs by hand, with time and mistakes',
      'The same ten with AI, counting review time',
      'A short rule: what may go in, who checks, when to stop',
      'A decision with a name on it: keep, change or drop',
    ],
    doneWhen: 'A colleague runs it without your help, and your manager can read the result in five minutes.',
  },
}

export interface PlanWeek {
  window: string
  action: string
  proof: string
}

export interface NavigatorPlan {
  background: BackgroundId
  ambition: AmbitionId
  priorities: CapabilityId[]
  later: CapabilityId[]
  project: Project
  weeks: PlanWeek[]
  first48h: string
  resources: Source[]
}

export function buildPlan(
  background: BackgroundId,
  ambition: AmbitionId,
  answers: ProofAnswers = {},
): NavigatorPlan {
  const ranked = rankCapabilities(background, ambition, answers)
  const priorities = ranked.slice(0, 3)
  const project = PROJECTS[ambition]
  const [first, second, third] = priorities.map((id) => CAPABILITIES[id])
  const seen = new Set<string>()
  const resources = priorities
    .flatMap((id) => CAPABILITIES[id].resources)
    .filter((r) => (seen.has(r.href) ? false : (seen.add(r.href), true)))
    .slice(0, 5)

  return {
    background,
    ambition,
    priorities,
    later: ranked.slice(3),
    project,
    first48h: first.first48h,
    resources,
    weeks: [
      { window: 'Days 1–7', action: `Choose the case for “${project.title}” and work on ${first.label.toLowerCase()}.`, proof: first.proof },
      { window: 'Days 8–14', action: `Build the smallest version. Work on ${second.label.toLowerCase()} as you go.`, proof: second.proof },
      { window: 'Days 15–21', action: `Break it on purpose, fix it and work on ${third.label.toLowerCase()}.`, proof: third.proof },
      { window: 'Days 22–30', action: 'Give it to one person who owes you nothing and ask them to find the weak point.', proof: project.doneWhen },
    ],
  }
}

export function planToMarkdown(plan: NavigatorPlan, date: string): string {
  const from = BACKGROUNDS[plan.background]
  const to = AMBITIONS[plan.ambition]
  const lines = [
    `# From ${from.short} to ${to.label === AMBITIONS['internal-lead'].label ? 'AI lead' : to.label.toLowerCase()}`,
    '',
    `Applied AI Career Navigator ${NAVIGATOR_VERSION} · ${date} · https://www.frankx.ai/resources/career-navigator`,
    '',
    '## What you already bring',
    '',
    from.advantage,
    '',
    '## Work on these three first',
    '',
    ...plan.priorities.flatMap((id, i) => [
      `### ${i + 1}. ${CAPABILITIES[id].label}`,
      '',
      CAPABILITIES[id].why,
      '',
      `Proof to aim for: ${CAPABILITIES[id].proof}`,
      '',
    ]),
    `## The project: ${plan.project.title}`,
    '',
    plan.project.brief,
    '',
    ...plan.project.deliver.map((d) => `- [ ] ${d}`),
    '',
    `Done when: ${plan.project.doneWhen}`,
    '',
    '## Thirty days',
    '',
    '| Window | Do | Proof |',
    '| --- | --- | --- |',
    ...plan.weeks.map((w) => `| ${w.window} | ${w.action} | ${w.proof} |`),
    '',
    '## In the next 48 hours',
    '',
    plan.first48h,
    '',
    '## Read these',
    '',
    ...plan.resources.map((r) => `- [${r.label}](${r.href})`),
    '',
    '## How this was made',
    '',
    `A fixed rule ordered the priorities from your background, your goal and what you said you have done. It is not an assessment of you and it does not predict hiring. ${
      to.sources.length
        ? `The role needs are an editorial reading of ${to.sources.map((s) => s.label).join(' and ')}, read on ${POSTINGS_READ_ON}. Postings change, and other employers ask for different things.`
        : 'No posting was used for this role, so the needs are editorial judgement.'
    }`,
  ]
  return `${lines.join('\n')}\n`
}

/** The short version a visitor can attach to a session request. */
export function planSummary(plan: NavigatorPlan): string {
  return [
    `Career navigator: ${BACKGROUNDS[plan.background].label} to ${AMBITIONS[plan.ambition].label}`,
    `Priorities: ${plan.priorities.map((id) => CAPABILITIES[id].label).join(', ')}`,
    `Project: ${plan.project.title}`,
  ].join('\n')
}
