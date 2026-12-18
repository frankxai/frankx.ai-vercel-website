/**
 * Ana multi-surface architecture — public-safe SSOT for product education.
 * Maps sites, repos, reuse layers, and what Ana sees vs what engineers build.
 * Never put client, candidate, or commercial secrets here.
 */

export type AnaSurfaceKind =
  | 'private-collab'
  | 'founder-education'
  | 'ops-deep-dive'
  | 'public-product'
  | 'protocol-substrate'
  | 'ops-kit'
  | 'live-systems'
  | 'brand-site'

export type AnaSurface = {
  id: string
  kind: AnaSurfaceKind
  name: string
  url: string
  audience: string
  owns: string
  doesNotOwn: string
  indexable: boolean
  reuseOf: string[]
}

/** Where each layer of the stack lives and what it reuses. */
export const architectureLayers = [
  {
    id: 'human',
    name: 'Human judgment',
    plain: 'Ana and named teammates decide people, price, and what leaves the company.',
    research: 'Accountability, fail-closed money paths, human-in-the-loop AI governance.',
    build: 'Approval gates in SOPs and skills; never silent auto-send.',
  },
  {
    id: 'live',
    name: 'Live business systems',
    plain: 'Google Drive, ATS, finance, Canva — where real work and records live.',
    research: 'Records retention, access control, ES/US commercial evidence.',
    build: 'Folder schema + finance SoR + archive; Canva as export only.',
  },
  {
    id: 'ops',
    name: 'HR Operating System',
    plain: 'Repeatable client path: first call → kickoff → role → offer → recruiting → invoice → handoff.',
    research: 'Structured hiring evidence, process quality, privacy-by-design.',
    build: 'ana-ai-business-kit + Codex plugin + Hermes skill hr-agency-agentic-os.',
  },
  {
    id: 'ais',
    name: 'Ana Intelligence System (AIS)',
    plain: 'How people, events, and self-energy shape the work — sister story to Starlight.',
    research: 'People/Event intelligence design; IFS as foundation framing (non-clinical).',
    build: 'frankx.ai/ana-intelligence-system product narrative; compose with SIS, not replace ops.',
  },
  {
    id: 'sis',
    name: 'Starlight Intelligence System (SIS)',
    plain: 'Shared memory and agent substrate under many products — not Ana’s client files.',
    research: 'SIP protocol, vaults, provenance, multi-agent orchestration.',
    build: 'Starlight-Intelligence-System repo + starlightintelligence.org protocol.',
  },
  {
    id: 'sip',
    name: 'Starlight Intelligence Protocol (SIP)',
    plain: 'Open rules so assistants can share memory without vendor lock-in.',
    research: 'Sovereign memory contracts, attestation, forkable kits.',
    build: 'starlightintelligence.org/protocol — public, generic, no partner secrets.',
  },
] as const

export const surfaces: AnaSurface[] = [
  {
    id: 'hub',
    kind: 'private-collab',
    name: 'Collaboration hub',
    url: 'https://www.frankx.ai/friends/ana',
    audience: 'Ana + Frank + invited collaborators',
    owns: 'Principles, guide index, boundary language, next steps',
    doesNotOwn: 'Live clients, candidates, private template URLs',
    indexable: false,
    reuseOf: ['ops', 'ais'],
  },
  {
    id: 'hermes-guide',
    kind: 'founder-education',
    name: 'Hermes / agentic agency guide',
    url: 'https://www.frankx.ai/friends/ana/hermes-agent',
    audience: 'Ana as founder (non-technical)',
    owns: 'Ladder, tool seats, prompts, scale without overwhelm',
    doesNotOwn: 'Plugin install deep-dive, protocol specs',
    indexable: false,
    reuseOf: ['ops', 'human', 'live'],
  },
  {
    id: 'allies',
    kind: 'ops-deep-dive',
    name: 'Team workflow & Codex install',
    url: 'https://www.frankx.ai/allies/ana-cancino',
    audience: 'Ana + operating team',
    owns: 'Stage map, plugin install, practice path',
    doesNotOwn: 'Public marketing claims, live data',
    indexable: false,
    reuseOf: ['ops'],
  },
  {
    id: 'ais-page',
    kind: 'public-product',
    name: 'Ana Intelligence System',
    url: 'https://www.frankx.ai/ana-intelligence-system',
    audience: 'Curious public + Ana product narrative',
    owns: 'People / Event / IFS layer story; sister to SIS',
    doesNotOwn: 'Client delivery SOPs, partner private notes',
    indexable: true,
    reuseOf: ['ais', 'sis', 'sip'],
  },
  {
    id: 'sis-page',
    kind: 'public-product',
    name: 'Starlight Intelligence System',
    url: 'https://www.frankx.ai/starlight-intelligence-system',
    audience: 'Builders and ecosystem',
    owns: 'SIS product narrative on frankx.ai',
    doesNotOwn: 'Ana-specific HR delivery',
    indexable: true,
    reuseOf: ['sis', 'sip'],
  },
  {
    id: 'sip-site',
    kind: 'protocol-substrate',
    name: 'starlightintelligence.org',
    url: 'https://starlightintelligence.org',
    audience: 'Protocol adopters worldwide',
    owns: 'SIP, protocol, palace, downloadable starters',
    doesNotOwn: 'Ana HR agency ops, friend hubs, client education',
    indexable: true,
    reuseOf: ['sip'],
  },
  {
    id: 'kit',
    kind: 'ops-kit',
    name: 'Ana AI Business Kit',
    url: 'https://github.com/frankxai/ana-ai-business-kit',
    audience: 'Operators + technical installers',
    owns: 'Public-safe SOPs, plugin skills, validators, practice fixtures',
    doesNotOwn: 'Real clients, real templates, bank details',
    indexable: true,
    reuseOf: ['ops', 'human'],
  },
  {
    id: 'sis-repo',
    kind: 'protocol-substrate',
    name: 'Starlight-Intelligence-System repo',
    url: 'https://github.com/frankxai/Starlight-Intelligence-System',
    audience: 'Builders',
    owns: 'SIP + SIS reference implementation',
    doesNotOwn: 'Ana private Hub content',
    indexable: true,
    reuseOf: ['sis', 'sip'],
  },
  {
    id: 'ana-site',
    kind: 'brand-site',
    name: 'anaceciliacancino.com',
    url: 'https://www.anaceciliacancino.com/',
    audience: 'Ana’s market and clients',
    owns: 'Brand, offers, research presence Ana controls',
    doesNotOwn: 'Frank infrastructure, SIP docs, internal ops desks',
    indexable: true,
    reuseOf: ['human'],
  },
  {
    id: 'live',
    kind: 'live-systems',
    name: 'Drive · ATS · Finance · Canva',
    url: '(private company systems)',
    audience: 'Ana’s team only',
    owns: 'Live records and production documents',
    doesNotOwn: 'Public websites',
    indexable: false,
    reuseOf: ['live', 'human'],
  },
] as const

/** Recommended home for each content type — prevents domain sprawl. */
export const contentPlacement = [
  {
    content: 'How Ana should run the agency this week',
    place: 'frankx.ai/friends/ana/hermes-agent',
    why: 'Calm, unlisted, founder language, progressive ladder',
  },
  {
    content: 'SOP install, plugin, stage deep-dive',
    place: 'frankx.ai/allies/ana-cancino + GitHub kit',
    why: 'Operators need detail; kit is versioned method',
  },
  {
    content: 'People / Event / IFS intelligence narrative',
    place: 'frankx.ai/ana-intelligence-system',
    why: 'Public product story; composes with SIS',
  },
  {
    content: 'Memory protocol, vaults, open substrate',
    place: 'starlightintelligence.org (+ SIS repo)',
    why: 'Generic protocol must stay partner-clean',
  },
  {
    content: 'Live invoices, candidates, masters',
    place: 'Drive / ATS / finance only',
    why: 'Compliance and privacy; never public routes',
  },
  {
    content: 'Ana public brand & client acquisition',
    place: 'anaceciliacancino.com',
    why: 'Her market voice; link out to tools when ready',
  },
] as const

export const designResearchPrinciples = [
  {
    title: 'Compose, do not clone',
    detail:
      'AIS extends SIS layers; HR kit implements delivery. Do not copy the whole SIS product into Ana’s brand site.',
  },
  {
    title: 'One SSOT per concern',
    detail:
      'Method → kit. Daily coaching → Hermes skill. Public product story → frankx.ai routes. Protocol → starlightintelligence.org.',
  },
  {
    title: 'Visual education before configuration',
    detail:
      'Founders learn with ladders, maps, and one prompt—not 12 install screens on day one.',
  },
  {
    title: 'Privacy is architecture',
    detail:
      'Unlisted hubs are not passwords. Strip client identity. Public AIS/SIS pages stay generic method.',
  },
  {
    title: 'Evidence over inventing Ana’s voice',
    detail:
      'AIS page still has TBD extract slots—fill from Ana-approved material only, never invented biography.',
  },
  {
    title: 'Neuroscience boundary',
    detail:
      'Research and retreat design are voluntary and non-clinical. Never a selection or ranking signal.',
  },
] as const

export const reuseMatrix = [
  {
    from: 'SIP / SIS',
    into: 'AIS product page + future Ana memory (if she opts in)',
    note: 'Shared vault patterns optional; never force Ana data into public protocol demos.',
  },
  {
    from: 'ana-ai-business-kit',
    into: 'Codex plugin + Hermes skill + frankx allies deep-dive',
    note: 'One method, three desks (team install, chat partner, web explanation).',
  },
  {
    from: 'hr-agency-agentic-os skill',
    into: 'Hermes daily sessions + education prompts',
    note: 'Skill is operator brain; page is teaching surface.',
  },
  {
    from: 'Drive folder schema',
    into: 'Every engagement + invoice archive',
    note: 'Host can be Drive/SharePoint; schema is the product.',
  },
] as const

export const whatElseToConsider = [
  'Analytics only on pages she agrees to; no leaking hub paths into public SEO experiments.',
  'Bilingual EN/ES for founder pages; legal/tax remain counsel-gated.',
  'Preview deploys before production; draft PRs; no deploy races.',
  'Contract tests for hub links, noindex, and no partner leakage on generic blogs.',
  'Optional later: short module on her own site linking to frankx guide—after she approves.',
  'Optional later: AIS vertical on starlightintelligence.org/verticals only if content is fully generic—not partner-ops.',
  'Training assets: 1 diagram, 3 prompts, 1 practice case — not a course dump.',
  'Success metric for Ana: time-to-first clean board + one practice engagement, not tools installed.',
] as const

export const explainToAna = {
  headline: 'Three places, one calm story',
  paragraphs: [
    'Your company files stay in Google Drive, your candidate system, and finance—same as any serious agency.',
    'When you want help running the day, Hermes (and later the team Codex plugin) follow the same method without taking decisions from you.',
    'When you want to understand the bigger “intelligence” idea—people, events, self-energy—that story lives on frankx.ai as Ana Intelligence System, built as a sister to Starlight, not as a second filing cabinet.',
    'starlightintelligence.org is the open protocol layer for builders. You do not need it to run client work. It is the foundation underneath, not your homework.',
  ],
  metaphor:
    'Think kitchen (Drive), recipe book (kit + SOPs), sous-chef (Hermes/Codex), cookbook philosophy (AIS/SIS), and food-science standards (SIP). You remain the chef.',
} as const
