/**
 * Agent Ready method: five lenses, twenty checks, one next move.
 *
 * Spec: Operation First Light, service offers (17 Dec 2026), offer A2.
 * Lexicon source: Portfolio Strategy and Signature Lexicon §2 (Agent Ready
 * Website, Business, Business Model, Workforce, Leadership). "Operations" is
 * the plain name used here for "Agent Ready Business".
 *
 * No claim of empirical validation or certification. Scores describe
 * readiness to delegate real work to agents, not quality of the company.
 */

export type LensId = 'website' | 'operations' | 'business-model' | 'workforce' | 'leadership'

/** observed = verified artifact or live probe; stated = self-reported; unknown = not answered */
export type Evidence = 'observed' | 'stated' | 'unknown'

export interface Check {
  id: string
  lens: LensId
  question: string
  /** What a 5 looks like, in one line. */
  exemplar: string
  /** The 30-day move recommended when this check is the binding constraint. */
  move: string
}

export interface Lens {
  id: LensId
  name: string
  promise: string
}

export const STAGES = [
  'Not started',
  'Literacy',
  'Fluency',
  'Creation',
  'Orchestration',
  'Excellence',
] as const

export type StageName = (typeof STAGES)[number]

export const LENSES: readonly Lens[] = [
  { id: 'website', name: 'Website', promise: 'Agents can find, read and safely act on what you publish.' },
  { id: 'operations', name: 'Operations', promise: 'One real workflow can be handed to agents with a human in charge.' },
  { id: 'business-model', name: 'Business model', promise: 'AI changes what you sell, what it costs and how buyers find you.' },
  { id: 'workforce', name: 'Workforce', promise: 'People communicate, collaborate and create with AI as a habit.' },
  { id: 'leadership', name: 'Leadership', promise: 'Someone owns it, the rules are written and progress is reviewed.' },
]

export const CHECKS: readonly Check[] = [
  // Website: measured by the existing 6-pillar scorer where possible.
  { id: 'web-discovery', lens: 'website', question: 'AI crawlers are allowed and a curated llms.txt points to your canonical pages.', exemplar: 'robots.txt and llms.txt reviewed this quarter.', move: 'Publish an llms.txt that lists your ten most useful pages and allow the AI crawlers you want.' },
  { id: 'web-structure', lens: 'website', question: 'Key pages render server-side with structured data and a clean Markdown version.', exemplar: 'Schema.org on every offer page; Markdown on request.', move: 'Add structured data and a Markdown view to the one page that sells.' },
  { id: 'web-action', lens: 'website', question: 'Agents have a typed way to act: an MCP server card, WebMCP tools or an API catalog.', exemplar: 'Read-only tools published and documented.', move: 'Expose one read-only tool, such as availability or catalogue search, and document it.' },
  { id: 'web-safety', lens: 'website', question: 'Payments, credentials and private routes fail closed behind human approval.', exemplar: 'No agent path to money or private data without a person.', move: 'List every route that moves money or data and put a human approval in front of each.' },
  // Operations
  { id: 'ops-workflow', lens: 'operations', question: 'One workflow is mapped end to end, with an owner, inputs, outputs and a definition of done.', exemplar: 'A written map someone else could run.', move: 'Map one weekly workflow on a single page: owner, steps, inputs, outputs, done.' },
  { id: 'ops-data', lens: 'operations', question: 'Agents can reach the data that workflow needs, with permissions narrower than a person’s.', exemplar: 'Scoped, read-only access by default.', move: 'Give the workflow’s agent read-only access to the two sources it needs, nothing else.' },
  { id: 'ops-approval', lens: 'operations', question: 'Irreversible actions (send, pay, publish, delete) need a named person’s approval.', exemplar: 'Approval gates logged.', move: 'Write the four irreversible actions in that workflow and who approves each.' },
  { id: 'ops-review', lens: 'operations', question: 'Agent output is checked against a written standard, and the results are recorded.', exemplar: 'A review log with pass rates.', move: 'Write a ten-line quality standard and log twenty reviewed outputs against it.' },
  // Business model
  { id: 'bm-unit-cost', lens: 'business-model', question: 'You know what AI changes in the cost or time of delivering your core offer.', exemplar: 'Measured before and after on real jobs.', move: 'Time five real jobs with and without AI and write the difference down.' },
  { id: 'bm-offer', lens: 'business-model', question: 'Your offer or pricing reflects what AI now lets you deliver.', exemplar: 'At least one offer redesigned around it.', move: 'Redesign one offer around the faster delivery and test the new terms with three buyers.' },
  { id: 'bm-distribution', lens: 'business-model', question: 'Buyers’ own assistants can find, compare and start buying from you.', exemplar: 'Offers legible to agents, with a human checkout.', move: 'Ask three AI assistants to recommend a provider like you and fix what they get wrong.' },
  { id: 'bm-asset', lens: 'business-model', question: 'You own something AI makes more valuable: data, method, library or audience.', exemplar: 'A named asset with a plan to compound it.', move: 'Name the asset, decide who maintains it and add to it every week.' },
  // Workforce (the 3Cs plus learning)
  { id: 'wf-communication', lens: 'workforce', question: 'People brief AI clearly: context, constraints, examples and a definition of done.', exemplar: 'Shared briefing templates in use.', move: 'Agree one briefing template and use it for every delegated task for a month.' },
  { id: 'wf-collaboration', lens: 'workforce', question: 'Prompts, skills and reviews are shared, not kept in personal chats.', exemplar: 'A team skills library with owners.', move: 'Start a shared skills library with the five prompts people already reuse.' },
  { id: 'wf-creation', lens: 'workforce', question: 'People build their own small tools and agents for their own work.', exemplar: 'Several people have shipped one.', move: 'Run a two-hour build session where each person makes one tool for their own job.' },
  { id: 'wf-learning', lens: 'workforce', question: 'There is a regular time to learn and show what works.', exemplar: 'A fortnightly show-and-tell.', move: 'Book a 30-minute fortnightly demo where one person shows a real use.' },
  // Leadership
  { id: 'ld-owner', lens: 'leadership', question: 'A named person owns AI adoption, with time and budget to do it.', exemplar: 'Owner with protected hours.', move: 'Name an owner and give them four protected hours a week for a quarter.' },
  { id: 'ld-rules', lens: 'leadership', question: 'Written rules say what AI may do, with which data, and who decides exceptions.', exemplar: 'A one-page policy people actually read.', move: 'Write a one-page policy: allowed, not allowed, ask first. Review it in 90 days.' },
  { id: 'ld-investment', lens: 'leadership', question: 'Spending on AI is tied to outcomes, with a stop rule.', exemplar: 'Each pilot has a budget, a measure and an end date.', move: 'Give each running pilot a budget, a measure and a date to stop or continue.' },
  { id: 'ld-review', lens: 'leadership', question: 'Leaders review evidence of AI work monthly, not activity reports.', exemplar: 'Monthly evidence review with decisions.', move: 'Hold one monthly review where each pilot shows evidence and gets a decision.' },
]

/** Constraint ordering when scores tie: the foundations go first. */
export const LENS_PRIORITY: readonly LensId[] = ['leadership', 'operations', 'workforce', 'business-model', 'website']
