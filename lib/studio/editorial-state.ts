import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'

export interface EditorialIssueRecord {
  issue: number
  slug: string
  subject: string
  preview: string
  date: string
  sendAt: string
  theme: string
  status: string
  gateStatus: string
  excerpt: string
  body: string
}

export interface FrontierBlueprintRecord {
  id: string
  name: string
  file: string
  trigger: string
  authMode: string
  deliveryMode: 'draft-only' | 'read-only' | 'gate-only'
  active: false
  humanGate: string
}

export interface FrontierSpokeRecord {
  brand: string
  publication: string
  route: string
  cadence: string
  role: string
}

export function getEditorialIssues(): EditorialIssueRecord[] {
  const issuesDir = path.join(process.cwd(), 'content/newsletters/issues')
  if (!fs.existsSync(issuesDir)) return []

  const files = fs
    .readdirSync(issuesDir)
    .filter((f) => f.endsWith('.mdx') || f.endsWith('.md'))

  const items: EditorialIssueRecord[] = []
  for (const file of files) {
    const raw = fs.readFileSync(path.join(issuesDir, file), 'utf8')
    const { data, content } = matter(raw)
    const issueNum = Number(data.issue) || 0
    const cleanBody = content.trim()
    const firstPara =
      cleanBody
        .split(/\r?\n\r?\n/)
        .find((p) => p.trim() && !p.trim().startsWith('#')) ?? ''

    items.push({
      issue: issueNum,
      slug: String(data.slug ?? file.replace(/\.mdx?$/, '')),
      subject: String(data.subject ?? 'Untitled issue'),
      preview: String(data.preview ?? ''),
      date: data.date
        ? data.date instanceof Date
          ? data.date.toISOString().slice(0, 10)
          : String(data.date).slice(0, 10)
        : '',
      sendAt: data.sendAt ? String(data.sendAt) : '',
      theme: String(data.theme ?? ''),
      status: String(data.status ?? 'draft'),
      gateStatus: String(data.gateStatus ?? 'pending'),
      excerpt: firstPara.slice(0, 180),
      body: cleanBody,
    })
  }

  return items.sort((a, b) => b.issue - a.issue)
}

export function getFrontierAutomationCatalog(): {
  blueprints: FrontierBlueprintRecord[]
  lockedWebhooksCount: number
  spokes: FrontierSpokeRecord[]
} {
  return {
    blueprints: [
      {
        id: 'frontier-01-signal-harvester',
        name: 'Frontier 01 — Weekly Signal Harvester',
        file: 'workflows/n8n/01-frontier-signal-harvester.json',
        trigger: 'Manual + Monday 08:30 schedule',
        authMode: 'VERCEL_AI_GATEWAY_KEY (env headerAuth)',
        deliveryMode: 'draft-only',
        active: false,
        humanGate: 'Stages Weekly Signal Brief draft only; requires Frank review',
      },
      {
        id: 'frontier-02-friday-composer',
        name: 'Frontier 02 — Friday Edition Composer',
        file: 'workflows/n8n/02-frontier-friday-edition-composer.json',
        trigger: 'Manual brief input',
        authMode: 'Deterministic 4-Gate Code + Draft PR',
        deliveryMode: 'draft-only',
        active: false,
        humanGate: 'Opens draft PR only; no autonomous merge or Resend send',
      },
      {
        id: 'frontier-03-editorial-gate',
        name: 'Frontier 03 — Authenticated Editorial Anti-Slop Gate',
        file: 'workflows/n8n/03-editorial-anti-slop-gate.json',
        trigger: 'POST webhook (starlight-editorial-craft-gate)',
        authMode: 'STARLIGHT_EDITORIAL_GATE_AUTH (headerAuth required)',
        deliveryMode: 'gate-only',
        active: false,
        humanGate: 'Read/eval gate returning structured JSON findings only',
      },
      {
        id: 'frontier-04-spoke-distributor',
        name: 'Frontier 04 — Human-Gated Cross-Brand Spoke Distributor',
        file: 'workflows/n8n/04-cross-brand-spoke-distributor.json',
        trigger: 'Manual approved-edition handoff',
        authMode: 'Fail-closed IF gateStatus=pass & humanApproved=true',
        deliveryMode: 'draft-only',
        active: false,
        humanGate: 'Compiles 6-spoke & social drafts; zero auto-publish/auto-send',
      },
    ],
    lockedWebhooksCount: 3,
    spokes: [
      {
        brand: 'frankx.ai',
        publication: 'Frontier Intelligence',
        route: '/newsletter',
        cadence: 'Friday 11:00 CET (Free)',
        role: 'Flagship horizon shifts, system teardown, runnable artifact',
      },
      {
        brand: 'frankx.ai',
        publication: 'Frontier Lab',
        route: '/inner-circle',
        cadence: 'Weekly (Pre-launch Interest List)',
        role: 'Private operating room, agent skills, benchmarks, vault',
      },
      {
        brand: 'starlightintelligence.ai',
        publication: 'Starlight Horizon',
        route: '/research',
        cadence: 'Biweekly',
        role: 'Multi-agent substrate architecture and memory systems',
      },
      {
        brand: 'gencreator.ai',
        publication: 'Body of Work',
        route: '/waitlist',
        cadence: 'Launch updates',
        role: 'Source-grounded creative workflows and workspace updates',
      },
      {
        brand: 'arcanea.ai',
        publication: 'The Living Atlas',
        route: '/',
        cadence: 'Monthly',
        role: 'Worldbuilding craft, locked lore, creative production notes',
      },
      {
        brand: 'agenticincome.ai',
        publication: 'Freedom Engine',
        route: '/start',
        cadence: 'Biweekly',
        role: 'AI tool margins and inspectable solo-operator systems',
      },
    ],
  }
}
