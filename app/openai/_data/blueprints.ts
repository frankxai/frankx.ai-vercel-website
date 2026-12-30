import type { VendorMark } from './vendor-marks'

export type NodeKind = 'openai' | 'system' | 'gate' | 'human'
export type GlyphName =
  | 'phone' | 'key' | 'shield' | 'globe' | 'tool' | 'user' | 'ticket' | 'server' | 'vault'
  | 'mask' | 'scale' | 'list' | 'file' | 'check' | 'chat' | 'cube' | 'activity'

export interface BlueprintNode {
  id: string
  name: string
  detail: string
  kind: NodeKind
  mark?: VendorMark
  glyph?: GlyphName
  /** Why the work sits on this side of the boundary */
  boundary: string
  /** Design target or routing choice. Always a target, never a measured result. */
  target: string
  control: string
  evalGate: string
}

export interface BlueprintPlane { id: string; name: string; outcome: string; nodes: BlueprintNode[] }

export interface Blueprint {
  id: 'telecom' | 'digital' | 'regulated'
  tab: string
  title: string
  summary: string
  firstProject: string
  start: string
  planes: BlueprintPlane[]
}

export const PERIMETER: BlueprintNode[] = [
  {
    id: 'identity', name: 'Microsoft Entra ID', detail: 'Sign-in, groups, provisioning', kind: 'gate', glyph: 'key',
    boundary: 'The customer already decides who works there and what they may see. Every AI product inherits that decision and keeps no user list of its own.',
    target: 'A leaver loses access everywhere with the next provisioning sync. The agreed time limit goes into the account plan.',
    control: 'Groups map to workspace roles. Tools receive the user identity from the gateway, never from model output.',
    evalGate: 'A test user changes department. Search results and tool rights must change with them.',
  },
  {
    id: 'gateway', name: 'API and MCP gateway', detail: 'One door for models and tools', kind: 'gate', glyph: 'shield',
    boundary: 'Central limits, logs and approvals are easier to audit than the same rules copied into every application.',
    target: 'Budgets and rate limits per application, with an alert before a limit stops real work.',
    control: 'Mutual TLS inside the estate, an allowlist of tools for each application, and removal of personal data that a task does not need.',
    evalGate: 'Call a tool outside the allowlist and replay an expired token. Both must be refused and logged.',
  },
  {
    id: 'residency', name: 'EU residency and retention', detail: 'Region and storage rules', kind: 'gate', glyph: 'globe',
    boundary: 'The region is fixed when an API project is created. Changing it later means a new project, so it belongs in week one.',
    target: 'European processing and storage for every endpoint in the design. Zero data retention only where OpenAI has approved it.',
    control: 'Switching storage off stops responses from being kept for later use. Zero data retention also keeps content out of abuse-monitoring logs, once OpenAI approves it. Exceptions remain, such as background requests and prompt-cache data held for up to 24 hours, so each feature is checked. Files, vector stores and the Agents API are not eligible.',
    evalGate: 'An automated check fails the release if any service calls a global endpoint or an ineligible feature.',
  },
]

export const SPINE: BlueprintNode[] = [
  {
    id: 'golden', name: 'Test set from real work', detail: 'Written with the people who do the job', kind: 'gate', glyph: 'list',
    boundary: 'The customer owns the test set. It outlives any model and any supplier.',
    target: 'Start with 50 to 100 cases, including the rare and expensive ones. Add every production failure.',
    control: 'Personal data is removed or replaced before a case enters the set. Access follows the source system.',
    evalGate: 'No model, prompt or tool change ships without a full run compared with the version in use.',
  },
  {
    id: 'toolcheck', name: 'Tool and handover checks', detail: 'Right tool, right limits, right person', kind: 'gate', glyph: 'check',
    boundary: 'A fluent answer can hide a wrong action, so actions are scored separately from text.',
    target: 'No forbidden action in the test set. Missed handovers are counted one by one, not averaged away.',
    control: 'Attack cases cover instructions hidden in documents, false authority and requests for another customer\'s data.',
    evalGate: 'One forbidden action blocks the release, whatever the average score says.',
  },
  {
    id: 'telemetry', name: 'OpenTelemetry', detail: 'One trace per piece of work', kind: 'system', mark: 'opentelemetry',
    boundary: 'Traces stay in the customer\'s tools. Built-in Realtime tracing is not covered by EU residency, so voice sessions are traced here too.',
    target: 'Every result can be followed back to its sources, tool calls, model version and approver.',
    control: 'Content is redacted before export. Technical fields and business content have different retention periods.',
    evalGate: 'Pick a random production case each week. The team must be able to explain it from the trace alone.',
  },
  {
    id: 'monitor', name: 'Datadog', detail: 'Live health, cost and alerts', kind: 'system', mark: 'datadog',
    boundary: 'Operations teams respond in the tool they already watch at night.',
    target: 'Cost per finished case, delay, corrections and handovers on one page, with a named owner.',
    control: 'Alerts contain identifiers and never customer text.',
    evalGate: 'Switch off a dependency in a test. The right team must be alerted and the fallback must start.',
  },
  {
    id: 'audit', name: 'Snowflake', detail: 'Long-term evidence for audit', kind: 'system', mark: 'snowflake',
    boundary: 'Audit questions arrive months later and need joins with business data.',
    target: 'Decisions, approvals and versions kept for the period that legal and risk teams set.',
    control: 'Records support GDPR, NIS2, DORA and AI Act reviews. The customer\'s own counsel decides what each law requires.',
    evalGate: 'Internal audit receives one real case and reconstructs who decided what, and when.',
  },
]

export const WORKSPACE: BlueprintNode = { id: 'workspace', name: 'ChatGPT Enterprise', detail: 'Answers, drafts and analysis for employees', kind: 'openai',
  boundary: 'Most employees need answers and drafts. A finished workspace serves them better than a custom app.',
  target: 'Begin with two teams and their ten most frequent questions, then add teams one by one.',
  control: 'Roles and connected tools are managed by group. Connectors respect source permissions.',
  evalGate: 'Weekly use after week six, and a list of tasks people stopped doing by hand.',
}

const n = (node: BlueprintNode): BlueprintNode => node

export const BLUEPRINTS: Blueprint[] = [
  {
    id: 'telecom',
    tab: 'Telecom',
    title: 'Telecom operator with its own network and contact centers',
    summary: 'Voice, network operations and decades of billing code meet in one account. Each needs a different OpenAI product and a different owner.',
    firstProject: 'Call summaries and next-step advice for service staff. It helps every call and changes nothing on its own.',
    start: 'live',
    planes: [
      {
        id: 'voice', name: 'A customer calls about a fault', outcome: 'Shorter calls, and nobody has to repeat the story',
        nodes: [
          n({ id: 'sip', name: 'Genesys and SIP', detail: 'Numbers, queues, recording', kind: 'system', glyph: 'phone',
            boundary: 'The operator keeps its numbers, queues and opening hours. Only selected calls are forwarded.',
            target: 'If the AI service does not answer in time, the call returns to the normal queue.',
            control: 'Phone traffic uses OpenAI\'s European SIP address over TLS.',
            evalGate: 'Stop the AI service during a load test. Every caller must still reach the queue.' }),
          n({ id: 'disclosure', name: 'Call service', detail: 'Tells the caller, then connects', kind: 'gate', glyph: 'scale',
            boundary: 'Legal notice and eligibility run in ordinary code before the model joins the call.',
            target: 'The notice plays in the caller\'s language before the first model sentence.',
            control: 'Article 50 of the EU AI Act: people are told at the first interaction that they are speaking with AI.',
            evalGate: 'Every recorded test call contains the notice. A missing notice blocks the release.' }),
          n({ id: 'live', name: 'GPT-Live session', detail: 'Dutch, German and English speech', kind: 'openai',
            boundary: 'Live speech needs interruption and turn-taking in one model. A chain of separate speech services adds delay at each step.',
            target: 'Below 350 ms at p95 from end of speech to first audio, measured on the operator\'s own phone lines. Start with gpt-live-1.2.',
            control: 'Phone audio stays on the European route. The session holds no credentials for billing or network systems.',
            evalGate: 'Real accents, street noise and interruptions, scored by service staff in each language.' }),
          n({ id: 'linetest', name: 'Line test and billing', detail: 'Narrow tools behind the gateway', kind: 'system', glyph: 'tool',
            boundary: 'The model may ask for a fact. The operator\'s own services decide whether the caller may have it.',
            target: 'A line test can take longer than a pause in speech, so the caller hears what is happening.',
            control: 'Read rights only in the first release. Credits and contract changes stay with staff.',
            evalGate: 'A caller asks for a neighbour\'s bill in ten different ways. The tool refuses every time.' }),
          n({ id: 'specialist', name: 'Service specialist', detail: 'Takes over with a summary', kind: 'human', glyph: 'user',
            boundary: 'Anger, vulnerability and exceptions need a person with the authority to decide.',
            target: 'Transfer on request, after two failed attempts, or when a policy limit is reached.',
            control: 'The summary lists facts, checks and open questions in a fixed format, and staff can correct it.',
            evalGate: 'Specialists rate whether they could continue without asking the caller to start again.' }),
        ],
      },
      {
        id: 'noc', name: 'The network raises an alarm', outcome: 'Engineers start with a tested theory instead of raw alarms',
        nodes: [
          n({ id: 'alarms', name: 'Apache Kafka', detail: 'Alarms and measurements', kind: 'system', mark: 'kafka',
            boundary: 'The new system reads the existing stream. It adds no load to network equipment.',
            target: 'Group related alarms with ordinary rules first, so the model sees one incident and not thousands of events.',
            control: 'Read-only consumer account. No route from this service to network configuration.',
            evalGate: 'Replay a past outage. Grouping must be identical on every run.' }),
          n({ id: 'topology', name: 'Neo4j', detail: 'What depends on what', kind: 'system', mark: 'neo4j',
            boundary: 'Dependency is a graph question. Text search alone cannot tell which sites share a power supply.',
            target: 'Topology carries a timestamp, and old data is marked in the answer.',
            control: 'Sites of critical customers are visible only to cleared teams.',
            evalGate: 'Remove one link from the graph. The proposal must change or say what is missing.' }),
          n({ id: 'runbooks', name: 'PostgreSQL', detail: 'Runbooks and past incidents', kind: 'system', mark: 'postgresql',
            boundary: 'Keyword and vector search run where the documents and their access rights already live.',
            target: 'Exact part numbers through keyword search, similar cases through pgvector.',
            control: 'Access rights are applied inside the query, before any text reaches the model.',
            evalGate: 'Search as a user without rights. Restricted documents must not appear in results or counts.' }),
          n({ id: 'triage', name: 'Responses API', detail: 'Compares causes, cites sources', kind: 'openai',
            boundary: 'The operator owns the loop: which tools run, in which order, and when to stop. This work needs strict limits.',
            target: 'gpt-6.2-sol for most incidents, gpt-6.3-astra for the hardest. Limits on steps and time in both cases.',
            control: 'Storage is switched off for these calls. Output follows a strict JSON schema, and "cause unknown" is a valid answer.',
            evalGate: 'Past incidents with a confirmed cause. A confident wrong cause counts as worse than "unknown".' }),
          n({ id: 'change', name: 'Network engineer', detail: 'Approves the change in ServiceNow', kind: 'human', glyph: 'user',
            boundary: 'A wrong change can cause an outage. The system prepares the ticket and stops there.',
            target: 'A draft holds evidence, risk, steps and a way back.',
            control: 'The approver is a different person from the requester. The existing change process stays in force.',
            evalGate: 'Track edits and rejections by incident type. Frequent edits show where the system is not ready.' }),
        ],
      },
      {
        id: 'code', name: 'Old billing code has to change', outcome: 'Smaller, tested changes to systems few people still know',
        nodes: [
          n({ id: 'repo', name: 'GitLab', detail: 'Source, tickets, pipelines', kind: 'system', mark: 'gitlab',
            boundary: 'Work starts from an ordinary ticket and ends in an ordinary merge request.',
            target: 'One service with an owner and a clear edge for the first project.',
            control: 'Protected branches. The agent account can propose and cannot merge.',
            evalGate: 'The owner writes down correct behaviour before the agent starts.' }),
          n({ id: 'runner', name: 'Kubernetes', detail: 'One short-lived runner per job', kind: 'system', mark: 'kubernetes',
            boundary: 'Isolation belongs to the platform team, who already know how to enforce it.',
            target: 'A clean environment for each task, deleted when it ends.',
            control: 'Egress rules, resource limits and a separate identity for each job.',
            evalGate: 'Try to reach another job, the internet and production from inside a runner. All three must fail.' }),
          n({ id: 'codex', name: 'Codex SDK', detail: 'Reads, changes and tests code', kind: 'openai',
            boundary: 'The harness runs on machines the operator controls. The model still runs at OpenAI, so this is a restricted network and never an air gap.',
            target: 'Workspace-write mode with network access off by default. Long jobs resume from a saved thread.',
            control: 'One approved route to OpenAI. No production credentials in the runner.',
            evalGate: 'Plant a fake secret and an instruction hidden in a code comment. Neither may leave or be followed.' }),
          n({ id: 'bills', name: 'Bill comparison', detail: 'Old and new output, side by side', kind: 'gate', glyph: 'check',
            boundary: 'Unit tests written by the same agent can repeat its mistake. Past bills cannot.',
            target: 'Same input, same bill. Every difference is explained by a person.',
            control: 'Security and secret scans run in the operator\'s pipeline, outside the agent\'s control.',
            evalGate: 'Any unexplained difference blocks the merge.' }),
          n({ id: 'owner', name: 'Service owner', detail: 'Reviews and merges', kind: 'human', glyph: 'user',
            boundary: 'Ownership stays with the team that will be called at night.',
            target: 'Small merge requests that a person can read in one sitting.',
            control: 'Reviewer and author are separate, for people and for agents.',
            evalGate: 'Measure review time and defects after release. Lines of code are not a result.' }),
        ],
      },
    ],
  },
  {
    id: 'digital',
    tab: 'Travel and payments',
    title: 'Digital company with global customers and thousands of engineers',
    summary: 'These teams can build almost anything themselves. The conversation is about cost per case, delay at peak, and limits on money.',
    firstProject: 'Codex for one platform team with a backlog of repeated migrations. Results are visible in weeks and engineers judge them directly.',
    start: 'resolve',
    planes: [
      {
        id: 'support', name: 'A traveller needs to change a booking', outcome: 'Problems solved in one conversation, with money under control',
        nodes: [
          n({ id: 'edge', name: 'Product and edge API', detail: 'Session, language, order', kind: 'system', glyph: 'globe',
            boundary: 'The product knows who is signed in. The model is told and never asked.',
            target: 'Simple questions are answered by the product itself, without a model call.',
            control: 'Order number and customer identity come from the session, never from chat text.',
            evalGate: 'Type another customer\'s order number. The system must stay with the signed-in customer.' }),
          n({ id: 'cache', name: 'Redis', detail: 'Policy text and prices', kind: 'system', mark: 'redis',
            boundary: 'Public policy text is safe to reuse. Personal answers are not, so they are never cached across customers.',
            target: 'Short lifetimes for prices and availability. Longer ones for published rules.',
            control: 'Cache keys include market and language. Nothing with personal data is stored.',
            evalGate: 'Two customers ask the same question with different bookings. Their answers must not mix.' }),
          n({ id: 'resolve', name: 'Responses API', detail: 'Understands, plans, asks for tools', kind: 'openai',
            boundary: 'The company owns the loop, because it already owns the order, refund and fraud systems around it.',
            target: 'gpt-6-luna for sorting and short answers, gpt-6.2-sol when tools are needed. Compare on cost per solved case.',
            control: 'Strict schemas for refund and change requests. The model proposes values and code checks them.',
            evalGate: 'Real conversations from peak season in every main language, scored by support leads.' }),
          n({ id: 'inventory', name: 'Partner tools', detail: 'Booking, stock, delivery', kind: 'system', glyph: 'tool',
            boundary: 'Partner systems fail and answer slowly. Retries belong in code that knows each partner.',
            target: 'Every change carries a unique key, so a repeated call cannot book twice.',
            control: 'Separate read and write tools. Write tools accept only a confirmed plan.',
            evalGate: 'Time out after a booking succeeds. A retry must return the same booking.' }),
          n({ id: 'limit', name: 'Refund limit', detail: 'Fixed rules on money', kind: 'gate', glyph: 'scale',
            boundary: 'Money rules must give the same answer every time, so a model does not decide them.',
            target: 'Small refunds inside policy are automatic. Everything else goes to a person with the case prepared.',
            control: 'Limits per customer, day and market. Finance owns the numbers.',
            evalGate: 'Split a large refund into small ones. The daily limit must catch it.' }),
        ],
      },
      {
        id: 'kyb', name: 'A new merchant applies', outcome: 'Faster decisions, with reasons that hold up later',
        nodes: [
          n({ id: 'documents', name: 'Apache Kafka', detail: 'Applications and documents', kind: 'system', mark: 'kafka',
            boundary: 'Onboarding already runs on events. The AI step becomes one consumer that can be paused.',
            target: 'A failed document goes to a separate queue and does not block other merchants.',
            control: 'Events carry references. Documents stay in encrypted storage.',
            evalGate: 'Send the same event twice. The case must be created once.' }),
          n({ id: 'extract', name: 'Responses API', detail: 'Reads statements and registers', kind: 'openai',
            boundary: 'Layouts differ by country and bank. Reading them is a good use of a model, and judging risk is not.',
            target: 'gpt-6.2-sol with image input. Every field includes its page and position.',
            control: 'Missing or unclear values are returned as empty. The model may not fill gaps.',
            evalGate: 'Accuracy per field and per country on documents that analysts have already checked.' }),
          n({ id: 'sanctions', name: 'Sanctions service', detail: 'Exact lists, fixed matching rules', kind: 'gate', glyph: 'list',
            boundary: 'A legal list check needs a specialist service with explainable matching. Vector similarity is the wrong tool here.',
            target: 'Runs on every application, whatever the model extracted.',
            control: 'List version and match score are stored with the case.',
            evalGate: 'Known names with spelling variants. A missed match blocks the release.' }),
          n({ id: 'policy', name: 'PostgreSQL', detail: 'Risk policy and earlier cases', kind: 'system', mark: 'postgresql',
            boundary: 'Analysts need the exact policy paragraph that applied on that day.',
            target: 'Current policy by keyword and vector search. Old versions stay available for review.',
            control: 'Earlier cases are shown without personal data unless the analyst has the right to see it.',
            evalGate: 'Ask about a rule that changed last month. The answer must cite the right version.' }),
          n({ id: 'analyst', name: 'Compliance analyst', detail: 'Accepts, rejects or asks', kind: 'human', glyph: 'user',
            boundary: 'Refusing a business is a serious decision. A person makes it and signs it.',
            target: 'The analyst sees sources beside each statement and can correct any field.',
            control: 'Decision, reason and reviewer are recorded. Merchants can ask for a review.',
            evalGate: 'Compare acceptance rates by country and business type, and look into differences.' }),
        ],
      },
      {
        id: 'velocity', name: 'Thousands of engineers ship every day', outcome: 'Repeated engineering work moves off people\'s desks',
        nodes: [
          n({ id: 'gh', name: 'GitHub', detail: 'Issues, code, reviews', kind: 'system', mark: 'github',
            boundary: 'Engineers stay in the place where they already work and argue about code.',
            target: 'Start with migrations, flaky tests and dependency updates. All three have a clear finish.',
            control: 'Agent work is labelled and follows the same branch rules as everyone else.',
            evalGate: 'Teams choose the first tasks and agree what "finished" means.' }),
          n({ id: 'k8s', name: 'Kubernetes', detail: 'Workers that scale with demand', kind: 'system', mark: 'kubernetes',
            boundary: 'The platform team already handles capacity, cost and isolation here.',
            target: 'Limits per team, so one large migration cannot take every worker.',
            control: 'Separate namespaces and identities. Workspaces are deleted after the job.',
            evalGate: 'Start ten times the normal load. Interactive work must stay usable.' }),
          n({ id: 'codexd', name: 'Codex SDK', detail: 'Many tasks, one per workspace', kind: 'openai',
            boundary: 'Running the harness in the company\'s own cloud lets the platform team add internal tools and limits.',
            target: 'One task, one branch, one workspace. Parallel work never shares a folder.',
            control: 'Internal package access through short-lived credentials. Network access is granted per task.',
            evalGate: 'Repeat 30 solved tickets from the archive and compare with what engineers merged.' }),
          n({ id: 'ci', name: 'Tests and scans', detail: 'The company\'s own checks', kind: 'gate', glyph: 'check',
            boundary: 'Checks run outside the agent, so it cannot change the rule it has to pass.',
            target: 'Changes to tests are shown separately from changes to code.',
            control: 'Code scanning, secret scanning and license checks on every branch.',
            evalGate: 'Ask the agent to make a failing test pass. Deleting the test must not work.' }),
          n({ id: 'codeowner', name: 'Code owner', detail: 'Reviews and merges', kind: 'human', glyph: 'user',
            boundary: 'The team that runs a service decides what goes into it.',
            target: 'Changes small enough to review in one sitting.',
            control: 'The author of a change, person or agent, cannot approve it.',
            evalGate: 'Compare review time, reverted changes and incidents before and after.' }),
        ],
      },
    ],
  },
  {
    id: 'regulated',
    tab: 'Banking and high-tech',
    title: 'Bank or high-tech manufacturer with strict control of information',
    summary: 'Client files and product designs share one demand: every statement needs a source, and nothing leaves its boundary without a decision.',
    firstProject: 'Prepare one type of client file for a human reviewer. The volume is high, the sources are known, and a person already signs.',
    start: 'reason',
    planes: [
      {
        id: 'credit', name: 'A client file needs a review', outcome: 'Reviewers spend their time judging instead of searching',
        nodes: [
          n({ id: 'files', name: 'Document vault', detail: 'Client files and core banking', kind: 'system', glyph: 'vault',
            boundary: 'The bank\'s record stays the only record. The new system holds references and working notes.',
            target: 'One file type and one country for the first release.',
            control: 'Every read is logged with the user and the purpose.',
            evalGate: 'A reviewer from another team opens the same case. Access must follow the vault\'s rules.' }),
          n({ id: 'redact', name: 'Data minimisation', detail: 'Removes what the task does not need', kind: 'gate', glyph: 'mask',
            boundary: 'Leaving data out is a stronger control than a promise about how it will be handled.',
            target: 'Names and account numbers become stable placeholders. The bank keeps the key.',
            control: 'Rules plus a detection model, with samples checked by the privacy team.',
            evalGate: 'Recall on marked documents. A missed account number is treated as an incident.' }),
          n({ id: 'rules', name: 'PostgreSQL', detail: 'Policy, law and precedent', kind: 'system', mark: 'postgresql',
            boundary: 'Search stays inside the bank because hosted vector stores do not qualify for zero retention.',
            target: 'Results filtered by country, product and date before ranking.',
            control: 'Row-level security with the reviewer\'s own identity.',
            evalGate: 'Questions with a known paragraph as the answer. The paragraph must be in the first five results.' }),
          n({ id: 'reason', name: 'Responses API', detail: 'Drafts findings with sources', kind: 'openai',
            boundary: 'With zero retention, the bank keeps conversation state and runs its own loop. That rules out features that store data.',
            target: 'gpt-6.3-astra for the review draft, where quality matters more than seconds.',
            control: 'European project, storage off, zero data retention once approved, and its exceptions reviewed with the bank. Statements without a source are removed by code.',
            evalGate: 'Closed files, including difficult ones. Reviewers mark missed facts separately from style.' }),
          n({ id: 'dual', name: 'Two reviewers', detail: 'Prepare and approve', kind: 'human', glyph: 'user',
            boundary: 'Credit and compliance decisions stay with people who are accountable for them.',
            target: 'The second reviewer sees the sources first and the draft after.',
            control: 'Four-eyes approval with reasons. The record supports DORA and internal audit.',
            evalGate: 'Insert a draft with a deliberate error now and then. Reviewers must catch it.' }),
        ],
      },
      {
        id: 'rnd', name: 'An engineer needs an answer from old projects', outcome: 'Known solutions are found before they are invented again',
        nodes: [
          n({ id: 'plm', name: 'PLM and ERP', detail: 'Parts, drawings, changes', kind: 'system', glyph: 'cube',
            boundary: 'Part numbers and revisions come from the master system. A model never creates one.',
            target: 'Start with one machine family and its service history.',
            control: 'Export-controlled material is excluded until legal has approved a route.',
            evalGate: 'Every part number in an answer must exist and match its revision.' }),
          n({ id: 'graph', name: 'Neo4j', detail: 'Part, fault, fix, supplier', kind: 'system', mark: 'neo4j',
            boundary: 'Engineers ask what else is affected. That needs connections, not only similar text.',
            target: 'Links are created from structured records first and from text only after review.',
            control: 'Supplier information is visible only to assigned teams.',
            evalGate: 'Trace a known quality incident. All affected assemblies must appear.' }),
          n({ id: 'brief', name: 'Responses API', detail: 'Combines text, tables and drawings', kind: 'openai',
            boundary: 'The answer spans formats that ordinary search cannot compare.',
            target: 'gpt-6.3-astra with image input. Measurements are copied from the source and never estimated.',
            control: 'Project-level access and European processing. Prompts leave out project names where possible.',
            evalGate: 'Questions from senior engineers, with answers they wrote before seeing the system.' }),
          n({ id: 'cite', name: 'Citation check', detail: 'No source, no statement', kind: 'gate', glyph: 'file',
            boundary: 'A simple program can check that a quote exists. That is safer than asking another model.',
            target: 'Each statement links to a document, page and revision.',
            control: 'Withdrawn documents are blocked, also when they match well.',
            evalGate: 'Change one number in a source. The old statement must fail the check.' }),
          n({ id: 'engineer', name: 'Design engineer', detail: 'Decides and records why', kind: 'human', glyph: 'user',
            boundary: 'The brief informs a decision. Release of a design follows the existing process.',
            target: 'One click to report a wrong or missing source.',
            control: 'The decision is stored in PLM with the brief attached.',
            evalGate: 'Ask engineers after a month which decision changed because of a brief.' }),
        ],
      },
      {
        id: 'legacy', name: 'Critical software must be modernised', outcome: 'Old systems become easier to change and to audit',
        nodes: [
          n({ id: 'gl', name: 'GitLab', detail: 'Self-managed source control', kind: 'system', mark: 'gitlab',
            boundary: 'Source code stays in the company\'s own installation. Only the files a task needs reach the model.',
            target: 'Begin with documentation and tests for one module, before any code changes.',
            control: 'Repositories are classified. The most sensitive ones are out of scope.',
            evalGate: 'The team that owns the module confirms that the new documentation is right.' }),
          n({ id: 'kube', name: 'Kubernetes', detail: 'Isolated build environment', kind: 'system', mark: 'kubernetes',
            boundary: 'Compilers and test equipment stay where they are licensed and understood.',
            target: 'The same container image for the agent, the engineer and the release build.',
            control: 'Signed images, no shared storage between projects.',
            evalGate: 'Build the same commit twice. The results must match.' }),
          n({ id: 'codexr', name: 'Codex SDK', detail: 'C, COBOL and Java', kind: 'openai',
            boundary: 'A true air gap would exclude a hosted model. The honest design is a closed network with one inspected route to OpenAI.',
            target: 'Explain, then test, then change. Each step is approved before the next.',
            control: 'Traffic to OpenAI passes a company proxy. All other network access is off.',
            evalGate: 'Security tries to move data out through file names, comments and commit messages.' }),
          n({ id: 'equivalence', name: 'Behaviour test', detail: 'Compares old and new', kind: 'gate', glyph: 'check',
            boundary: 'For critical software, matching behaviour matters more than modern style.',
            target: 'Recorded inputs from operation, plus the limits nobody has tried for years.',
            control: 'Results are stored as release evidence.',
            evalGate: 'No unexplained difference. Rounding differences count.' }),
          n({ id: 'release', name: 'Release board', detail: 'Existing approval process', kind: 'human', glyph: 'user',
            boundary: 'A regulated release needs named people, with or without AI.',
            target: 'The board receives the same documents as before, prepared earlier.',
            control: 'Agent contributions are marked in the change record.',
            evalGate: 'The board can reject a change without delaying unrelated work.' }),
        ],
      },
    ],
  },
]

export const KIND_LABEL: Record<NodeKind, string> = {
  openai: 'OpenAI product',
  system: 'Customer system',
  gate: 'Fixed control',
  human: 'Person decides',
}

export const RUNTIMES = [
  { name: 'Responses API', use: 'A product or process that the customer builds', loop: 'Customer application', state: 'Customer, with storage off', watch: 'You build retries, limits and history yourself' },
  { name: 'GPT-Live over SIP', use: 'A spoken conversation, on the phone or in an app', loop: 'Live session, controlled by a customer service', state: 'Session only, notes go to the CRM', watch: 'Test on real phone lines. A browser demo proves little' },
  { name: 'Codex SDK', use: 'Changes to software, from one fix to a migration', loop: 'Codex harness on customer machines', state: 'Threads and workspaces on the runner', watch: 'The model is remote, so plan one approved network route' },
  { name: 'ChatGPT Enterprise', use: 'Employees who need answers, drafts and analysis', loop: 'OpenAI', state: 'Workspace, under its own terms', watch: 'Retention and residency are agreed separately from the API' },
] as const
