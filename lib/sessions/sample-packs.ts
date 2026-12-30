import type { SessionKey } from './offers'

/**
 * Four fictional packs that show what a client receives after a session.
 * No customer is described. Sample figures are invented and labelled so.
 */

export interface SamplePack {
  id: string
  offer: SessionKey
  tab: string
  situation: string
  question: string
  answer: string
  points: { title: string; body: string }[]
  tableTitle: string
  tableHead: [string, string, string]
  table: [string, string, string][]
  exercise: { title: string; body: string }
  /** Shown in order in place of the exercise body, when the pack ends in more than one step. */
  steps?: string[]
  resources: { label: string; href: string }[]
  leaveOut: string
}

export const SAMPLE_PACKS: SamplePack[] = [
  {
    id: 'cloud-to-applied-ai',
    offer: 'mentorship',
    tab: 'Cloud engineer moving to applied AI',
    situation:
      'A cloud solutions architect, eight years in pre-sales. Leads discovery well, draws good architectures and has read hundreds of migration questionnaires. Has built two chat demos that nobody uses. Six hours a week to spend.',
    question: 'Which gap do I close first to be credible for an applied AI architect role?',
    answer:
      'Evaluation. Your discovery and design work is already strong. What is missing is one thing you built, with test results you can show.',
    points: [
      {
        title: 'Stop building new demos',
        body: 'Two demos already say “can prompt”. A third says it again. Pick the better one and make it measurable.',
      },
      {
        title: 'Use the material you know',
        body: 'You have read hundreds of cloud migration questionnaires. Write twenty fictional ones. Add the answers you would accept, and you have a test set with no client data in it.',
      },
      {
        title: 'Write down the option you rejected',
        body: 'Architects are hired for judgement. One page on why you did not use an agent will do more for you than a more complicated agent.',
      },
    ],
    tableTitle: 'Thirty days at six hours a week',
    tableHead: ['When', 'Do', 'Finished when'],
    table: [
      ['Week 1', 'Write 20 fictional questionnaires with the answers you would accept', 'A colleague has checked all 20 and you settled every disagreement'],
      ['Week 2', 'Run the existing demo on all 20 and sort every failure by cause', 'You can name the most common cause'],
      ['Week 3', 'Fix that one cause. Add a check that fails if it comes back', 'You break it on purpose and the check catches it'],
      ['Week 4', 'Write the decision page and record a five-minute walkthrough', 'One architect outside your company tries to find the hole'],
    ],
    exercise: {
      title: 'Your exercise: make the check fail',
      body: 'Remove one paragraph from the prompt and run the 20 cases. If the score does not move, the paragraph is redundant or your cases miss what it does. Find out which before you touch the prompt again.',
    },
    resources: [
      { label: 'Anthropic: Demystifying evals for AI agents', href: 'https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents' },
      { label: 'AI Architect Academy: eval harness lab', href: 'https://github.com/frankxai/ai-architect-academy/tree/main/labs/04-eval-harness' },
      { label: 'Architectural Decision Records', href: 'https://adr.github.io/' },
    ],
    leaveOut: 'Another certificate. Come back to it after the project if a job you want asks for one.',
  },
  {
    id: 'aspiring-fde',
    offer: 'mentorship',
    tab: 'Engineer aiming for forward deployed roles',
    situation:
      'A backend engineer with four years of experience. Ships weekly and is comfortable with Python. Has never run a customer meeting. Wants to apply within three months.',
    question: 'How do I show I can work with customers when my job has never had any?',
    answer:
      'Get one real user in the next two weeks. The postings ask for customer-facing experience, and a side project with no user will not stand in for it.',
    points: [
      {
        title: 'Find the user before the idea',
        body: 'Ask three people who run something small: a club, a clinic’s front desk, a family business. Choose the one who can show you the task on their screen.',
      },
      {
        title: 'Watch before you build',
        body: 'Sit with them for 30 minutes and say very little. Your notes from that half hour are evidence you can show in an interview.',
      },
      {
        title: 'Be straight about years',
        body: 'The two forward deployed postings I use, Anthropic’s and OpenAI’s, ask for four and five years or more. Apply for associate or solutions roles alongside, and say plainly what you have done.',
      },
    ],
    tableTitle: 'Thirty days at eight hours a week',
    tableHead: ['When', 'Do', 'Finished when'],
    table: [
      ['Week 1', 'Three short conversations, then choose one task to watch', 'You have a one-page brief the user agrees with'],
      ['Week 2', 'Smallest working version, inside the tool they already use', 'They complete one real task with it while you watch'],
      ['Week 3', 'Log every failure. Fix the worst. Limit what the tool may change', 'You can switch it off in under a minute'],
      ['Week 4', 'Leave them alone with it, then ask what they stopped using', 'You have one honest paragraph on what did not work'],
    ],
    exercise: {
      title: 'Your exercise: the first five minutes',
      body: 'Record yourself explaining the project to someone who does not write software. Cut every tool name. If the problem is still clear, keep that version for interviews.',
    },
    resources: [
      { label: 'Anthropic: Building effective agents', href: 'https://www.anthropic.com/engineering/building-effective-agents' },
      { label: 'AI Architect Academy: system brief module', href: 'https://github.com/frankxai/ai-architect-academy/tree/main/curriculum/production-agent-systems/01-system-brief' },
      { label: 'OpenAI: Forward Deployed Engineer, London', href: 'https://openai.com/careers/forward-deployed-engineer-london-london-uk/' },
    ],
    leaveOut: 'Collecting interview questions from forums. I cannot tell you what a company will ask, and neither can they.',
  },
  {
    id: 'founder-quote-assistant',
    offer: 'strategy',
    tab: 'Founder deciding whether to build',
    situation:
      'The owner of a 14-person company selling technical parts. About 120 quote requests a month arrive by email as PDFs and drawings, and each takes 25 minutes at €45 an hour. A developer has offered to build an AI quoting assistant for €15,000. The ERP system already holds stock and prices.',
    question: 'Should I pay €15,000 for an AI quoting assistant?',
    answer:
      'Not yet. If six in ten drafts are usable, the build takes about two years to pay for itself, and it has not been compared with what your ERP vendor already sells. Spend two weeks testing that number first.',
    points: [
      {
        title: 'What the numbers say',
        body: '120 requests at 25 minutes is 50 hours a month. Assume six in ten drafts are usable. That saves 30 hours. Somebody still checks all 120 at 8 minutes each, which takes 16 hours back. You keep 14 hours, or €630 a month at €45 an hour. €15,000 divided by €630 is 24 months, before any running costs.',
      },
      {
        title: 'The weakest assumption',
        body: 'Six in ten is my guess, and the answer hangs on it. At four in ten, with 12 minutes of checking, you spend more time than you save and it never pays back.',
      },
      {
        title: 'What would change my mind',
        body: 'Lost orders. If late quotes cost you two orders a month, the value is in speed and the sum looks different. You do not have that number yet, so get it first.',
      },
      {
        title: 'Where it could hurt you',
        body: 'A tolerance misread from a drawing becomes your liability. Prices come from your system. A person checks every tolerance against the drawing.',
      },
    ],
    tableTitle: 'The options, side by side',
    tableHead: ['Option', 'Cost to find out', 'Why or why not'],
    table: [
      ['Change nothing', 'None', 'Sensible if requests are flat and nobody is leaving'],
      ['Your ERP’s own quoting add-on', 'A demo and a trial on 20 old requests', 'Try this first. Your stock and prices are already there'],
      ['Specialist quoting software', 'Two demos, one trial', 'Worth it if drawings are most of the work'],
      ['Custom build at €15,000', 'A paid two-week test. Ask for a price', 'Only if the first two fail on your drawings'],
    ],
    exercise: {
      title: 'Your next steps, in order',
      body: 'Test the assumption before you pay for the build.',
    },
    steps: [
      'This week: pull your last 20 requests in the order they came, so easy and hard ones keep their real mix. Remove customer names.',
      'Next week: run all 20 through your ERP vendor’s add-on. The person who quotes today marks the results.',
      'Then: run the same 20 through one specialist tool. Ask the developer for a priced test only if both fail.',
    ],
    resources: [
      { label: 'Agentic Architecture Review Kit', href: '/resources/architecture-review' },
      { label: 'AI Architect Academy: cost model module', href: 'https://github.com/frankxai/ai-architect-academy/tree/main/curriculum/production-agent-systems/06-cost-model' },
      { label: 'OWASP Top 10 for Agentic Applications 2026', href: 'https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/' },
    ],
    leaveOut: 'Fewer than 12 usable drafts out of 20 means less than six in ten. Leave it for six months. Twenty cases can rule an option out. They cannot prove the payback.',
  },
  {
    id: 'cto-support-agent',
    offer: 'strategy',
    tab: 'CTO choosing framework or vendor',
    situation:
      'The CTO of a 60-person software company. Support answers 1,800 tickets a month. The help desk vendor offers its own agent at €0.90 per solved ticket. Two engineers want to build one on LangGraph. Refunds and account changes need a person today.',
    question: 'Do we build the support agent on LangGraph or buy the one our help desk sells?',
    answer:
      'Buy it for the questions your documentation answers. Build only the part that changes accounts, once the bought agent has shown you which tickets those are.',
    points: [
      {
        title: 'What the numbers say',
        body: 'If the vendor solves four in ten, that is 720 tickets at €0.90, or €648 a month. Two engineers for eight weeks at €700 a day cost €56,000. On cost alone the build needs 86 months to pay back.',
      },
      {
        title: 'The weakest assumption',
        body: 'Four in ten is my guess, and “solved” is the vendor’s word. A customer who gave up also stops writing. Count a ticket as solved when nobody comes back with the same problem within seven days.',
      },
      {
        title: 'What would change my mind',
        body: 'Volume, or work inside your own product. At ten times the tickets the same build pays back in under nine months.',
      },
      {
        title: 'Where it could hurt you',
        body: 'Permissions. An agent with one admin key can refund, edit and delete because an email told it to. Start with read access. Each write action then gets its own key, a limit and a person who approves.',
      },
    ],
    tableTitle: 'What you would own',
    tableHead: ['Part', 'Help desk agent', 'Your own on LangGraph'],
    table: [
      ['Evaluation', 'Export the tickets and score them yourself', 'You write the test set and run it on every change'],
      ['Permissions', 'Whatever roles the vendor offers. Check before you sign', 'One tool per action, checked in your code'],
      ['Running cost', '€0.90 per solved ticket', 'Model calls, hosting and someone on call'],
      ['Leaving', 'Keep your test set and documents. The setup may stay behind', 'The code is yours, and so is the upkeep'],
    ],
    exercise: {
      title: 'Your next steps, in order',
      body: 'Find out what an agent could answer before you choose one.',
    },
    steps: [
      'This week: take the last 100 tickets and mark the ones your documentation already answers. An agent will not answer more than that.',
      'Next two weeks: run the vendor’s trial on those tickets with read access only. Two support people score the answers.',
      'Then: list the tickets that needed an account change. That list is the scope of a build, if there is one.',
    ],
    resources: [
      { label: 'Agentic Architecture Review Kit', href: '/resources/architecture-review' },
      { label: 'Anthropic: Building effective agents', href: 'https://www.anthropic.com/engineering/building-effective-agents' },
      { label: 'AI Architect Academy: tool authority lab', href: 'https://github.com/frankxai/ai-architect-academy/tree/main/labs/05-tool-authority-gate' },
    ],
    leaveOut: 'Fewer than 30 of the 100 solved to your own standard. Then fix the documentation before you pay for either.',
  },
]

export const packsFor = (offer: SessionKey) => SAMPLE_PACKS.filter((p) => p.offer === offer)
