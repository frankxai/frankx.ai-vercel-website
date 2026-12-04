// Content for the unlisted Amsterdam fellowship page only. Kept in its own module so the public
// universities route never ships it: only the proposal page and its lazily loaded salon import it.
// The Amsterdam page, revision 7: direction C (the Amsterdam Salon) with two cinematic stills
// from direction A. Event registrations, status metrics and internal roadmaps stay off this page.
export const amsterdam = {
  eyebrow: 'Frank Riemer · Impact Fellow, REC Impact, University of Amsterdam',
  title: ['What will we do with our minds', 'when thinking is no longer scarce?'],
  copy: 'For most of history, intelligence was the bottleneck. It is becoming the cheapest thing in the room. I’m spending my fellowship at the University of Amsterdam on what that means for the people who learn, build and decide.',
  notice: 'A personal page by Frank Riemer, Impact Fellow at REC Impact. Not an official UvA publication.',
  // Used by the guided presentation and the print summary.
  image: '/images/partnerships/universities/academia/amsterdam.webp',
  alt: 'An imagined Amsterdam canal at blue hour with a glass and brick academic building, its windows lit',
} as const

export const introduction = {
  lead: 'I spent almost five years helping large organisations put AI to work. Now I build my own systems, make music with them, and teach people to make something real in the same session they first learn.',
  credentials: 'Founder of Starlight Intelligence. Formerly AI Architect in Oracle’s EMEA AI Center of Excellence. Sessions with students at MCI and with NLdigital NextGen.',
  image: '/images/portraits/frank-presenting-oracle-2025.jpg',
  alt: 'Frank Riemer speaking with a microphone beside a projected slide',
  caption: 'Presenting in Amsterdam, 2025.',
} as const

export const stills = {
  research: { image: '/images/partnerships/universities/academia/07-superintelligence-research-campus.webp', alt: 'An imagined research campus in a garden valley, with scientists at work behind curved glass', line: 'Three questions for the fellowship.' },
  invitation: { image: '/images/partnerships/universities/academia/09-human-flourishing-campus.webp', alt: 'An imagined campus of gardens, water and glass at golden hour, with people walking between the buildings' },
  caption: 'Concept images show imagined places, not UvA buildings.',
} as const

// The three curated research directions. Each is a proposal until an academic lead takes it on.
export const directions = [
  {
    id: 'agency', numeral: 'i', title: 'Personal superintelligence and human agency',
    question: 'Who is still deciding when everyone has a brilliant assistant?',
    proposal: [
      { label: 'Why now', text: 'Assistants now draft, plan and advise at a level many people cannot check for themselves.' },
      { label: 'The question', text: 'How does leaning on a capable assistant change judgement, skill and who owns a decision?' },
      { label: 'A first study', text: 'People make real decisions with and without an assistant, then again without it a week later. We compare decision quality and what each person can still explain.' },
      { label: 'What it needs', text: 'An academic lead in psychology, education or philosophy, and ethics review before anyone takes part.' },
    ],
  },
  {
    id: 'delegation', numeral: 'ii', title: 'Agentic reliability and responsible delegation',
    question: 'When can you hand a task to an agent and walk away?',
    proposal: [
      { label: 'Why now', text: 'Agents now take multi-step actions in email, code and payments, often faster than anyone reviews them.' },
      { label: 'The question', text: 'What makes delegation safe enough: the task, the agent, or the way a person checks the work?' },
      { label: 'A first study', text: 'Realistic tasks with planted errors, run under different review designs. We count which errors people catch, and publish the ones nobody does.' },
      { label: 'What it needs', text: 'An academic lead in computer science or information systems. The test set and tooling would be open.' },
    ],
  },
  {
    id: 'enablement', numeral: 'iii', title: 'AI enablement for entrepreneurs and SMEs',
    question: 'What can ten people build now that once needed a department?',
    proposal: [
      { label: 'Why now', text: 'Small firms have the same tools as large ones, but not the people to test them.' },
      { label: 'The question', text: 'Which processes pay back first for a small firm, and what does it cost to keep them running?' },
      { label: 'A first study', text: 'A small group of Amsterdam founders and SMEs over one quarter, with time, quality and cost recorded before and after.' },
      { label: 'What it needs', text: 'An academic lead in entrepreneurship or business, and founders willing to share their numbers.' },
    ],
  },
] as const

export const learning = {
  title: ['Start with what you care about.', 'Then teach the machine.'],
  signature: {
    name: 'Ikigai × Context Engineering',
    text: 'Students map what they love, what they are good at and what the world needs. Then they write it down as context a model can use, and watch the same assistant give them far better advice. It grows out of the AI and Ikigai workshop I ran for NLdigital NextGen in Amsterdam in May 2026.',
    link: { label: 'The May 2026 workshop', url: 'https://www.linkedin.com/posts/frank-x-riemer_today-i-get-to-run-an-ikigai-personal-branding-activity-7462405815321378816-pcyi' },
  },
  formats: [
    { name: 'A film in an evening', text: 'Make a short film or a song with current tools, then take apart what the model got wrong.' },
    { name: 'The founder clinic', text: 'Bring one real business process. Leave with a version running on AI and a way to check it.' },
    { name: 'A guest lecture', text: 'Forty-five minutes inside an existing course, built around one decision your students should be able to defend.' },
  ],
} as const

export const work = [
  { when: '2024–2026', what: 'AI Architect, Oracle EMEA AI Center of Excellence', url: 'https://www.linkedin.com/posts/frank-x-riemer_after-almost-5-years-today-im-saying-goodbye-activity-7466943560559427584-nEGk' },
  { when: 'May 2026', what: 'AI and Ikigai workshop, NLdigital NextGen × Young Oracle Board', url: 'https://nl.linkedin.com/showcase/nldigitalnextgen/' },
  { when: 'Nov 2026', what: 'Hackathon win, Supabase × Claude community meetup, Amsterdam', url: 'https://starlight-mission-control.frankxai.workers.dev/' },
  { when: 'Open source', what: 'Starlight Intelligence System, the protocol my agents run on', url: 'https://github.com/Starlight-Intelligence/Starlight-Intelligence-System' },
  { when: 'Demo', what: 'A recorded agent mission you can step through, file by file', url: 'https://starlightintelligence.ai/missions?example=recorded' },
] as const

export const invitation = {
  title: 'Bring a question to the table.',
  text: 'Course leads, researchers, students and founders: tell me what you are working on, and I will reply with one concrete way we could start.',
} as const
