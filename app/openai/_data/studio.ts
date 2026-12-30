import type { NodeKind } from './blueprints'

export interface StudioNode {
  id: string
  name: string
  role: string
  kind: NodeKind
  does: string
  boundary: string
  failure: string
}

export interface CostInputs {
  /** Pieces of work per month */
  cases: number
  minutesSaved: number
  /** Share of results that people accept, 0 to 100 */
  accepted: number
  hourlyCost: number
  runCost: number
  fixedCost: number
}

export interface Scenario {
  id: 'knowledge' | 'codex' | 'operations'
  tab: string
  title: string
  objective: string
  people: string[]
  constraints: string[]
  products: { name: string; why: string }[]
  nodes: StudioNode[]
  security: string[]
  evaluation: string[]
  phases: { when: string; what: string; exit: string }[]
  metrics: string[]
  costUnit: string
  cost: CostInputs
}

/** Value counts accepted work only. Rejected results still cost money to run. */
export function monthlyCase(input: CostInputs) {
  const valuePerAccepted = (input.minutesSaved / 60) * input.hourlyCost
  const value = input.cases * (input.accepted / 100) * valuePerAccepted
  const cost = input.cases * input.runCost + input.fixedCost
  const possible = input.cases * valuePerAccepted
  return { value, cost, net: value - cost, breakEven: possible > 0 ? (cost / possible) * 100 : null }
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'knowledge',
    tab: 'Knowledge and workforce',
    title: 'Employees find the right internal answer and can show where it came from',
    objective: 'Cut the time specialists spend answering repeat questions, and give new colleagues a reliable place to start.',
    people: ['Head of operations, who owns the result', 'Security and data protection', 'Works council, where employees are affected', 'Ten people who answer these questions today'],
    constraints: ['Access rights differ by team and country', 'Old and new versions of a policy exist side by side', 'Several languages, often in one conversation'],
    products: [
      { name: 'ChatGPT Enterprise', why: 'A finished workspace for questions, drafts and analysis. People can start before anyone builds software.' },
      { name: 'Responses API', why: 'Added later, for one or two processes that need a fixed format or their own screen.' },
    ],
    nodes: [
      { id: 'k-sign', name: 'Company sign-in', role: 'Who is asking', kind: 'gate', does: 'Uses the existing identity provider, so joiners and leavers are handled where they already are.', boundary: 'The workspace receives groups and roles. It keeps no separate list of employees.', failure: 'If sign-in is down, nobody gets in. There is no local password to fall back on.' },
      { id: 'k-chat', name: 'ChatGPT Enterprise', role: 'Asks, drafts, compares', kind: 'openai', does: 'Understands the question, calls the approved search tool and writes an answer with links.', boundary: 'Only tools that an administrator has allowed for this group are available.', failure: 'If search returns nothing useful, the answer says so and names the team to ask.' },
      { id: 'k-mcp', name: 'Search tool over MCP', role: 'Finds passages', kind: 'system', does: 'Combines keyword and vector search, then returns passages with title, version and date.', boundary: 'Runs in the company network and applies the rights of the person asking inside the query.', failure: 'A timeout is reported as a timeout. The model is told not to answer from memory.' },
      { id: 'k-source', name: 'Source systems', role: 'Documents and tickets', kind: 'system', does: 'Remain the only record. The index points to them and follows their changes.', boundary: 'Withdrawn documents leave the index within an agreed time.', failure: 'An index that falls behind raises an alert before users notice.' },
      { id: 'k-owner', name: 'Content owner', role: 'Corrects the source', kind: 'human', does: 'Sees which questions had no good answer and repairs the document behind them.', boundary: 'Corrections happen in the source system, so everyone benefits.', failure: 'A topic without an owner is taken out of scope until it has one.' },
    ],
    security: ['Access rights are checked during search, before any text reaches the model', 'Groups decide who may use which connected tool', 'Instructions found inside documents are treated as content', 'Retention for the workspace is agreed separately from the API'],
    evaluation: ['100 real questions with an approved answer and source', 'The same question asked by people with different rights', 'Questions that have no answer, to check that the system says so', 'A monthly sample reviewed by content owners'],
    phases: [
      { when: 'Weeks 1 to 3', what: 'Choose two teams, collect questions, connect one source', exit: 'The right passage is found for at least 85 of 100 questions' },
      { when: 'Weeks 4 to 8', what: 'Two teams use it for daily work, with office hours twice a week', exit: 'More than half still use it weekly without reminders' },
      { when: 'Weeks 9 to 16', what: 'Add sources and teams one at a time', exit: 'Every source has an owner and a deletion rule' },
    ],
    metrics: ['Repeat questions that reach specialists', 'Weekly use after week six', 'Answers opened to check the source', 'Questions without a good answer'],
    costUnit: 'questions per month',
    cost: { cases: 12000, minutesSaved: 6, accepted: 60, hourlyCost: 60, runCost: 0.05, fixedCost: 24000 },
  },
  {
    id: 'codex',
    tab: 'Codex in engineering',
    title: 'Engineering teams hand over repeated work and keep control of what ships',
    objective: 'Move migrations, flaky tests and dependency updates off engineers\' desks without lowering the standard for a merge.',
    people: ['VP Engineering, who owns the result', 'Platform team, who runs the environment', 'Application security', 'Two product teams with a real backlog'],
    constraints: ['Different languages, build tools and test quality', 'Private packages and licensed tools', 'Some repositories may not leave a restricted network'],
    products: [
      { name: 'Codex', why: 'Interactive work in the editor, terminal and cloud, for engineers who want help on their own task.' },
      { name: 'Codex SDK', why: 'Repeated jobs started by a ticket or pipeline, on machines the company controls.' },
    ],
    nodes: [
      { id: 'c-ticket', name: 'Ticket with a finish', role: 'Written goal', kind: 'system', does: 'States the behaviour that must change, the files in scope and the checks that must pass.', boundary: 'Tickets without a clear finish stay with an engineer.', failure: 'If the goal turns out to be unclear, the job stops and asks.' },
      { id: 'c-runner', name: 'Isolated workspace', role: 'One job, one branch', kind: 'system', does: 'Creates a clean environment for each job and removes it afterwards.', boundary: 'Network access is off by default. Private packages use short-lived credentials.', failure: 'A crashed job leaves nothing behind except its log and branch.' },
      { id: 'c-codex', name: 'Codex', role: 'Reads, changes, tests', kind: 'openai', does: 'Follows the repository\'s own instructions, edits files, runs tests and explains the change.', boundary: 'Can write inside the workspace. It holds no production access and cannot merge.', failure: 'After a set number of attempts it hands over what it learned.' },
      { id: 'c-checks', name: 'Company pipeline', role: 'Checks it cannot edit', kind: 'gate', does: 'Runs tests, code scanning, secret scanning and license checks on the finished branch.', boundary: 'Runs outside the workspace, so the agent cannot change the rule it has to pass.', failure: 'Changes to tests are shown separately and always need a person.' },
      { id: 'c-review', name: 'Code owner', role: 'Reviews and merges', kind: 'human', does: 'Reads a small change with its evidence and decides.', boundary: 'The author of a change, person or agent, never approves it.', failure: 'A rejected change becomes a new test case for the next job.' },
    ],
    security: ['Runners reach one approved OpenAI route and the internal package registry', 'Repositories are classified, and the most sensitive stay out of scope', 'Fake secrets are planted to test whether anything leaks', 'Agent work carries a label in the history'],
    evaluation: ['30 solved tickets replayed and compared with what engineers merged', 'Hidden instructions placed in code comments and documentation', 'A failing test where deleting it would be the easy way out', 'Rework in the 30 days after merge'],
    phases: [
      { when: 'Weeks 1 to 2', what: 'Replay solved tickets with two teams', exit: 'Teams agree which kinds of work are suitable' },
      { when: 'Weeks 3 to 8', what: 'Live backlog, with a person reviewing every change', exit: 'Review time and rework stay at or below the baseline' },
      { when: 'Weeks 9 to 16', what: 'Platform team offers it as a standard service', exit: 'Teams can start without help from the project' },
    ],
    metrics: ['Time from ticket to merge', 'Share of changes merged without major rework', 'Reverted changes and incidents', 'Review time per change'],
    costUnit: 'suitable tickets per month',
    cost: { cases: 600, minutesSaved: 90, accepted: 55, hourlyCost: 85, runCost: 6, fixedCost: 15000 },
  },
  {
    id: 'operations',
    tab: 'Operations and customers',
    title: 'Customer requests are prepared by a model and settled by the systems that own them',
    objective: 'Resolve routine requests faster, and give staff a complete case when judgment is needed.',
    people: ['Head of customer operations, who owns the result', 'Finance, who sets the limits', 'Risk and data protection', 'Staff who handle these cases today'],
    constraints: ['Order, billing and partner systems with different reliability', 'Personal data and European processing', 'Some decisions must be explained months later'],
    products: [
      { name: 'Responses API', why: 'The company owns the loop, the limits and the format, because the result feeds other systems.' },
      { name: 'GPT-Live', why: 'Added when the same workflow must also work in a spoken conversation.' },
    ],
    nodes: [
      { id: 'o-request', name: 'Customer request', role: 'Mail, chat or form', kind: 'system', does: 'Arrives with the signed-in customer and order already attached by the product.', boundary: 'Identity comes from the session. Text written by the customer cannot change it.', failure: 'Requests without a known customer go straight to staff.' },
      { id: 'o-model', name: 'Responses API', role: 'Prepares the case', kind: 'openai', does: 'Classifies the request, asks for facts through tools and returns a proposal in a strict schema.', boundary: 'It may propose an action. It holds no credentials for the systems behind the tools.', failure: 'Missing facts are returned as missing. Limits on steps and time end a stuck case.' },
      { id: 'o-tools', name: 'Narrow tools', role: 'Order, billing, partner', kind: 'system', does: 'Each tool does one thing and checks the rights of the customer again.', boundary: 'Write tools need a unique key, so a repeated call cannot act twice.', failure: 'A partner timeout is retried by code that knows the partner.' },
      { id: 'o-policy', name: 'Policy check', role: 'Fixed rules on money', kind: 'gate', does: 'Compares the proposal with limits per customer, day and country.', boundary: 'Finance owns the limits and can change them without a new release.', failure: 'When a rule is unclear, the case goes to a person.' },
      { id: 'o-staff', name: 'Case specialist', role: 'Decides the exceptions', kind: 'human', does: 'Receives facts, sources and open questions on one screen.', boundary: 'Every decision is stored with its reason and the version that prepared it.', failure: 'Corrections go into the test set the same week.' },
    ],
    security: ['An API project with European data residency', 'Response storage switched off, with exceptions for each feature checked in advance', 'Personal data that the task does not need is removed first', 'Every tool call is logged with customer, purpose and result'],
    evaluation: ['200 closed cases, including expensive mistakes', 'Attempts to act for another customer', 'Wrong or missing tool results', 'Cost for each case resolved without rework'],
    phases: [
      { when: 'Weeks 1 to 4', what: 'Runs beside staff and changes nothing', exit: 'Proposals match experienced staff on the agreed share of cases' },
      { when: 'Weeks 5 to 10', what: 'Staff approve each proposal with one click', exit: 'No forbidden action, and handling time falls' },
      { when: 'Weeks 11 to 16', what: 'Low-value actions inside policy run automatically', exit: 'Finance confirms the result with its own numbers' },
    ],
    metrics: ['Cases resolved without a second contact', 'Handling time for staff', 'Corrections by type', 'Cost for each resolved case'],
    costUnit: 'requests per month',
    cost: { cases: 20000, minutesSaved: 5, accepted: 50, hourlyCost: 42, runCost: 0.12, fixedCost: 18000 },
  },
]
