import type { SessionKey } from './offers'

/**
 * Three fictional packs that show what a client receives after a session.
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
  resources: { label: string; href: string }[]
  leaveOut: string
}

export const SAMPLE_PACKS: SamplePack[] = [
  {
    id: 'cloud-to-applied-ai',
    offer: 'mentorship',
    tab: 'Cloud engineer moving to applied AI',
    situation:
      'Eight years in cloud pre-sales. Leads discovery well and draws good architectures. Has built two chat demos that nobody uses. Six hours a week to spend.',
    question: 'Which gap do I close first to be credible for an applied AI architect role?',
    answer:
      'Evaluation. Your discovery and design work is already strong. What is missing is one thing you built that you can prove works.',
    points: [
      {
        title: 'Stop building new demos',
        body: 'Two demos already say “can prompt”. A third says it again. Pick the better one and make it measurable.',
      },
      {
        title: 'Use the material you know',
        body: 'You have read hundreds of cloud migration questionnaires. Write twenty fictional ones. That gives you a test set nobody else has, with no client data in it.',
      },
      {
        title: 'Write down the option you rejected',
        body: 'Architects are hired for judgement. One page on why you did not use an agent will do more for you than a more complicated agent.',
      },
    ],
    tableTitle: 'Thirty days at six hours a week',
    tableHead: ['When', 'Do', 'Finished when'],
    table: [
      ['Week 1', 'Write 20 fictional questionnaires with the answers you would accept', 'A colleague has challenged your answers and you agree on all 20'],
      ['Week 2', 'Run the existing demo on all 20 and sort every failure by cause', 'You can name the most common cause'],
      ['Week 3', 'Fix that one cause. Add a check that fails if it comes back', 'You break it on purpose and the check catches it'],
      ['Week 4', 'Write the decision page and record a five-minute walkthrough', 'One architect outside your company tries to find the hole'],
    ],
    exercise: {
      title: 'Your exercise: make the check fail',
      body: 'Remove one paragraph from the prompt and run the 20 cases. If the score does not move, your cases are too easy. Add five harder ones before you touch the prompt again.',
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
      'Four years as a backend engineer. Ships weekly and is comfortable with Python. Has never run a customer meeting. Wants to apply within three months.',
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
        body: 'Sit with them for 30 minutes and say very little. Your notes from that half hour are the evidence most engineering applicants lack.',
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
      'Runs a 14-person company selling technical parts. About 120 quote requests a month arrive by email as PDFs and drawings, and each takes 25 minutes at €45 an hour. A developer has offered to build an AI quoting assistant for €15,000.',
    question: 'Should I pay for this?',
    answer:
      'Not yet. On your volumes and two assumptions of mine, the build takes about sixteen months to pay for itself, and nobody has compared it with what your ERP vendor already sells. Spend two weeks finding out whether the drafts are any good.',
    points: [
      {
        title: 'What the numbers say',
        body: '120 requests at 25 minutes is 50 hours a month. Assume the assistant can draft six in ten, so 72, and that checking takes 8 minutes each. Then you save 17 minutes on 72 quotes: about 20 hours, or €918 a month at €45 an hour. €15,000 divided by €918 is 16.3 months, before any running costs.',
      },
      {
        title: 'What would change my mind',
        body: 'Lost orders. If late quotes cost you two orders a month, the value is in speed and the sum looks different. You do not have that number yet, so get it first.',
      },
      {
        title: 'Where it could hurt you',
        body: 'A wrong tolerance read from a drawing becomes your liability. Prices and tolerances come from your system, never from the model, and a person approves every quote.',
      },
    ],
    tableTitle: 'The options, side by side',
    tableHead: ['Option', 'Cost to find out', 'Why or why not'],
    table: [
      ['Change nothing', 'None', 'Sensible if requests are flat and nobody is leaving'],
      ['Your ERP’s own quoting add-on', 'A demo and a trial on 20 old requests', 'Try this first. Your stock and prices are already there'],
      ['Specialist quoting software', 'Two demos, one trial', 'Worth it if drawings are most of the work'],
      ['Custom build at €15,000', 'Two-week paid test on 20 old requests', 'Only if the first two fail on your drawings'],
    ],
    exercise: {
      title: 'Your next step, this week',
      body: 'Pull 20 old requests: ten easy, ten that caused trouble. Remove customer names. Give the same 20 to every option, and have the person who quotes today mark the results.',
    },
    resources: [
      { label: 'Agentic Architecture Review Kit', href: '/resources/architecture-review' },
      { label: 'AI Architect Academy: cost model module', href: 'https://github.com/frankxai/ai-architect-academy/tree/main/curriculum/production-agent-systems/06-cost-model' },
      { label: 'OWASP Top 10 for Agentic Applications 2026', href: 'https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/' },
    ],
    leaveOut: 'The whole idea, if no option gets 14 of the 20 right. That is 70%, and the sum above already needs 60% to reach sixteen months.',
  },
]

export const packsFor = (offer: SessionKey) => SAMPLE_PACKS.filter((p) => p.offer === offer)
