/**
 * Ana Hermes Agent education content.
 * Public-safe only: no client names, candidates, prices, or private template URLs.
 * Voice: non-technical, founder-level, bilingual-friendly.
 */

export const anaHermesEducationMeta = {
  path: '/friends/ana/hermes-agent',
  title: 'Ana | Your Agentic HR Agency Guide',
  description:
    'A calm, step-by-step guide for Ana: how to run a human-led HR agency with Hermes Agent, Codex plugins, Google Drive, and clear approvals—without overwhelm.',
} as const

export const ladderSteps = [
  {
    level: '0',
    title: 'Stay the leader',
    time: 'Always',
    result: 'You decide people, price, and what leaves the building.',
    doThis:
      'Keep one rule: AI prepares and checks. You approve. Silence is not approval.',
  },
  {
    level: '1',
    title: 'One clean home for work',
    time: 'Half a day',
    result: 'Every active client has a folder, an owner, and a next step.',
    doThis:
      'Use Google Drive as the company home: masters (view-only), active engagements, approved deliverables, research, content drafts, archive.',
  },
  {
    level: '2',
    title: 'Practice once with fake data',
    time: '1–2 hours',
    result: 'The team trusts the path before a real client is touched.',
    doThis:
      'Run one made-up engagement from first call → kickoff draft. No real candidates. No real invoices. No sending.',
  },
  {
    level: '3',
    title: 'Add one assistant',
    time: 'This week',
    result: 'Notes become structured. Nothing is auto-sent.',
    doThis:
      'Start with Hermes Agent and the HR Agency skill for morning board and first-call capture. Or install the Codex HR plugin if you prefer that desk.',
  },
  {
    level: '4',
    title: 'Templates without chaos',
    time: 'When masters exist',
    result: 'Pretty documents stay on-brand; masters are never overwritten.',
    doThis:
      'Copy masters only (Google Docs or Canva). Visual check on Canva. Money facts come from approved offer or finance—not from invention.',
  },
  {
    level: '5',
    title: 'Scale only what is boring',
    time: 'After weeks 3–4',
    result: 'More clients, same calm. You stay on design: teams, growth, retreats.',
    doThis:
      'Automate prep and checks. Keep human gates for hire, price, invoice, publish, and send. Add a second operator seat only when the board is already clean.',
  },
] as const

export const toolRoles = [
  {
    name: 'You (Ana)',
    role: 'Founder & approver',
    bestFor:
      'Client trust, hiring judgment, pricing, scope, retreat design, team-growth direction, final send.',
    notFor: 'Typing the same status board every morning by hand if an assistant can draft it.',
  },
  {
    name: 'Google Drive',
    role: 'Company filing cabinet',
    bestFor:
      'Masters, engagement folders, approved PDFs, research library, content drafts, archive, backup, access control.',
    notFor: 'Candidate CVs, bank credentials, or being the only place invoices “exist.”',
  },
  {
    name: 'Google Docs SOPs',
    role: 'Living team playbook',
    bestFor:
      'System notes, SOP checklists your team fills during real work, comments, weekly improvements.',
    notFor: 'Storing personal candidate data or becoming the invoice archive.',
  },
  {
    name: 'Hermes Agent + HR skill',
    role: 'Daily thinking partner',
    bestFor:
      'Morning board, first-call structure, research briefs, package design, invoice content packs, bilingual drafts, “what next?” coaching in plain language.',
    notFor: 'Autonomous hiring, silent approvals, or replacing your Drive/ATS.',
  },
  {
    name: 'Codex + Ana HR plugin',
    role: 'Structured operations desk',
    bestFor:
      'Following SOP-00…07 with validation, template jobs, practice runs, and installable team workflow.',
    notFor: 'Skip-the-human shortcuts or putting live client files into GitHub.',
  },
  {
    name: 'ATS (candidate system)',
    role: 'People evidence home',
    bestFor: 'CVs, interviews, pipeline stages, identity data.',
    notFor: 'Marketing Drive folders or public pages.',
  },
  {
    name: 'Finance system',
    role: 'Money truth',
    bestFor: 'Invoice numbers, tax treatment, paid/unpaid, bank rails (with your accountant).',
    notFor: 'Pretty layout experiments alone.',
  },
  {
    name: 'Canva',
    role: 'Brand surface',
    bestFor: 'Offers, invoices, presentations that look like Ana—export PDF into Drive + archive.',
    notFor: 'Being the only archive of invoices or the tax system of record.',
  },
] as const

export const flowMap = [
  {
    stage: 'Daily board',
    hermes: 'Draft alias-only board: stage, owner, due, blocker, approval needed.',
    codex: 'SOP-00 manager morning control.',
    drive: 'Nothing new required—links stay private.',
    ana: 'Set priorities. Unblock people and money decisions.',
  },
  {
    stage: 'First client call',
    hermes: 'Guided capture: facts vs assumptions, open decisions, owners.',
    codex: 'SOP-01 structured record.',
    drive: 'Engagement folder created; notes stay private.',
    ana: 'Confirm scope boundary with the client.',
  },
  {
    stage: 'Kickoff & role',
    hermes: 'Checklist of missing decisions; draft scorecard language (job-relevant only).',
    codex: 'SOP-02 / SOP-03 with validation.',
    drive: 'Copy kickoff / JD master into engagement folder.',
    ana: 'Approve scope and role criteria.',
  },
  {
    stage: 'Offer & invoice',
    hermes: 'Content pack + arithmetic check from your approved numbers only.',
    codex: 'SOP-04 / SOP-06 money gates.',
    drive: 'Drafts + approval cards; archive final PDF.',
    ana: 'Approve price, then invoice, then send—separately.',
  },
  {
    stage: 'Recruiting delivery',
    hermes: 'Weekly client update from aggregate counts only.',
    codex: 'SOP-05 process support.',
    drive: 'Status notes without CVs; ATS remains home for people.',
    ana: 'Human shortlist and hire decisions with the client.',
  },
  {
    stage: 'Teams, neuroscience-informed practice, retreats',
    hermes: 'Research library + workshop/retreat logistics drafts (voluntary, non-clinical).',
    codex: 'Optional research skill; never selection signals.',
    drive: 'Workshop packs in client folder after Ana review.',
    ana: 'Design intent, safety, and facilitation quality.',
  },
] as const

export const systemAndSopsPath = [
  {
    title: 'Keep your Google Docs System & SOPs',
    detail:
      'Your team already fills living documents. That stays the daily playbook. Improve them when the team learns—do not force everything into code on day one.',
  },
  {
    title: 'Mirror only the stable method',
    detail:
      'When a SOP stops changing every week, its public-safe steps can live in the business kit / plugin so assistants follow the same sequence. Private client fill-ins never go to GitHub.',
  },
  {
    title: 'One “system page” for Ana',
    detail:
      'A short SYSTEM note (in Drive) that says: who approves what, where masters live, which ATS/finance tools are real, and which assistant to open for which job. Hermes can draft it; you own the truth.',
  },
  {
    title: 'Local computer vs cloud',
    detail:
      'Local = install assistants (Hermes, Codex) and optional practice files. Cloud Drive = company records and team access. Public GitHub kit = blank methods and plugins only—never live clients.',
  },
] as const

export const firstFifteenMinutes = [
  'Open this page and the collaboration hub—bookmark both.',
  'Write three lines in Drive: who approves price, who owns the board, where masters live.',
  'Ask Hermes: “Use HR Agency Agentic OS. Run a fictional first-call capture. Do not send anything.”',
  'Or open the team workflow page and install the Codex plugin when you are ready for that desk.',
  'Stop. Celebrate one clean practice—not ten tools.',
] as const

export const scaleWithoutOverwhelm = [
  {
    title: 'Add clients, not complexity',
    detail: 'Same stages for every engagement. New folders, not new inventions.',
  },
  {
    title: 'Automate prep, never judgment',
    detail: 'Boards, drafts, checks, and reminders can accelerate. Hire, price, and send stay human.',
  },
  {
    title: 'Protect your founder zone',
    detail:
      'Your leverage is recruiting quality, team dynamics, human growth, and retreat design—not retyping invoices.',
  },
  {
    title: 'US and Spanish-speaking clients',
    detail:
      'Same operating path; language and counsel differ. Bilingual drafts are fine. Tax and employment law go to qualified advisors.',
  },
] as const

export const promptCards = [
  {
    label: 'Morning',
    prompt:
      'Use HR Agency Agentic OS. Run manager morning control for private engagement records. Show only client aliases, stage, owner, due date, blocker, approval needed, and next action. Do not create, send, price, invoice, or publish.',
  },
  {
    label: 'First call',
    prompt:
      'Use SOP-01. Guide first-call capture one section at a time. Separate facts, assumptions, owners, and due dates. Candidate data stays in the ATS. Do not send or set price.',
  },
  {
    label: 'Retreat / team practice',
    prompt:
      'Help me design a voluntary team workshop or retreat outline for [topic]. Use ordinary collaboration practices only—no personality typing or hiring signals. Draft logistics and a bilingual agenda for my review.',
  },
] as const
