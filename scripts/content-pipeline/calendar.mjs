/** 30-day topic queue starting 2027-01-04. Titles stay distinct from current blog slugs. */

export const CLUSTERS = [
  { slug: 'ai-native-workflows', name: 'AI-native workflows' },
  { slug: 'agentic-ai-systems', name: 'Agentic AI systems' },
  { slug: 'ai-coaching-workshops', name: 'AI coaching and workshops' },
  { slug: 'creator-ai-tooling', name: 'Creator AI tooling' },
  { slug: 'ai-architecture-solo-founders', name: 'AI architecture for solo founders' },
]

const TOPICS = [
  ['ai-native-workflows', 'What an AI-native weekly operating review looks like', 'ai native workflow', 'informational', 'What is an AI-native workflow for a solo founder?'],
  ['agentic-ai-systems', 'How to separate agent judgment from execution authority', 'agent execution authority', 'informational', 'Who should authorize an AI agent action?'],
  ['ai-coaching-workshops', 'How to run a workshop that leaves a working agent behind', 'ai workshop agent', 'informational', 'What should an AI workshop produce?'],
  ['creator-ai-tooling', 'How to choose a creator tool by the artifact it leaves', 'creator ai tools', 'commercial', 'How should a creator evaluate an AI tool?'],
  ['ai-architecture-solo-founders', 'The first architecture decisions a solo founder should write down', 'solo founder ai architecture', 'informational', 'What AI architecture should a solo founder document first?'],
  ['ai-native-workflows', 'Where a human still signs off in an AI-native content loop', 'human sign off ai content', 'informational', 'Where does a human approve AI-written content?'],
  ['agentic-ai-systems', 'Memory, tools, and stop conditions for a production agent', 'production agent stop conditions', 'informational', 'What stop conditions does a production agent need?'],
  ['ai-coaching-workshops', 'A coaching brief that names the constraint before the model', 'ai coaching brief', 'informational', 'What belongs in an AI coaching brief?'],
  ['creator-ai-tooling', 'Prompt libraries that stay useful after the model changes', 'prompt library model change', 'informational', 'How do prompt libraries survive a model change?'],
  ['ai-architecture-solo-founders', 'When a solo founder should keep a workflow local', 'local ai workflow founder', 'informational', 'When should a founder keep an AI workflow local?'],
  ['ai-native-workflows', 'A source log that makes an AI draft inspectable', 'ai draft source log', 'informational', 'How can a reader inspect the sources behind an AI draft?'],
  ['agentic-ai-systems', 'Checker agents that cannot edit the work they review', 'maker checker agent', 'informational', 'Why should the reviewing agent be unable to edit the work?'],
  ['ai-coaching-workshops', 'Office hours that turn one live question into a reusable method', 'ai office hours method', 'informational', 'How do office hours become a reusable method?'],
  ['creator-ai-tooling', 'Image alt text and file names in a creator publishing stack', 'creator image alt text', 'informational', 'What image metadata should a creator pipeline require?'],
  ['ai-architecture-solo-founders', 'Cost per verified outcome for a one-person AI stack', 'cost per verified outcome', 'informational', 'How should a solo founder measure AI cost?'],
  ['ai-native-workflows', 'How to retire a workflow when the tool underneath it changes', 'retire ai workflow', 'informational', 'When should a founder retire an AI workflow?'],
  ['agentic-ai-systems', 'Handoffs between agents without losing the original task', 'agent handoff task', 'informational', 'How do agents hand off a task without losing it?'],
  ['ai-coaching-workshops', 'What to measure after an AI workshop ends', 'ai workshop measurement', 'informational', 'What should be measured after an AI workshop?'],
  ['creator-ai-tooling', 'A creator stack that keeps the source file, not only the export', 'creator source file', 'informational', 'Why should a creator keep the source file?'],
  ['ai-architecture-solo-founders', 'Secrets, keys, and fail-closed defaults for a solo stack', 'solo founder ai secrets', 'informational', 'How should a solo founder handle AI API keys?'],
  ['ai-native-workflows', 'Internal links as the map of a public research trail', 'internal links research trail', 'informational', 'Why do internal links matter for a research trail?'],
  ['agentic-ai-systems', 'Observability a founder can read without a platform team', 'agent observability founder', 'informational', 'What agent logs can a founder actually read?'],
  ['ai-coaching-workshops', 'A workshop FAQ that answers the question in the first sentence', 'workshop faq direct answer', 'informational', 'How should a workshop FAQ answer a question?'],
  ['creator-ai-tooling', 'When a creator should refuse an automatic publish', 'refuse automatic publish', 'informational', 'When should automatic publishing stay off?'],
  ['ai-architecture-solo-founders', 'One canonical author entity across a founder site', 'canonical author entity', 'informational', 'Why should a founder site use one author entity?'],
  ['ai-native-workflows', 'Dry-run publishing before a daily content job goes live', 'dry run content publish', 'informational', 'What should a content dry run prove?'],
  ['agentic-ai-systems', 'Quality gates that hold a draft instead of publishing it', 'content quality gate', 'informational', 'What should a content quality gate check?'],
  ['ai-coaching-workshops', 'How coaching notes stay separate from public claims', 'coaching notes public claims', 'informational', 'How should coaching notes stay out of public claims?'],
  ['creator-ai-tooling', 'Hero images stored once and reused by the article page', 'hero image storage', 'informational', 'Where should a published article hero image live?'],
  ['ai-architecture-solo-founders', 'A kill switch for any job that can publish on its own', 'auto publish kill switch', 'informational', 'Why does an auto-publish job need a kill switch?'],
]

function addDays(isoDate, days) {
  const date = new Date(`${isoDate}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function slugify(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function buildCalendar(startDate = '2027-01-04') {
  return TOPICS.map((row, index) => {
    const [cluster, title, targetQuery, intent, aeoQuestion] = row
    return {
      plannedDate: addDays(startDate, index),
      cluster,
      title,
      slug: slugify(title),
      targetQuery,
      intent,
      format: 'article',
      aeoQuestion,
      status: 'queued',
    }
  })
}
