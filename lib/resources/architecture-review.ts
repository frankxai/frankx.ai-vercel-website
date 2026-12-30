/**
 * Agentic Architecture Review Kit: nine areas, two checks each.
 *
 * The visitor answers with what they can point to. The report lists the gaps in
 * the order they should be closed. Everything runs in the browser.
 */

export const REVIEW_VERSION = '2027.1'

export type AreaId =
  | 'objective'
  | 'boundaries'
  | 'context'
  | 'permissions'
  | 'model'
  | 'evaluation'
  | 'reliability'
  | 'approval'
  | 'cost'

export type CheckAnswer = 'shown' | 'partly' | 'missing' | 'na'

export const ANSWER_LABEL: Record<CheckAnswer, string> = {
  shown: 'I can show it',
  partly: 'Partly',
  missing: 'Not yet',
  na: 'Does not apply',
}

export interface Check {
  id: string
  question: string
  evidence: string
  fix: string
  /** 3 = close before real users or real money, 2 = before you widen access, 1 = soon. */
  weight: 1 | 2 | 3
}

export interface Area {
  id: AreaId
  label: string
  intro: string
  checks: [Check, Check]
}

export const AREAS: Area[] = [
  {
    id: 'objective',
    label: 'Business objective',
    intro: 'What changes for the business when this works, and what would make you stop?',
    checks: [
      {
        id: 'objective-baseline',
        question: 'Do you know what the task costs today?',
        evidence: 'A count of tasks per week, minutes per task and the current error rate',
        fix: 'Measure ten real tasks by hand before you build anything else.',
        weight: 2,
      },
      {
        id: 'objective-stop',
        question: 'Is there a written result that would end the project?',
        evidence: 'A number and a date, agreed with the person paying',
        fix: 'Write one stop rule with a number, a date and a name.',
        weight: 1,
      },
    ],
  },
  {
    id: 'boundaries',
    label: 'System boundaries',
    intro: 'Where does the system begin and end, and who owns each side?',
    checks: [
      {
        id: 'boundaries-diagram',
        question: 'Can one diagram show every system the agent reads from or writes to?',
        evidence: 'A diagram with an owner beside each system',
        fix: 'Draw it from the running configuration, then ask each owner to confirm their part.',
        weight: 2,
      },
      {
        id: 'boundaries-code',
        question: 'Is the model used only where ordinary code would not do?',
        evidence: 'A list of steps marked model or code, with a reason for each model step',
        fix: 'Move calculations, lookups and fixed rules out of the prompt and into code.',
        weight: 1,
      },
    ],
  },
  {
    id: 'context',
    label: 'Context and data flows',
    intro: 'What reaches the model, where did it come from and may it be there?',
    checks: [
      {
        id: 'context-untrusted',
        question: 'Can you point to where outside text is marked as data?',
        evidence: 'The place in the code where emails, pages and files are separated from instructions',
        fix: 'Treat every email, page and file as untrusted input, and never let it widen what the agent may do.',
        weight: 3,
      },
      {
        id: 'context-personal',
        question: 'Do you know which personal or confidential data leaves your systems?',
        evidence: 'A field-level list, the provider, the region and the retention setting',
        fix: 'Log one real request, list every field in it and remove what the task does not need.',
        weight: 3,
      },
    ],
  },
  {
    id: 'permissions',
    label: 'Tool permissions',
    intro: 'What can it do, as whom, and how do you take that back?',
    checks: [
      {
        id: 'permissions-matrix',
        question: 'Does every tool that changes something have its own limited credential?',
        evidence: 'A table of tools, what each changes and the credential behind it',
        fix: 'Split shared credentials so that one bad call cannot refund, delete and email.',
        weight: 3,
      },
      {
        id: 'permissions-revoke',
        question: 'Have you practised switching the agent off?',
        evidence: 'The command, the person and the date it was last tried',
        fix: 'Revoke one credential today and time how long it takes to stop.',
        weight: 3,
      },
    ],
  },
  {
    id: 'model',
    label: 'Model selection',
    intro: 'Why this model, and what happens when it changes?',
    checks: [
      {
        id: 'model-compared',
        question: 'Did you compare at least two models on your own cases?',
        evidence: 'The same test set, with quality, time and cost for each',
        fix: 'Run your test set on one smaller and one larger model before you commit.',
        weight: 1,
      },
      {
        id: 'model-swap',
        question: 'Could you change model without editing the whole codebase?',
        evidence: 'One module that makes the model call',
        fix: 'Put every model call behind one function and record the exact model version.',
        weight: 1,
      },
    ],
  },
  {
    id: 'evaluation',
    label: 'Evaluation',
    intro: 'How do you know it works, and who finds out when it stops?',
    checks: [
      {
        id: 'evaluation-cases',
        question: 'Do you have real cases with agreed answers?',
        evidence: 'At least twenty cases, including the ones that went wrong',
        fix: 'Collect twenty cases from real work and have the task owner agree the answers.',
        weight: 3,
      },
      {
        id: 'evaluation-gate',
        question: 'Can a bad change fail the evaluation and be stopped?',
        evidence: 'A release that was blocked, or a deliberate break that was caught',
        fix: 'Break the prompt on purpose. If the check stays green, fix the check.',
        weight: 2,
      },
    ],
  },
  {
    id: 'reliability',
    label: 'Reliability',
    intro: 'What happens when a step fails halfway through?',
    checks: [
      {
        id: 'reliability-retry',
        question: 'Is it safe to run the same job twice?',
        evidence: 'A test showing that a retry does not send, pay or book again',
        fix: 'Give each job an ID and refuse to repeat an action that already happened.',
        weight: 3,
      },
      {
        id: 'reliability-limit',
        question: 'Does a run stop by itself?',
        evidence: 'A limit on steps, time and spend, enforced in code',
        fix: 'Add a step limit, a time limit and a spend limit outside the prompt.',
        weight: 2,
      },
    ],
  },
  {
    id: 'approval',
    label: 'Human approval',
    intro: 'Which decisions stay with a person, and can that person really decide?',
    checks: [
      {
        id: 'approval-actions',
        question: 'Are the actions that need a person named and enforced?',
        evidence: 'A short list, and code that refuses to continue without the approval',
        fix: 'List the actions you could not undo by lunchtime and put a stop in front of each.',
        weight: 3,
      },
      {
        id: 'approval-context',
        question: 'Does the approver see enough to say no?',
        evidence: 'The approval screen: what will happen, to whom, from which source',
        fix: 'Show the exact action, the source and the amount. Count how often people decline.',
        weight: 2,
      },
    ],
  },
  {
    id: 'cost',
    label: 'Operational costs',
    intro: 'What does one finished, accepted result cost?',
    checks: [
      {
        id: 'cost-task',
        question: 'Do you know the full cost of one accepted result?',
        evidence: 'Model, tools, retries and review minutes, divided by accepted results',
        fix: 'Cost twenty finished tasks, and include the time people spend checking.',
        weight: 2,
      },
      {
        id: 'cost-owner',
        question: 'Does someone get told when spending jumps?',
        evidence: 'An alert with a threshold and a name',
        fix: 'Set a daily limit and send the alert to one named person.',
        weight: 1,
      },
    ],
  },
]

export type Answers = Record<string, CheckAnswer | undefined>
export type Notes = Partial<Record<AreaId, string>>

export const TOTAL_CHECKS = AREAS.reduce((n, a) => n + a.checks.length, 0)

export function answeredCount(answers: Answers): number {
  return AREAS.flatMap((a) => a.checks).filter((c) => answers[c.id]).length
}

export interface Finding extends Check {
  area: string
  answer: 'partly' | 'missing'
}

/** Gaps, most urgent first: weight, then missing before partly, then page order. */
export function findings(answers: Answers): Finding[] {
  return AREAS.flatMap((area) =>
    area.checks.flatMap((check) => {
      const answer = answers[check.id]
      return answer === 'partly' || answer === 'missing' ? [{ ...check, area: area.label, answer }] : []
    }),
  ).sort((a, b) => b.weight - a.weight || Number(b.answer === 'missing') - Number(a.answer === 'missing'))
}

export type AreaStatus = 'open' | 'gap' | 'partly' | 'shown' | 'na'

export function areaStatus(area: Area, answers: Answers): AreaStatus {
  const values = area.checks.map((c) => answers[c.id])
  if (values.some((v) => !v)) return 'open'
  if (values.includes('missing')) return 'gap'
  if (values.includes('partly')) return 'partly'
  return values.every((v) => v === 'na') ? 'na' : 'shown'
}

const STATUS_LABEL: Record<AreaStatus, string> = {
  open: 'Not finished',
  gap: 'Gap',
  partly: 'Partly shown',
  shown: 'Evidence available',
  na: 'Does not apply',
}

export const areaStatusLabel = (status: AreaStatus) => STATUS_LABEL[status]

const WEIGHT_LABEL = {
  3: 'before real users or real money',
  2: 'before you widen access',
  1: 'soon',
} as const

export const weightLabel = (weight: 1 | 2 | 3) => WEIGHT_LABEL[weight]

const cell = (text: string) => text.replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ')

export function reviewToMarkdown(
  input: { system: string; answers: Answers; notes: Notes; example?: boolean },
  date: string,
): string {
  const gaps = findings(input.answers)
  const count = answeredCount(input.answers)
  const lines = [
    `# Architecture review: ${input.system.trim() || 'unnamed system'}`,
    '',
    `Agentic Architecture Review Kit ${REVIEW_VERSION} · ${date} · https://www.frankx.ai/resources/architecture-review`,
    '',
    ...(input.example ? ['> Worked example. The company, system and figures are fictional.', ''] : []),
    `${count} of ${TOTAL_CHECKS} checks answered. ${gaps.length} open.`,
    '',
    '## Close these first',
    '',
    ...(gaps.length
      ? gaps.slice(0, 3).map((f, i) => `${i + 1}. **${f.area}.** ${f.fix} (${weightLabel(f.weight)})`)
      : [count === TOTAL_CHECKS ? 'No gaps reported. Ask someone else to check the evidence.' : 'Finish the checks to see the order.']),
    '',
    '## All nine areas',
    '',
    '| Area | Status | Check | Answer | Evidence to attach |',
    '| --- | --- | --- | --- | --- |',
    ...AREAS.flatMap((area) =>
      area.checks.map((c, i) => {
        const answer = input.answers[c.id]
        return `| ${i === 0 ? area.label : ''} | ${i === 0 ? areaStatusLabel(areaStatus(area, input.answers)) : ''} | ${c.question} | ${answer ? ANSWER_LABEL[answer] : ''} | ${c.evidence} |`
      }),
    ),
    '',
    '## Notes',
    '',
    ...AREAS.flatMap((area) => {
      const note = input.notes[area.id]?.trim()
      return note ? [`- **${area.label}:** ${cell(note)}`] : []
    }),
    '',
    '## What this review cannot tell you',
    '',
    'It records what the reviewer said they can show. Nobody has inspected the system. It is not a security test, a legal opinion or a compliance certificate. Systems that handle health data, payments, employment decisions or safety need a specialist as well.',
  ]
  return `${lines.join('\n')}\n`
}

export const blankTemplate = () =>
  reviewToMarkdown({ system: '[name of the system]', answers: {}, notes: {} }, '[date]')

/** Fictional, written for this page. */
export const WORKED_EXAMPLE: { system: string; answers: Record<string, CheckAnswer>; notes: Notes } = {
  system: 'Refund assistant for an online bicycle shop (fictional)',
  answers: {
    'objective-baseline': 'shown',
    'objective-stop': 'missing',
    'boundaries-diagram': 'shown',
    'boundaries-code': 'partly',
    'context-untrusted': 'missing',
    'context-personal': 'partly',
    'permissions-matrix': 'missing',
    'permissions-revoke': 'missing',
    'model-compared': 'shown',
    'model-swap': 'shown',
    'evaluation-cases': 'shown',
    'evaluation-gate': 'partly',
    'reliability-retry': 'missing',
    'reliability-limit': 'shown',
    'approval-actions': 'partly',
    'approval-context': 'partly',
    'cost-task': 'partly',
    'cost-owner': 'missing',
  },
  notes: {
    objective: '140 refund requests a week, 9 minutes each by hand. That is 21 hours a week.',
    boundaries: 'Reads the order system and the inbox. The refund amount is worked out in the prompt. It should be code.',
    context: 'Customer emails go into the prompt as they arrive. A customer could write an instruction to the agent.',
    permissions: 'One admin key covers refunds, order edits and outgoing email.',
    evaluation: '42 past requests with answers agreed by the support lead. The check runs by hand, so it gets skipped.',
    reliability: 'A timeout after the refund call makes the job run again. In testing, one order was refunded twice.',
    approval: 'Refunds above €150 go to a person. The screen shows the amount and leaves out the reason.',
    cost: 'About €0.11 in model calls per request. Review time has not been counted.',
  },
}

/** The short version a visitor can attach to a session request. */
export function reviewSummary(system: string, answers: Answers): string {
  const gaps = findings(answers)
  return [
    `Architecture review: ${system.trim() || 'unnamed system'}`,
    `${answeredCount(answers)} of ${TOTAL_CHECKS} checks answered, ${gaps.length} open.`,
    ...gaps.slice(0, 3).map((f) => `- ${f.area}: ${f.question}`),
  ].join('\n')
}
