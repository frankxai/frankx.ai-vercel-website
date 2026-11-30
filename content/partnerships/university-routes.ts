// Who asks, what they are trying to get done, and which programme answers it.
// Each seat maps to an existing programme id and intake role.
import type { AudienceId } from './university-collaboration'
import type { UniversityProgramme } from './university-programmes'

type Seat = {
  id: string
  seat: string
  job: string
  run: string
  keep: string
  programme: UniversityProgramme['id']
  audience: AudienceId
}

export const seats: readonly Seat[] = [
  {
    id: 'course', seat: 'I teach a course',
    job: 'My students already use ChatGPT. I want a session where they have to defend what it wrote.',
    run: 'I bring two AI answers to a question from your syllabus. The room decides which one it would sign, then I take away the source behind the stronger claim.',
    keep: 'Seminar prompts, a marking rubric and the case files, yours to reuse.',
    programme: 'lecture', audience: 'academic',
  },
  {
    id: 'creative', seat: 'I lead a media, design or arts department',
    job: 'Students are making films and music with these tools anyway. I want the craft, the credits and the rights done properly.',
    run: 'Each team makes a 60-second film from a one-page brief: script, storyboard, voice, score and edit. Halfway through, teams swap projects and finish someone else’s cut.',
    keep: 'A finished film per team and a credits sheet naming every tool, source and licence.',
    programme: 'studio', audience: 'academic',
  },
  {
    id: 'venture', seat: 'I run an incubator or entrepreneurship centre',
    job: 'Our founders have ideas and slide decks. By Friday I want each team to have a product page, a price and a first customer conversation.',
    run: 'Day one, every team builds a page, an offer and a working demo. Day two, they show it to five real people and write down what happened.',
    keep: 'A live page, a priced offer and a test result per team. The failed tests are written up too.',
    programme: 'venture', audience: 'founder',
  },
  {
    id: 'programme', seat: 'I run a programme or executive education',
    job: 'I need a module that fills seats this year and that my own faculty can teach next year.',
    run: 'Your lecturers rehearse three labs with me, then teach the first cohort with the same cases and rubric.',
    keep: 'Versioned teaching materials, facilitator notes and reuse rights agreed in writing.',
    programme: 'cohort', audience: 'academic',
  },
  {
    id: 'staff', seat: 'I am responsible for staff AI skills',
    job: 'The EU AI Act expects us to make sure the people who use AI here understand it. I need training they will stay awake for, and a record of it.',
    run: 'A team picks one recurring job and runs it both ways: as they do it today, and with an assistant. They count the errors, the review time and the cost.',
    keep: 'A tested workflow, a go, revise or stop decision, and a written record of what each person practised.',
    programme: 'executive', audience: 'academic',
  },
  {
    id: 'research', seat: 'I lead a research group',
    job: 'We have a paper and a result. I want someone outside the group to rerun it before a reviewer tries.',
    run: 'We pick one claim. I rebuild the baseline from your paper, test one variation and hand the whole experiment to a second reader.',
    keep: 'A reproduction package with environment, cost and evaluation notes.',
    programme: 'research', audience: 'academic',
  },
  {
    id: 'society', seat: 'I run a student society',
    job: 'We want a build night that is more than a talk and a pizza.',
    run: 'Ninety minutes. Teams turn one source into a small assistant, swap outputs and explain one thing it got wrong. Nobody needs a paid account.',
    keep: 'Something each student built, and a test another student can repeat.',
    programme: 'student', audience: 'student',
  },
]

export const ladder = [
  { step: 'Start free', title: 'Run the six-minute case', detail: 'Open it on the projector tomorrow. The facilitator notes and the offline exercise are on this page.', href: '/partnerships/universities/source-check', link: 'Open the case' },
  { step: 'Book one session', title: 'Bring me into the room', detail: 'A lecture, a studio day or a sprint, scoped to your course and quoted in writing.', href: '#programmes', link: 'See formats and fees' },
  { step: 'Run it yourselves', title: 'Your faculty teach the next one', detail: 'Three rehearsed labs and the materials, licensed for your campus.', href: '?programme=cohort#programme-scope', link: 'Read the faculty brief' },
] as const

// Tools used in sessions. Every link goes to a guide on this site.
// logo: local file under /public/images/logos, or null for a text mark.
export const bench = [
  { name: 'ChatGPT', maker: 'OpenAI', use: 'Research, drafting and the first prototype', guide: '/guides/openai-chatgpt-guide', logo: '/images/logos/openai.svg' },
  { name: 'Claude', maker: 'Anthropic', use: 'Long documents, code and agent teams', guide: '/guides/claude-anthropic-guide', logo: '/images/logos/anthropic.svg' },
  { name: 'ElevenLabs', maker: 'ElevenLabs', use: 'Voice, narration and dubbing', guide: '/guides/elevenlabs-voice-guide', logo: '/images/logos/elevenlabs.svg' },
  { name: 'Higgsfield', maker: 'Higgsfield', use: 'Camera moves and short film', guide: '/guides/higgsfield-ai-video-guide', logo: null },
  { name: 'Suno', maker: 'Suno', use: 'Score and songwriting', guide: '/guides/suno-prompt-playbook', logo: '/images/logos/suno.svg' },
  { name: 'Midjourney', maker: 'Midjourney', use: 'Storyboards and visual direction', guide: '/guides/midjourney-guide', logo: '/images/logos/midjourney.svg' },
] as const

// Published guidance, read 30 November 2026. No reviewing or endorsing body is implied.
export const standards = [
  {
    source: 'Russell Group principles on generative AI in education',
    who: '24 UK universities, among them Oxford, Cambridge and Imperial',
    href: 'https://www.russellgroup.ac.uk/sites/default/files/2025-01/Russell%20Group%20principles%20on%20generative%20AI%20in%20education.pdf',
    asks: 'Help students and staff become AI-literate, and adapt teaching and assessment to the tools.',
    room: 'Every student explains one failure of the tool in their own words. You get a rubric that marks the judgment as well as the output.',
  },
  {
    source: 'Harvard University IT, guidelines for generative AI tools',
    who: 'Harvard University',
    href: 'https://www.huit.harvard.edu/ai/guidelines',
    asks: 'Keep confidential data out of the tools, and stay responsible for what you publish with them.',
    room: 'We work on public or synthetic material. No student records, no client data, no credentials.',
  },
  {
    source: 'Guidance for generative AI in education and research',
    who: 'UNESCO',
    href: 'https://unesdoc.unesco.org/ark:/48223/pf0000386693',
    asks: 'Keep people in charge of the decisions that matter.',
    room: 'A named person signs every piece of work. The class decides where the assistant has to stop and ask.',
  },
  {
    source: 'EU AI Act, Article 4 on AI literacy',
    who: 'European Union',
    href: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj',
    asks: 'Organisations that use AI systems take measures so their staff understand them well enough.',
    room: 'Staff sessions end with a written record of what each person practised, ready for your files.',
  },
] as const
