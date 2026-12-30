export interface Phase {
  id: string
  days: string
  name: string
  aim: string
  architect: string[]
  director: string[]
  output: string
  gate: string
}

export const PHASES: Phase[] = [
  {
    id: 'discover', days: 'Days 1 to 15', name: 'Find the work worth changing',
    aim: 'Leave with a short list of use cases that a business owner wants and a security team can discuss.',
    architect: ['Interview the sponsor, the people who do the work, security and data owners', 'Watch the current process and record time, errors and handovers', 'Score each idea on value, data, risk and speed of learning', 'Open the residency, retention and identity questions'],
    director: ['Confirm budget owner and decision path', 'Agree which business result matters this year'],
    output: 'Technical account plan with three use cases, a baseline and named owners',
    gate: 'The sponsor picks one use case and says what would make them stop it.',
  },
  {
    id: 'prototype', days: 'Days 16 to 45', name: 'Test before building more',
    aim: 'Learn whether the model does the job on real cases, and whether something simpler does it too.',
    architect: ['Write the test set with the people who do the work', 'Build a small working version with customer engineers', 'Compare it with rules, search or the current process', 'Review attack cases with security'],
    director: ['Keep the sponsor close to real results, good and bad', 'Line up the teams that would use it next'],
    output: 'Working prototype, test results and an estimate of cost per case',
    gate: 'Continue, change the scope or stop. All three are acceptable results.',
  },
  {
    id: 'rollout', days: 'Days 46 to 75', name: 'Release with limits',
    aim: 'Put a first group of users on the system without risking the process they depend on.',
    architect: ['Run beside the current process and compare', 'Connect identity, access rights, traces and alerts', 'Hand implementation to the delivery team with clear acceptance tests', 'Practise the fallback with operations'],
    director: ['Agree training and communication with the business', 'Plan commercial terms around real use'],
    output: 'Limited production release, support model and training for the first group',
    gate: 'Security, operations and the business owner each sign their own part.',
  },
  {
    id: 'expand', days: 'Days 76 to 90 and after', name: 'Show the result and choose the next team',
    aim: 'Use measured results to decide where to expand, and send useful lessons back to OpenAI.',
    architect: ['Compare results with the baseline from the first two weeks', 'Interview people who stopped using it', 'Turn working parts into patterns the next team can reuse', 'Report product gaps with examples to Product and Research'],
    director: ['Review value with the sponsor and finance', 'Agree the next use case and its owner'],
    output: 'Value review, reusable architecture and a ranked list for the next quarter',
    gate: 'The customer\'s own finance or operations team confirms the result.',
  },
]

export type Persona = 'caller' | 'employee' | 'engineer' | 'process'
export type Latency = 'speech' | 'seconds' | 'minutes'
export type Retention = 'standard' | 'zero'
export type Certainty = 'draft' | 'structured' | 'exact'

export interface TriageInput { persona: Persona; latency: Latency; retention: Retention; certainty: Certainty }
export interface TriageResult { runtime: string; reason: string; controls: string[]; tests: string[]; warning?: string }

export const TRIAGE_OPTIONS = {
  persona: { label: 'Who uses it?', options: [['caller', 'Customer'], ['employee', 'Employee'], ['engineer', 'Software engineer'], ['process', 'Background process']] },
  latency: { label: 'How fast must it answer?', options: [['speech', 'Live speech'], ['seconds', 'Seconds'], ['minutes', 'Minutes or longer']] },
  retention: { label: 'What may be stored?', options: [['standard', 'Standard terms'], ['zero', 'Zero retention']] },
  certainty: { label: 'What kind of result?', options: [['draft', 'Draft for a person'], ['structured', 'Structured data'], ['exact', 'Must be exact']] },
} as const

/** Pure so that it can be tested without rendering. */
export function triage({ persona, latency, retention, certainty }: TriageInput): TriageResult {
  const controls: string[] = []
  const tests: string[] = []
  let runtime: string
  let reason: string
  let warning: string | undefined

  if (latency === 'speech') {
    runtime = 'GPT-Live session'
    reason = 'Live speech needs a model that handles interruptions and turn-taking itself.'
    controls.push('Tell people at the start that they are speaking with AI', 'Offer a person at any time')
    tests.push('Recorded calls with accents, noise and interruptions', 'Delay on the real phone line at p95')
    if (persona === 'process') warning = 'A background process has nobody to talk to. Choose seconds or minutes instead.'
    if (persona === 'engineer') warning = 'Voice can explain a change, but Codex should make it.'
  } else if (persona === 'engineer') {
    runtime = 'Codex SDK on customer runners'
    reason = 'The task ends in a code change, so it needs a workspace, commands and tests.'
    controls.push('One isolated workspace per task', 'The agent proposes, a person merges')
    tests.push('Repeat solved tickets from the archive', 'Secret and hidden-instruction tests in the runner')
  } else if (persona === 'employee' && certainty === 'draft') {
    runtime = 'ChatGPT Enterprise with connected tools'
    reason = 'A person reads and uses the result. A finished workspace is faster to introduce than a custom app.'
    controls.push('Roles and connected tools by group', 'Source permissions apply to every search')
    tests.push('Tasks from five real users in each team', 'Weekly use after the first six weeks')
  } else {
    runtime = 'Responses API in the customer\'s application'
    reason = 'The result feeds another system, so the customer should own the steps, limits and format.'
    controls.push('Strict JSON schema for every result', 'Limits on steps, time and cost')
    tests.push('Accuracy per field on checked examples', 'Correct behaviour when information is missing')
  }

  if (certainty === 'exact') {
    controls.push('Ordinary code calculates and decides. The model only reads and proposes')
    tests.push('Compare every result with the rule or the source record')
  }
  if (certainty === 'structured' && runtime.startsWith('GPT-Live')) controls.push('Write the structured record after the call with the Responses API')
  if (retention === 'zero') {
    controls.push(runtime.startsWith('ChatGPT') || runtime.startsWith('Codex')
      ? 'Confirm retention for this product separately. API terms do not carry over'
      : 'Get zero retention approved, and keep files, search and history in customer systems')
  }
  if (latency === 'minutes' && runtime.startsWith('Responses')) controls.push('Save progress after each step so that a restart does not repeat work')
  return { runtime, reason, controls, tests, warning }
}
