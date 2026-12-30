export const CAREER = [
  { years: '2021 to 2023', role: 'Account Manager', place: 'Oracle, Amsterdam', text: 'I brought German startups and mid-sized companies onto Oracle Cloud, and received the Oracle Innovation Award in 2021.' },
  { years: '2023 to 2024', role: 'AI Account Manager Lead', place: 'Oracle, Amsterdam', text: 'I worked with German AI companies on GPU infrastructure, cloud architecture and their first generative AI products.' },
  { years: '2024 to 2026', role: 'AI Architect', place: 'Oracle EMEA AI Center of Excellence', text: 'I took enterprise customers from discovery to architecture and working prototypes, led executive workshops, and helped train architects and partners.' },
  { years: '2026 to now', role: 'Founder and AI Architect', place: 'Starlight Intelligence', text: 'I build agent tools, applications and open-source skills, and I use coding agents every day to do it.' },
] as const

/** Topics are from the CV. Each question is a starting point for discussion, never a record of a customer. */
export const PRACTICE = [
  { topic: 'Agentic procurement', question: 'Which steps may an agent prepare, and at what amount must a buyer decide?' },
  { topic: 'Enterprise search and RAG', question: 'How do access rights survive when documents become search results?' },
  { topic: 'Database modernization', question: 'What moves first when the old database still runs the business?' },
  { topic: 'GPU infrastructure', question: 'When does own capacity make sense, and when is an API cheaper?' },
  { topic: 'Automotive and healthcare AI', question: 'Which evidence does a regulated team need before a pilot becomes a product?' },
  { topic: 'Workshops, keynotes and enablement', question: 'What must executives, architects and partners each be able to explain afterwards?' },
] as const

export interface Project {
  id: string
  name: string
  href: string
  linkLabel: string
  line: string
  facts: [string, string][]
}

export const PROJECTS: Record<'acos' | 'lab' | 'motion', Project> = {
  acos: {
    id: 'acos', name: 'Agentic Creator OS', href: 'https://github.com/frankxai/agentic-creator-os', linkLabel: 'Open the repository',
    line: 'Reusable skills, commands and safety checks for coding agents, installable in Codex, Claude Code and Grok.',
    facts: [
      ['Problem', 'Every new agent session starts without the working habits of the last one.'],
      ['Implementation', 'Procedures live in version control as skills. Hooks run checks before risky steps. A small plugin with five skills is the suggested first install.'],
      ['Evidence', 'The repository counts its own files. Its check fails when the documentation and the files disagree.'],
      ['Lesson', 'A large catalogue is hard to trust. The page also lists five placeholders that are still empty, and calls the project experimental.'],
      ['For an enterprise', 'Shared agent instructions need the same care as shared code: owners, versions, tests and a small default set.'],
    ],
  },
  lab: {
    id: 'lab', name: 'FrankX Design Lab', href: '/design-lab', linkLabel: 'Open the lab',
    line: 'Interface components you can install, and a public test of whether my own design instructions help a model.',
    facts: [
      ['Problem', 'A generated page can look good in one screenshot and fail on a phone or with a keyboard.'],
      ['Implementation', 'Motion and 3D components adapt to the device and stop when a person prefers less movement. They install through a shadcn registry.'],
      ['Evidence', 'Round one, December 2026: 18 pages and 24 blind comparisons. My instructions lowered the average score by 2.7 points.'],
      ['Lesson', 'I do not know the cause yet, and I published the result anyway. The round was small, and the judges read source code instead of rendered pages.'],
      ['For an enterprise', 'Test prompts and skills against the plain model before anyone depends on them.'],
    ],
  },
  motion: {
    id: 'motion', name: 'Motion design agent skills', href: 'https://github.com/frankxai/awesome-motion-design-agent-skills', linkLabel: 'Open the repository',
    line: 'Five skills that teach coding agents interface motion, cinematic web pages and video made with code.',
    facts: [
      ['Problem', 'Coding agents add animation easily and rarely know when it helps.'],
      ['Implementation', 'Each skill covers one job and brings its own review criteria. A curated list links to primary sources.'],
      ['Evidence', '379 stars and 92 forks on 29 December 2026. Installation was tested on fresh checkouts for Codex and Claude Code, and other developers contribute.'],
      ['Lesson', 'One job for each skill keeps it testable. A broad skill is hard to judge.'],
      ['For an enterprise', 'Internal agent skills spread the same way: one clear job, one command, visible tests.'],
    ],
  },
}

export const ACOS_LAYERS = [
  { count: '182', name: 'skills', text: 'Procedures an agent loads when the task needs them' },
  { count: '85', name: 'commands', text: 'Starting points a person types' },
  { count: '83', name: 'agent profiles', text: 'Roles with a defined job' },
  { count: '9', name: 'hooks', text: 'Checks that run outside the model' },
] as const

export const ADOPTION = [
  ['Executive alignment', 'One business owner names the result that matters this year.'],
  ['Use case selection', 'Three candidates, compared on value, data, risk and speed of learning.'],
  ['Technical validation', 'Real cases decide whether the model is good enough.'],
  ['Responsible release', 'A small group first, with limits and a tested way back.'],
  ['Adoption', 'Training on people\'s own work, and interviews with those who stopped.'],
  ['Measured result', 'The customer\'s finance or operations team confirms the number.'],
  ['Next team', 'The parts that worked become a pattern the next team can reuse.'],
] as const

export const PRODUCT_FIT = [
  { name: 'ChatGPT Enterprise', first: 'Teams that read, write and analyse all day', signal: 'People return in week six without a reminder', next: 'Repeated questions show which process deserves its own application' },
  { name: 'Codex', first: 'Engineering teams with a backlog of clear, repeated work', signal: 'Changes are merged with less rework than before', next: 'The platform team offers it as a standard service' },
  { name: 'OpenAI API', first: 'A process or product with enough volume and a named owner', signal: 'Cost for each resolved case falls while quality holds', next: 'The tools and tests from the first process support a second one' },
] as const

/** A record of how this page was made. Each step can be checked in pull request 1573. */
export const DELIVERY = [
  ['Mission', 'I wrote a brief with the audience, the evidence rules and the things to leave out.'],
  ['Context', 'The agent read the repository\'s instructions, design rules and earlier work.'],
  ['Boundaries', 'It worked on its own branch, in its own worktree, with the files it could change reserved in advance.'],
  ['Implementation', 'Claude Code wrote most of the first version.'],
  ['Automated checks', 'Page tests, type check, lint and the production build passed.'],
  ['Independent review', 'Codex reviewed the exact commit and found four problems that the tests had missed.'],
  ['My decision', 'I rejected the first design, although it worked, and asked for this one.'],
  ['Release', 'Nothing goes live before I have seen the final version and agreed.'],
] as const
