export const JOURNEY_IDS = ['job', 'operating-system', 'workforce', 'business', 'family', 'open'] as const
export type JourneyId = (typeof JOURNEY_IDS)[number]

type Journey = {
  id: JourneyId
  name: string
  label: string
  placeholder: string
  /** The most the agent may ask. It stops earlier when it knows enough. */
  questions: number
  /** What changes in how the agent asks and writes. */
  guidance: string
}

export const JOURNEYS: readonly Journey[] = [
  {
    id: 'job',
    name: 'One job in my week',
    label: 'What are you building, or what eats your week?',
    placeholder: 'I run a small studio. Every Monday I…',
    questions: 3,
    guidance: '',
  },
  {
    id: 'operating-system',
    name: 'My AI operating system',
    label: 'What do you do all week, and which tools do you use for it?',
    placeholder: 'I write, sell and deliver on my own. My notes are in Notion, my mail in…',
    questions: 5,
    guidance: 'They want an AI operating system: one place where their notes, tasks, files and AI tools work together. Find out where their information lives now, what they look up or retype most, which AI tools they already use, and what must stay private. The parts of the page show one full loop: where things come in, where they are kept, who works on them, what the person decides, and what is kept for next time. The first build is one loop with the tools they have.',
  },
  {
    id: 'workforce',
    name: 'An AI workforce',
    label: 'Which work would you hand to a team if you had one?',
    placeholder: 'Research before each call, first drafts, chasing invoices…',
    questions: 5,
    guidance: 'They want several agents that work like a team. Find out which jobs repeat, which one costs most hours, what a good result looks like, what each job may read and change, and who checks it. Give each agent on the page one job, one source and one person who checks it. The first build is a single agent with the clearest job. Say in leave_out which agent comes second and what must be true first.',
  },
  {
    id: 'business',
    name: 'My whole business',
    label: 'What does the business do, and where does the work get stuck?',
    placeholder: 'We are twelve people and install heating systems. Quotes take us…',
    questions: 6,
    guidance: 'They want to change how a business works with AI. Find out the size of the team, where work waits or gets redone, which systems hold customer and order data, who would own the change, and which rules apply to their data. The page follows one customer from first contact to paid. The first build is the one step where waiting or rework costs most, with one named role as owner and a measurement taken before anything changes.',
  },
  {
    id: 'family',
    name: 'My family',
    label: 'What does your household keep forgetting, repeating or searching for?',
    placeholder: 'School dates, who picks up whom, where the insurance papers are…',
    questions: 3,
    guidance: 'They want help for a household. Never ask for names, addresses, health details, documents or anything about a child beyond an age group. Prefer a shared calendar, list or folder before AI. Every adult who is affected agrees before their messages or files are read. Children do not talk to an agent alone, and nothing on the page watches or tracks a person. In the assumptions, name what stays off the system.',
  },
  {
    id: 'open',
    name: 'Something extraordinary',
    label: 'What would you build if building were easy?',
    placeholder: 'A living archive of my grandfather’s letters that my children can ask…',
    questions: 5,
    guidance: 'They have an unusual or large idea. Take it seriously and keep what makes it unusual. Find out who it is for, what already exists of it, what the first person to use it should be able to do, and what they can put into it. Keep the full idea in the outcome. The first build is the smallest version that a real person can use and react to.',
  },
]

export const journeyById = (id: unknown): Journey => JOURNEYS.find(journey => journey.id === id) ?? JOURNEYS[0]
