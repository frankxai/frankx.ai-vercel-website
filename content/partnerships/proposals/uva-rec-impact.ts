// An unlisted discussion draft, deliberately absent from the public partner registry.
export const proposal = {
  title: 'Intelligence, imagination and the future we create.',
  subtitle: 'Students, researchers and founders in one room, building with the tools I use to run my own companies. Two sessions to start, three challenges ready, and every working file open to inspection.',
  date: '1 December 2026',
  status: 'Fellowship working page',
  evidence: {
    status: 'reviewed' as const,
    reportUrl: null as string | null,
    label: 'Source and interface audit · 17 November 2026',
    detail: 'I checked every link and public file on this page on 17 November 2026. The demos are recordings. Nothing here reports adoption, performance or learning results.',
  },
}

export const chapters = [
  { id: 'opportunity', label: 'The shared opportunity', short: 'Opportunity' },
  { id: 'founder', label: 'Frank & Starlight', short: 'The work' },
  { id: 'systems', label: 'Inside the systems', short: 'Explore' },
  { id: 'possibilities', label: 'Research questions', short: 'Research' },
  { id: 'pilot', label: 'Challenges and teaching', short: 'Challenges' },
  { id: 'conversation', label: 'Join the collaboration', short: 'Get involved' },
] as const

// Public-safe selections. Dates describe only what the linked record establishes.
// Engagement totals, named client delivery and programme oversight are not inferred.
export const experienceCases = [
  {
    id: 'oracle', period: '2024–2026', title: 'Enterprise AI, inside the team',
    role: 'Technical contribution', setting: 'Oracle EMEA AI Center of Excellence',
    text: 'My Oracle chapter moved from cloud adoption into an AI Architect role in the EMEA AI Center of Excellence. It shaped the questions I bring to a build: whose problem is this, what will the system need to connect to, and how will a team judge whether it works?',
    transfer: 'Bring enterprise constraints into student engineering: integration, evaluation, ownership and the handover to the people using the system.',
    boundary: 'Customer cases and internal methods stay with Oracle.',
    proof: 'Public professional account; former role also identified by NLdigital.',
    links: [{ label: 'Professional account', url: 'https://www.linkedin.com/posts/frank-x-riemer_after-almost-5-years-today-im-saying-goodbye-activity-7466943560559427584-nEGk' }, { label: 'NLdigital speaker record', url: 'https://nl.linkedin.com/showcase/nldigitalnextgen/' }],
  },
  {
    id: 'students', period: 'Oracle chapter', title: 'AI in a student’s own context',
    role: 'Personal delivery', setting: 'MCI · The Entrepreneurial School',
    text: 'A session with MCI students connected AI to business context, communication and career choices. The starting point was the student’s own direction: what they care about, what they can build and how they explain its value.',
    transfer: 'Let students build around a real question, then explain their decisions to someone outside their discipline.',
    boundary: 'One session, by my own account. I have no partnership with MCI.',
    proof: 'Founder-authored public account of delivery.',
    links: [{ label: 'Student session account', url: 'https://www.linkedin.com/posts/frank-x-riemer_geno-university-students-activity-7312738017209733120-duck' }],
  },
  {
    id: 'partners', period: 'Oracle chapter', title: 'A shared technology conversation',
    role: 'Shared programme speaker', setting: 'Oracle Amsterdam Hub · NVIDIA ecosystem',
    text: 'An Oracle Amsterdam programme brought together AI, GPU and data-platform perspectives. The public recap names me among the speakers alongside NVIDIA partner Koen van den Berg and other contributors.',
    transfer: 'Help founders speak across technical and commercial teams, and understand where a cloud or technology partner can contribute.',
    boundary: 'Same programme, separate talks. I have no partnership with NVIDIA.',
    proof: 'Partner post containing the organiser’s event recap.',
    links: [{ label: 'Programme recap', url: 'https://www.linkedin.com/posts/koen-van-den-berg-161991_oracle-nvidia-ai-activity-7322543494827331586-az_Q' }],
  },
  {
    id: 'forum', period: 'Oracle chapter', title: 'Enterprise questions in the room',
    role: 'Event contribution', setting: 'Oracle AI and Data Forum · Utrecht',
    text: 'An attendee’s public account names me in the Oracle team at the Utrecht forum, alongside sessions on enterprise AI, data platforms and practical use cases.',
    transfer: 'Use the questions raised by enterprise adoption to help founders test whether a technically interesting prototype addresses a useful problem.',
    boundary: 'I was part of the Oracle team in the room. I did not give the keynote or the customer demos.',
    proof: 'Publicly indexed attendee account; LinkedIn may require sign-in.',
    links: [{ label: 'Attendee’s public account', url: 'https://nl.linkedin.com/in/resat-s-581951168' }],
  },
  {
    id: 'challenge', period: 'February 2026', title: 'Build, discover a limit, change course',
    role: 'Team technical contribution', setting: 'NLdigital NextGen AI hackathon',
    text: 'At the NLdigital challenge, our team explored misinformation through a Custom GPT, a Gemini Gem and a visual prototype. The useful lesson was a limitation: a convincing demonstration still needs evidence, evaluation and a clear account of failure.',
    transfer: 'Use short challenge formats to teach both construction and critical evaluation. Make the limitations part of the presentation.',
    boundary: 'We took part and built a prototype. We did not win, and it is not a validated detector.',
    proof: 'Public participant account, reposted by a teammate; organiser’s event record.',
    links: [{ label: 'Team’s public build account', url: 'https://nl.linkedin.com/in/tobias-martins-adami' }, { label: 'NLdigital event record', url: 'https://nl.linkedin.com/showcase/nldigitalnextgen/' }],
  },
  {
    id: 'nldigital', period: '19 May 2026', title: 'Purpose becomes a practical exercise',
    role: 'Personal delivery', setting: 'NLdigital NextGen × Young Oracle Board',
    text: 'An interactive AI and Ikigai workshop at Oracle’s Amsterdam office connected purpose, skills and career direction with practical uses of AI. The organiser’s announcement and follow-up support the delivery record.',
    transfer: 'Start a university programme with the people taking part: their interests, capabilities and the contribution they want to make.',
    boundary: 'One workshop. I did not measure learning outcomes.',
    proof: 'Official speaker announcement and organiser’s follow-up comment.',
    links: [{ label: 'Organiser’s announcement', url: 'https://nl.linkedin.com/showcase/nldigitalnextgen/' }, { label: 'Workshop and follow-up', url: 'https://www.linkedin.com/posts/frank-x-riemer_today-i-get-to-run-an-ikigai-personal-branding-activity-7462405815321378816-pcyi' }],
  },
  {
    id: 'independent', period: 'Now · 2026', title: 'Independent work you can inspect',
    role: 'Independent engineering', setting: 'Starlight Intelligence · FrankX',
    text: 'Today I am turning that experience into independently built systems and reusable working practices. Public repositories expose the instructions, source and licensing; recorded demonstrations show a specific workflow with its limits.',
    transfer: 'Give students and researchers something concrete to challenge, reproduce and improve, with clear ownership of their own work.',
    boundary: 'The source is public. Usage numbers are not.',
    proof: 'Pinned public protocol and repository history.',
    links: [{ label: 'Inspect the protocol', url: 'https://github.com/Starlight-Intelligence/Starlight-Intelligence-System/blob/e159af3f94e93190c4a8ae127884d8f0d560dd5a/SIP.md' }],
  },
] as const

const frankxSource = 'https://github.com/frankxai/frankx.ai-vercel-website/blob/a2ecff4adbc548904d1c07821a34e8e2d4095b64'
export const agentContracts = [
  {
    id: 'architect', name: 'Starlight Architect', host: 'Nilo', row: 1, column: 1,
    purpose: 'Inspect how an architecture brief defines its responsibilities and tools.',
    path: '.claude/agents/starlight-architecture-design.md',
    source: `${frankxSource}/.claude/agents/starlight-architecture-design.md`,
    limit: 'A written brief. It tells you what the agent is asked to do, and nothing about how well it does it.',
  },
  {
    id: 'research', name: 'Research Guardian', host: 'Brio', row: 2, column: 2,
    purpose: 'Examine the checks for citations, scope and regressions in a research edit.',
    path: '.claude/agents/research-guardian.md',
    source: `${frankxSource}/.claude/agents/research-guardian.md`,
    limit: 'You can read the checks. Whether they catch real errors is a test worth running together.',
  },
  {
    id: 'integrity', name: 'Integrity Guard', host: 'Riff', row: 3, column: 0,
    purpose: 'Read the contract for checking claims and language before publication.',
    path: '.claude/agents/integrity-guard.md',
    source: `${frankxSource}/.claude/agents/integrity-guard.md`,
    limit: 'A checklist on paper. I still sign off everything that gets published.',
  },
] as const

export const sourceProjects = [
  {
    name: 'Starlight Intelligence System', category: 'Protocol & reference source', status: 'Source verified',
    description: 'A public protocol and reference implementation for shared memory, agent instructions and tool interfaces.',
    inspect: 'Start with SIP.md: which decisions remain with the person running the system?',
    url: 'https://github.com/Starlight-Intelligence/Starlight-Intelligence-System',
    artifact: 'https://github.com/Starlight-Intelligence/Starlight-Intelligence-System/blob/e159af3f94e93190c4a8ae127884d8f0d560dd5a/SIP.md',
    license: 'MIT root license; review file-specific exceptions',
    licenseUrl: 'https://github.com/Starlight-Intelligence/Starlight-Intelligence-System/blob/e159af3f94e93190c4a8ae127884d8f0d560dd5a/LICENSE',
    limit: 'You can read all of it. This page does not run it.',
  },
  {
    name: 'Agentic Creator OS', category: 'Reusable working practices', status: 'Source verified',
    description: 'Public instructions and tooling for starting work, reviewing changes, checking results and handing work over.',
    inspect: 'Read the practice receipt: what does a successful check actually establish?',
    url: 'https://github.com/frankxai/agentic-creator-os',
    artifact: 'https://github.com/frankxai/agentic-creator-os/blob/6ec5910cd09bb9f7164947f7b48a58595e576423/README.md',
    license: 'Apache-2.0 root license; retain notices and exceptions',
    licenseUrl: 'https://github.com/frankxai/agentic-creator-os/blob/6ec5910cd09bb9f7164947f7b48a58595e576423/LICENSE',
    limit: 'Results on real projects are a separate question, and a good one for a study.',
  },
] as const

export const collaborationAreas = [
  {
    id: 'engineering', title: 'Engineering', contribution: 'Applied AI engineering and evaluation',
    question: 'What can we build, inspect and reproduce?',
    idea: 'Students and researchers test a bounded AI workflow against a simpler baseline. Bring enterprise integration questions into the lab, then make the assumptions and failures visible.',
    artifact: 'An inspectable prototype, a reproducible task set and an evaluation note.',
    measure: 'Does it improve quality or effort after accounting for errors and compute cost?',
    boundary: 'The academic lead owns research design, assessment and any ethics review.',
  },
  {
    id: 'entrepreneurship', title: 'Entrepreneurship', contribution: 'Entrepreneurship and enterprise adoption',
    question: 'What makes a prototype useful to someone else?',
    idea: 'Bring an existing idea into a founder clinic. Examine the user need, technical dependencies and route to an enterprise conversation, then choose one customer experiment.',
    artifact: 'A product brief, a reliability check and an experiment with a named learning goal.',
    measure: 'Does the next user conversation resolve an important uncertainty?',
    boundary: 'No investment readiness, commercial outcome or customer introduction is promised.',
  },
  {
    id: 'programmes', title: 'Programmes', contribution: 'Designing and operating interdisciplinary AI programmes',
    question: 'How do different disciplines build something together?',
    idea: 'Combine teaching, technical mentoring and review in a small programme. Give each team a clear question, responsibilities, decision points and a handover another team can follow.',
    artifact: 'A reusable programme brief, facilitator notes and a shared evaluation rubric.',
    measure: 'Can another facilitator run it, and can the people affected explain its benefit?',
    boundary: 'Institutional ownership, supervision, resources and continuation are agreed together.',
  },
] as const

export const pilotSteps = [
  { period: 'Before', title: 'Choose the question', text: 'One university contact and Frank select a useful task, agree the participants, data, ownership and a compute ceiling.' },
  { period: 'Week 1', title: 'Build & inspect', text: 'A proposed 90-minute workshop for two to four small teams. Build from an existing example and record what fails.' },
  { period: 'Week 2', title: 'Test & hand over', text: 'A proposed 60-minute review. Another team follows the instructions, checks the result and identifies what needs work.' },
] as const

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
