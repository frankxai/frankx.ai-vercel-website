// Public university experience: five signature experiences, the technology
// ecosystem, the open library, founder milestones and buyer journeys.
// Fees shown anywhere on the page come from university-programmes.ts only.
import type { AudienceId } from './university-collaboration'
import type { UniversityProgramme } from './university-programmes'

const img = (name: string) => `/images/partnerships/universities/academia/${name}.webp`

export const hero = {
  eyebrow: 'FrankX × Starlight Intelligence',
  title: ['What will your university', 'create next?'],
  copy: 'Bring frontier AI into the hands of the next generation of creators, researchers and entrepreneurs. Explore new possibilities, build extraordinary things and develop the capabilities that will shape tomorrow.',
  image: img('02-university-of-tomorrow'),
  alt: 'A student looks up from an imagined university square at dusk, under blossom and a vast orbit of glass',
  caption: 'Concept visualisation. No real campus is shown.',
  // Set when the flagship film is cut. The hero shows a play control only when present.
  film: null as null | { src: string; poster: string; captions: string },
}

type Link = { label: string; href: string }
export type Experience = {
  id: string
  name: string
  line: string
  lead: string
  image: string
  alt: string
  // Optional 4–6 second muted preview. Stills carry the page until these exist.
  preview: null | string
  outcomes: readonly string[]
  projects: readonly string[]
  technologies: readonly string[]
  resources: readonly Link[]
  formats: readonly UniversityProgramme['id'][]
  cta: { label: string; programme: UniversityProgramme['id']; audience: AudienceId }
}

export const experiences: readonly Experience[] = [
  {
    id: 'generative-studio', name: 'The Generative Studio', line: 'From imagination to creation.',
    lead: 'Explore professional generative workflows across filmmaking, visual design, music, storytelling and digital experiences.',
    image: img('03-generative-studio'), alt: 'A filmmaker on a studio floor looks up at a painted world of waterfalls and floating cities', preview: null,
    outcomes: [
      'A finished 60-second film per team: script, storyboard, voice, score and edit.',
      'A credits sheet that names every tool, source and licence, so the work can be shown in public.',
      'A repeatable workflow each student can run again the same evening on free tiers.',
    ],
    projects: ['A short film for a course brief', 'An original song with a lyric video', 'A brand world: mark, palette, motion and sound', 'An illustrated story with a narrated edition'],
    technologies: ['Higgsfield', 'ElevenLabs', 'Suno', 'Midjourney', 'ChatGPT', 'Claude'],
    resources: [
      { label: 'Higgsfield film guide', href: '/guides/higgsfield-ai-video-guide' },
      { label: 'ElevenLabs voice guide', href: '/guides/elevenlabs-voice-guide' },
      { label: 'Suno prompt playbook', href: '/guides/suno-prompt-playbook' },
      { label: 'Image generation mastery', href: '/guides/image-generation-mastery' },
    ],
    formats: ['studio', 'workshop', 'keynote'],
    cta: { label: 'Explore workshop programmes', programme: 'studio', audience: 'academic' },
  },
  {
    id: 'venture-foundry', name: 'The Venture Foundry', line: 'From an idea to a company.',
    lead: 'Discover opportunities, build digital products, validate ideas and develop the capabilities of an AI-native entrepreneur.',
    image: img('04-venture-foundry'), alt: 'Five founders talk across a table of sketches and laptops, with canal houses at sunset behind them', preview: null,
    outcomes: [
      'A live product page, a priced offer and a working demo for every team.',
      'Five real customer conversations per team, written up, including the tests that failed.',
      'A founder who can run a small company with a team of AI assistants and explain what each one does.',
    ],
    projects: ['A digital product launched in two days', 'A service business with an assisted back office', 'A campus startup challenge with an industry sponsor', 'A hackathon with a judged, public demo'],
    technologies: ['Claude', 'ChatGPT', 'Vercel', 'Supabase', 'Cloudflare', 'GitHub', 'Apify'],
    resources: [
      { label: 'Founder AI stack 2026', href: '/guides/founder-ai-stack-2026' },
      { label: 'Agentic Builder Lab', href: '/agentic-builder-lab' },
      { label: 'Deploy in one session', href: '/blog/vercel-claude-code-nextjs-deploy-one-session' },
    ],
    formats: ['venture', 'workshop', 'student'],
    cta: { label: 'Design a campus innovation programme', programme: 'venture', audience: 'founder' },
  },
  {
    id: 'intelligence-lab', name: 'The Intelligence Lab', line: 'Expand the frontier of discovery.',
    lead: 'Build specialized AI assistants, explore intelligent systems and develop reproducible research workflows.',
    image: img('intelligence-lab'), alt: 'A researcher adjusting a glass and metal instrument on a stone bench in a library wing', preview: null,
    outcomes: [
      'A research assistant that cites a fixed corpus and says when it cannot answer.',
      'A reproduction package another reader can run: environment, cost and evaluation notes.',
      'A group that knows where an agent should stop and ask a person.',
    ],
    projects: ['Reproduce one claim from a published paper', 'A literature assistant for a research group', 'An evaluation suite with seeded failures', 'The six-minute source-check case, taught in class'],
    technologies: ['Claude', 'ChatGPT', 'Gemini', 'Hugging Face', 'NVIDIA', 'GitHub'],
    resources: [
      { label: 'The six-minute source-check case', href: '/partnerships/universities/source-check' },
      { label: 'LLM evals with Claude Code', href: '/blog/llm-evals-claude-code-guide' },
      { label: 'Research notes', href: '/research' },
    ],
    formats: ['research', 'lecture', 'student'],
    cta: { label: 'Discuss a research collaboration', programme: 'research', audience: 'academic' },
  },
  {
    id: 'ai-native-institution', name: 'The AI-Native Institution', line: 'Reimagine what your institution can do.',
    lead: 'Help educators, researchers, leadership and professional teams develop practical AI capabilities and intelligent infrastructure.',
    image: img('05-university-courtyard'), alt: 'An imagined university courtyard at sunrise, with a glass pavilion and a great ringed sculpture over a reflecting pool', preview: null,
    outcomes: [
      'A tested workflow for one recurring job, with a written go, revise or stop decision.',
      'Lecturers who have rehearsed three labs and can teach them without me.',
      'A record of what each member of staff practised, ready for your AI literacy file.',
    ],
    projects: ['An AI adoption decision lab for a leadership team', 'A faculty series with licensed materials', 'A technology pilot with a human baseline', 'A staff programme mapped to published guidance'],
    technologies: ['Claude', 'ChatGPT', 'Gemini', 'Supabase', 'Cloudflare', 'Vercel'],
    resources: [
      { label: 'AI operating systems workshop', href: '/guides/ai-operating-systems-workshop' },
      { label: 'AI architecture field notes', href: '/ai-architecture' },
      { label: 'Guidance your institution answers to', href: '#standards' },
    ],
    formats: ['executive', 'cohort', 'keynote'],
    cta: { label: 'Explore institutional licensing', programme: 'cohort', audience: 'academic' },
  },
  {
    id: 'human-potential-lab', name: 'The Human Potential Lab', line: 'Become more capable, not merely more automated.',
    lead: 'Explore creativity, learning, purpose, personal intelligence, career development and human agency.',
    image: img('08-intelligence-atrium'), alt: 'A student looks up from her books in a garden atrium filled with luminous glass sculptures', preview: null,
    outcomes: [
      'A one-page brief for a project each student actually cares about.',
      'A personal working method: what the student does alone, and what they hand to an assistant.',
      'A reflection that stays private unless its author chooses to share it.',
    ],
    projects: ['AI and purpose: an Ikigai workshop', 'A second brain for a thesis year', 'A career portfolio built in public', 'A learning plan with an unaided test at the end'],
    technologies: ['Claude', 'ChatGPT', 'ElevenLabs', 'Suno'],
    resources: [
      { label: 'Ikigai and personal branding workshop', href: '/workshops/ikigai-branding' },
      { label: 'Agentic second brain guide', href: '/guides/agentic-obsidian-second-brain' },
      { label: 'Top 50 AI prompts', href: '/guides/top-50-ai-prompts' },
    ],
    formats: ['lecture', 'workshop', 'student'],
    cta: { label: 'Request a guest lecture', programme: 'lecture', audience: 'academic' },
  },
]

// How each company relates to FrankX. Only three referral programmes are active
// (data/affiliate/programs.json). Nothing here is a customer or an endorser.
export type Relation = 'use' | 'referral'
export const relationLabel: Record<Relation, string> = {
  use: 'In daily use',
  referral: 'Referral partner',
}

type Tool = {
  name: string; maker: string; logo: string | null; relation: Relation
  make: string; guide?: Link; official: Link; referral?: string
}
export const capabilities: readonly { id: string; label: string; line: string; tools: readonly Tool[] }[] = [
  {
    id: 'reason', label: 'Think and write', line: 'Models that read, reason, draft and argue back.',
    tools: [
      { name: 'Claude', maker: 'Anthropic', logo: '/images/logos/anthropic.svg', relation: 'use', make: 'Long-document analysis, code, and small teams of agents that review each other.', guide: { label: 'Claude guide', href: '/guides/claude-anthropic-guide' }, official: { label: 'Anthropic courses', href: 'https://www.anthropic.com/learn' } },
      { name: 'ChatGPT', maker: 'OpenAI', logo: '/images/logos/openai.svg', relation: 'use', make: 'Research, drafting, images and a first working prototype in one place.', guide: { label: 'ChatGPT guide', href: '/guides/openai-chatgpt-guide' }, official: { label: 'OpenAI Academy', href: 'https://academy.openai.com/' } },
      { name: 'Gemini', maker: 'Google', logo: '/images/logos/google.svg', relation: 'use', make: 'Very long context, video understanding and notebooks for study groups.', guide: { label: 'Model comparison', href: '/blog/chatgpt-vs-claude-vs-gemini-2026' }, official: { label: 'Google AI for developers', href: 'https://ai.google.dev/' } },
    ],
  },
  {
    id: 'film', label: 'Film and image', line: 'Storyboards, camera moves and finished shots.',
    tools: [
      { name: 'Higgsfield', maker: 'Higgsfield', logo: null, relation: 'referral', make: 'Directed camera moves, consistent characters and short films from a storyboard.', guide: { label: 'Higgsfield film guide', href: '/guides/higgsfield-ai-video-guide' }, official: { label: 'higgsfield.ai', href: 'https://higgsfield.ai' }, referral: '/go/higgsfield' },
      { name: 'Midjourney', maker: 'Midjourney', logo: '/images/logos/midjourney.svg', relation: 'use', make: 'Visual direction, concept art and a look a whole team can hold to.', guide: { label: 'Midjourney guide', href: '/guides/midjourney-guide' }, official: { label: 'Midjourney docs', href: 'https://docs.midjourney.com/' } },
    ],
  },
  {
    id: 'sound', label: 'Voice and music', line: 'Narration, dubbing, score and song.',
    tools: [
      { name: 'ElevenLabs', maker: 'ElevenLabs', logo: '/images/logos/elevenlabs.svg', relation: 'referral', make: 'Narration, multilingual dubbing and voice agents for a project or a help desk.', guide: { label: 'ElevenLabs voice guide', href: '/guides/elevenlabs-voice-guide' }, official: { label: 'ElevenLabs docs', href: 'https://elevenlabs.io/docs' }, referral: '/go/elevenlabs' },
      { name: 'Suno', maker: 'Suno', logo: '/images/logos/suno.svg', relation: 'use', make: 'Original songs and scores, from a lyric sheet to a mastered track.', guide: { label: 'Suno prompt playbook', href: '/guides/suno-prompt-playbook' }, official: { label: 'suno.com', href: 'https://suno.com' } },
    ],
  },
  {
    id: 'ship', label: 'Build and ship', line: 'From a repository to a product people can open.',
    tools: [
      { name: 'Vercel', maker: 'Vercel', logo: '/images/logos/vercel.webp', relation: 'use', make: 'A live website or app from a student repository, with a preview for every change.', guide: { label: 'Vercel AI SDK guide', href: '/guides/vercel-ai-sdk' }, official: { label: 'AI SDK docs', href: 'https://ai-sdk.dev/' } },
      { name: 'Supabase', maker: 'Supabase', logo: '/images/logos/supabase.webp', relation: 'use', make: 'Accounts, a database and storage for a product built in a weekend.', official: { label: 'Supabase docs', href: 'https://supabase.com/docs' } },
      { name: 'Cloudflare', maker: 'Cloudflare', logo: '/images/logos/cloudflare.webp', relation: 'use', make: 'Agents and small services that run close to the user and cost little to keep alive.', official: { label: 'Workers AI docs', href: 'https://developers.cloudflare.com/workers-ai/' } },
      { name: 'GitHub', maker: 'GitHub', logo: null, relation: 'use', make: 'Version control, review and a public portfolio of the work.', guide: { label: 'Claude Code: getting started', href: '/guides/claude-code-getting-started' }, official: { label: 'GitHub Education', href: 'https://education.github.com/' } },
    ],
  },
  {
    id: 'research', label: 'Data and research', line: 'Open models, compute and evidence.',
    tools: [
      { name: 'Hugging Face', maker: 'Hugging Face', logo: '/images/logos/huggingface.svg', relation: 'use', make: 'Open models and datasets a research group can inspect, fine-tune and cite.', official: { label: 'Hugging Face courses', href: 'https://huggingface.co/learn' } },
      { name: 'NVIDIA', maker: 'NVIDIA', logo: '/images/logos/nvidia.svg', relation: 'use', make: 'Accelerated computing for training, simulation and local inference.', guide: { label: 'GTC 2026 breakdown', href: '/blog/nvidia-gtc-2026-ai-architect-breakdown' }, official: { label: 'NVIDIA training', href: 'https://www.nvidia.com/en-us/training/' } },
      { name: 'Apify', maker: 'Apify', logo: null, relation: 'referral', make: 'Public web data collected on a schedule, for market studies and monitoring.', guide: { label: 'Apify first run', href: '/blog/apify-actor-api-first-run' }, official: { label: 'Apify Academy', href: 'https://docs.apify.com/academy' }, referral: '/go/apify' },
    ],
  },
]

// Courses and publications worth an evening. Linked as references: none of these
// institutions is a partner, and no institutional marks are used.
export const library = [
  {
    id: 'create', label: 'Create',
    outside: [
      { who: 'Harvard', title: 'CS50’s Introduction to Artificial Intelligence with Python', href: 'https://cs50.harvard.edu/ai/', why: 'The clearest free first course in how these systems work.' },
      { who: 'Hugging Face', title: 'Open courses on language, audio and diffusion models', href: 'https://huggingface.co/learn', why: 'Hands-on notebooks for the models behind image, sound and text.' },
    ],
    ours: [{ label: 'Image generation mastery', href: '/guides/image-generation-mastery' }, { label: 'Higgsfield music video workflow', href: '/guides/higgsfield-music-video-workflow' }, { label: 'Suno prompt playbook', href: '/guides/suno-prompt-playbook' }],
  },
  {
    id: 'build', label: 'Build',
    outside: [
      { who: 'MIT', title: '6.S191 Introduction to Deep Learning', href: 'https://introtodeeplearning.com/', why: 'A fast, current lecture series with labs you can run.' },
      { who: 'Carnegie Mellon', title: '11-785 Introduction to Deep Learning', href: 'https://deeplearning.cs.cmu.edu/', why: 'The demanding version, with full assignments.' },
      { who: 'University of Amsterdam', title: 'UvA Deep Learning tutorials', href: 'https://uvadlc-notebooks.readthedocs.io/', why: 'Worked notebooks from the Amsterdam master’s course.' },
    ],
    ours: [{ label: 'Claude Code: getting started', href: '/guides/claude-code-getting-started' }, { label: 'First agent primer', href: '/guides/first-agent-primer' }, { label: 'Anatomy of a production skill', href: '/guides/anatomy-of-a-production-skill' }],
  },
  {
    id: 'research', label: 'Research',
    outside: [
      { who: 'Stanford', title: 'CS224N Natural Language Processing with Deep Learning', href: 'https://web.stanford.edu/class/cs224n/', why: 'The reference course for language models.' },
      { who: 'Stanford HAI', title: 'The AI Index report', href: 'https://hai.stanford.edu/ai-index', why: 'The yearly evidence base on what the technology can and cannot do.' },
      { who: 'ETH Zürich', title: 'ETH AI Center', href: 'https://ai.ethz.ch/', why: 'Open seminars and research across disciplines.' },
      { who: 'TUM and LMU', title: 'Munich Center for Machine Learning', href: 'https://mcml.ai/', why: 'Publications and talks from one of Germany’s national AI centres.' },
    ],
    ours: [{ label: 'The six-minute source-check case', href: '/partnerships/universities/source-check' }, { label: 'LLM evals with Claude Code', href: '/blog/llm-evals-claude-code-guide' }, { label: 'Research notes', href: '/research' }],
  },
  {
    id: 'lead', label: 'Lead',
    outside: [
      { who: 'Oxford', title: 'Oxford Internet Institute', href: 'https://www.oii.ox.ac.uk/', why: 'Research on how technology changes institutions and society.' },
      { who: 'Cambridge', title: 'Leverhulme Centre for the Future of Intelligence', href: 'https://www.lcfi.ac.uk/', why: 'Long-view work on what capable AI means for people.' },
      { who: 'UNSW Sydney', title: 'UNSW AI Institute', href: 'https://www.unsw.edu.au/unsw-ai', why: 'An Australian centre joining technical and creative disciplines.' },
    ],
    ours: [{ label: 'AI operating systems workshop', href: '/guides/ai-operating-systems-workshop' }, { label: 'Choosing an AI development partner', href: '/guides/choosing-ai-development-partner' }, { label: 'AI architecture field notes', href: '/ai-architecture' }],
  },
] as const

export const milestones = [
  { when: 'Until 2026', what: 'Almost five years at Oracle, ending as AI Architect in the EMEA AI Center of Excellence', note: 'Former role. Oracle does not sponsor or endorse this work.', href: 'https://www.linkedin.com/posts/frank-x-riemer_after-almost-5-years-today-im-saying-goodbye-activity-7466943560559427584-nEGk' },
  { when: 'Teaching', what: 'A student session at MCI, The Entrepreneurial School, and an AI and Ikigai workshop for NLdigital NextGen', note: 'Two delivered sessions, each with a public record.', href: 'https://www.linkedin.com/posts/frank-x-riemer_today-i-get-to-run-an-ikigai-personal-branding-activity-7462405815321378816-pcyi' },
  { when: 'November 2026', what: 'Hackathon win at the Supabase × Claude community meetup in Amsterdam', note: 'My own account; there is no public award listing. The demo we built that evening is still online.', href: 'https://starlight-mission-control.frankxai.workers.dev/' },
  { when: 'Now', what: 'Impact Fellow at REC Impact, University of Amsterdam', note: 'A personal fellowship held by Frank Riemer.', href: 'https://recimpact.uva.nl/voor-partners/word-onderdeel-van-onze-community/word-impact-fellow' },
  { when: 'Open source', what: 'The Starlight Intelligence System and Agentic Creator OS, published with their source', note: 'Read the protocol, the agent briefs and the licences.', href: 'https://github.com/Starlight-Intelligence/Starlight-Intelligence-System' },
] as const

export const ventures = [
  { name: 'Starlight Intelligence', href: 'https://starlightintelligence.ai' },
  { name: 'GenCreator', href: '/gencreator' },
  { name: 'Agentic Income', href: 'https://agenticincome.ai' },
  { name: 'AI Architect Academy', href: '/ai-architect-academy' },
] as const

type Journey = {
  id: string; who: string; line: string; offers: readonly string[]
  cta: string; programme?: UniversityProgramme['id']; audience: AudienceId
  also?: Link
}
export const journeys: readonly Journey[] = [
  { id: 'lecturers', who: 'Lecturers and programme directors', line: 'A session your students will still be arguing about next week.', offers: ['Guest lectures built on a decision from your syllabus', 'Half-day practical workshops', 'Course modules with rubrics', 'Teaching materials you keep'], cta: 'Request a guest lecture', programme: 'lecture', audience: 'academic', also: { label: 'Explore workshop programmes', href: '?programme=workshop#formats' } },
  { id: 'innovation', who: 'Entrepreneurship and innovation directors', line: 'Founders who leave with a product, a price and a customer conversation.', offers: ['Venture-building programmes', 'Startup challenges', 'Hackathons with a public demo', 'Sponsored innovation experiences'], cta: 'Design a campus innovation programme', programme: 'venture', audience: 'founder' },
  { id: 'research', who: 'Research leaders', line: 'A result that someone outside the group has already rerun.', offers: ['Applied intelligence research', 'Reproducible workflows', 'Specialized agents for a research question', 'Research translation into working tools'], cta: 'Discuss a research collaboration', programme: 'research', audience: 'academic' },
  { id: 'leadership', who: 'Deans, CIOs and institutional leadership', line: 'A decision you can defend, made on your own data.', offers: ['Executive education', 'AI adoption programmes', 'Technology pilots with a human baseline', 'Organizational intelligence'], cta: 'Plan an executive session', programme: 'executive', audience: 'academic', also: { label: 'Discover Starlight technology', href: 'https://starlightintelligence.ai' } },
  { id: 'faculty', who: 'Faculty', line: 'Teach it yourself next term, with materials that are yours to adapt.', offers: ['Licensable curricula', 'Facilitator training', 'Three rehearsed labs', 'A shared marking rubric'], cta: 'Explore institutional licensing', programme: 'cohort', audience: 'academic' },
  { id: 'students', who: 'Students', line: 'Open the tools tonight and make something with your name on it.', offers: ['Free guides and exercises', 'One free student lab a month for a selected host', 'Digital products and starter kits', 'Projects worth putting in a portfolio'], cta: 'Bring a lab to your society', programme: 'student', audience: 'student', also: { label: 'Start creating', href: '#library' } },
  { id: 'partners', who: 'Technology partners', line: 'Put your platform in the hands of people who will build with it.', offers: ['Sponsored campus programmes', 'Educational adoption', 'Technical contributions and credits', 'Jointly developed experiences'], cta: 'Discuss a sponsored programme', audience: 'technology', also: { label: 'Technology partnerships', href: '/partnerships' } },
]

// Proposed by the implementer in PR #1384 and not approved. Never rendered.
export const pendingFees = [
  { programme: 'studio', proposed: 'From €4,500' },
  { programme: 'venture', proposed: 'From €6,500' },
] as const

// The superintelligence question. Written to the FrankX point of view: every
// forecast is attributed and dated, the forecaster's interest is disclosed, a
// scenario range replaces a date, and both errors are stated before a choice.
export const frontier = {
  kicker: 'Proposed interdisciplinary research programme',
  title: ['Humanity in the Age', 'of Superintelligence.'],
  lead: 'A research programme I am proposing to universities: one claim from the frontier, examined by every faculty it touches. It is not yet funded, hosted or approved anywhere. It begins with a sentence and eight questions.',
  quote: 'Superintelligence is arriving. How humanity acts over the next year will have great consequence on what future world we live in.',
  attribution: 'Alexandr Wang, chief AI officer at Meta, in an article on X, 22 November 2026',
  source: 'https://x.com/alexandr_wang/article/2124636606959345776',
  interest: 'Meta builds and sells these systems, so it gains if the forecast is believed. I read it as a serious claim from an interested party, and as a question a university is well placed to examine.',
  image: img('07-superintelligence-research-campus'),
  alt: 'An imagined research campus in a garden valley, with scientists at work behind curved glass',
  scenarios: [
    { name: 'It plateaus', text: 'Systems stay about as capable as today’s best. The work becomes adoption, because most organisations use a fraction of what already exists.', watch: 'Benchmark results flatten for a year while prices keep falling.' },
    { name: 'It continues', text: 'Each year’s systems finish longer and harder tasks with less supervision.', watch: 'How long a task an agent completes unaided, and how often a person has to repair it.' },
    { name: 'It accelerates', text: 'Systems begin to speed up research itself, including research on AI.', watch: 'Results that specialists confirm independently, in mathematics and the sciences first.' },
  ],
  bottleneck: 'Some things stay slow in all three: checking that an answer is right, experiments in the physical world, energy and chips, and the pace at which institutions change.',
  errors: [
    { name: 'Move too early', text: 'You rebuild a curriculum around a forecast and the forecast is wrong. You have spent a year and some trust.' },
    { name: 'Wait for proof', text: 'Your graduates meet these systems for the first time at work, after other people have set the rules.' },
  ],
  choice: 'I would teach what holds in all three cases: how to judge machine work, how to build with it, and where a person has to decide.',
  questions: [
    { q: 'When a machine produces a result no single person can check, what should count as knowing it is true?', field: 'Mathematics, philosophy, computer science' },
    { q: 'Which skills still have to be learned unaided, and how would we test that?', field: 'Education, psychology' },
    { q: 'What does one person with a team of agents actually produce, once review time is counted?', field: 'Economics, business' },
    { q: 'Where must a system stop and ask, and who decides where that line sits?', field: 'Law, human–computer interaction' },
    { q: 'Who gets access first, and what does a year’s head start do to a region or a firm?', field: 'Economics, sociology' },
    { q: 'How should a university govern tools that improve faster than its committees meet?', field: 'Public administration' },
    { q: 'When anyone can make a film in an evening, what makes one worth watching?', field: 'Media, arts' },
    { q: 'What do people choose to do when capable help is cheap?', field: 'Psychology, philosophy' },
  ],
  reading: [
    { who: 'Alexandr Wang, Meta', what: 'Superintelligence is Arriving', when: 'Article on X, November 2026', href: 'https://x.com/alexandr_wang/article/2124636606959345776' },
    { who: 'Mark Zuckerberg, Meta', what: 'Personal Superintelligence', when: 'Open letter, July 2025', href: 'https://www.meta.com/superintelligence/' },
    { who: 'Mark Zuckerberg, Meta', what: 'The Future is for Everyone', when: 'Essay, 2026', href: 'https://www.meta.com/thefutureisforeveryone/' },
    { who: 'Sam Altman, OpenAI', what: 'The Gentle Singularity', when: 'Essay, June 2025', href: 'https://blog.samaltman.com/the-gentle-singularity' },
    { who: 'Dario Amodei, Anthropic', what: 'Machines of Loving Grace', when: 'Essay, October 2024', href: 'https://www.darioamodei.com/essay/machines-of-loving-grace' },
  ],
  readingNote: 'Each of these authors leads a company that gains if its forecast is believed. Read them as primary sources, then test them.',
} as const

// The larger proposition. Starlight's own position, stated as belief and practice.
// Nothing here says superintelligence exists or that Starlight has it.
export const manifesto = {
  kicker: 'The age of superintelligence',
  image: img('06-giant-minds-campus'),
  alt: 'Two students look up at a campus of gardens, waterfalls and vast glass faces threaded with light',
  caption: 'Concept visualisations throughout. No real campus or facility is shown.',
  title: ['Intelligence is becoming abundant.', 'What we make of it is still ours.'],
  lead: [
    'For most of history the scarce thing was someone who could think a problem through with you. That is changing quickly. The laboratories building these systems say something far larger is close.',
    'Nobody has shown that it has arrived, and we do not claim to hold it. We work on the part a university can own: what people learn, make and decide when capable help is everywhere.',
  ],
  principles: [
    { name: 'Human agency', text: 'A person signs the work. Every system we build can be stopped, inspected and overruled.' },
    { name: 'Creativity', text: 'A film, a song or a company once needed a crew. Now it needs a point of view, and that can be taught.' },
    { name: 'Scientific discovery', text: 'A tireless research partner changes what a small group can attempt. A result counts when someone else has rerun it.' },
    { name: 'Intellectual sovereignty', text: 'Your data, your prompts and your work stay yours. So does the ability to think without the machine.' },
    { name: 'Responsible progress', text: 'Move at the speed of evidence. Say what was tested, what failed and what is still a guess.' },
    { name: 'Shared prosperity', text: 'The guides are free and the source is open. Capability that stays with a few is a failure of design.' },
  ],
} as const

export const keynote = {
  kicker: 'The signature keynote',
  title: ['Humanity at the', 'Intelligence Frontier.'],
  lead: 'Forty-five minutes that leave a room clear-eyed and ready to build. What the laboratories have actually shipped. What they forecast, and who gains if you believe them. Then the part that belongs to us: what a student, a researcher and an institution can do on Monday.',
  acts: [
    { name: 'What is real', text: 'Live demonstrations and primary sources. A film, a song and a working product made in front of the room.' },
    { name: 'What is forecast', text: 'The claims of the frontier laboratories, each with its author, its date and its interest. Three ways the next years could go.' },
    { name: 'What is ours', text: 'Agency, craft and judgment. The skills that hold their value in every scenario, and how a university teaches them.' },
  ],
  programme: 'keynote' as const,
  image: img('09-human-flourishing-campus'),
} as const

// How we work with an institution. Each line is a commitment already made on these pages.
export const charter = [
  { name: 'Academic independence', text: 'Your faculty set the learning goals, the assessment and the research method. I do not grade and I do not steer findings.' },
  { name: 'Student work stays with students', text: 'No assignment of intellectual property, and nothing of ours to buy or install.' },
  { name: 'Consent before data', text: 'Teaching runs on public or synthetic material. Research with participants waits for your ethics process.' },
  { name: 'Prices in writing', text: 'A written scope and quote before any date is held.' },
  { name: 'Interests disclosed', text: 'Three referral relationships, each named on this page. No technology company pays for a place in the teaching.' },
] as const

// The wider house. `href: null` marks a direction that has no public home yet.
export const family = [
  { name: 'Starlight Intelligence', line: 'Architecting the age of superintelligence.', href: 'https://starlightintelligence.ai' },
  { name: 'Starlight Academy', line: 'Education for the age of superintelligence.', href: 'https://www.starlightintelligence.academy' },
  { name: 'Starlight Institute', line: 'What happens when intelligence becomes abundant?', href: null },
  { name: 'Project Prometheus', line: 'Beyond artificial intelligence. Towards human advancement.', href: null },
  { name: 'Arcanea', line: 'A universe without limits to imagination.', href: 'https://arcanea.ai' },
  { name: 'Agentic Income', line: 'Economic agency in the age of intelligence.', href: 'https://agenticincome.ai' },
  { name: 'GenCreator', line: 'The imagination engine.', href: 'https://gencreator.ai' },
] as const

export const closing = {
  kicker: 'The campaign',
  title: ['What will humanity', 'create next?'],
  lead: 'It starts in one room, on one campus, with people who decide to make something. Bring an experience to yours, or keep learning with us after the session ends.',
  academy: { label: 'Continue at Starlight Academy', href: 'https://www.starlightintelligence.academy' },
} as const
