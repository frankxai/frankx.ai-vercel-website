import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

export type AskMode = 'learn' | 'music' | 'build' | 'work'

export type AskCitation = {
  label: string
  href: string
  category: AskMode
}

type IndexEntry = {
  id: string
  mode: AskMode
  title: string
  summary: string
  keywords: readonly string[]
  citationLabel: string
  citationHref: string
}

const VALID_MODES: readonly AskMode[] = ['learn', 'music', 'build', 'work']
const MAX_BODY_BYTES = 4096
const MAX_QUERY_CHARS = 500
const WORKERS_AI_MODEL = '@cf/deepseek-ai/deepseek-v4.1-flash-1017'
const WORKERS_AI_TIMEOUT_MS = 6000

// Curated public-only index of approved FrankX routes. Private notes, personal
// finance, and family surfaces are intentionally excluded at the data layer.
const PUBLIC_INDEX: readonly IndexEntry[] = [
  {
    id: 'coe-stack',
    mode: 'build',
    title: 'Personal AI Center of Excellence',
    summary:
      'Organize your AI stack around Strategy, Governance, Talent, Technology, Data, and Ethics before adding another subscription. Four of the six pillars cost nothing, leaving budget for one primary reasoning model plus optional voice or research tools.',
    keywords: ['stack', 'coe', 'subscription', 'budget', 'organize', 'pillar', 'architecture', 'governance'],
    citationLabel: 'Personal AI CoE Guide',
    citationHref: '/blog/personal-ai-coe-under-100-2026',
  },
  {
    id: 'free-kits',
    mode: 'learn',
    title: 'Verified Free Kits and Starting Points',
    summary:
      'Vibe OS (/products/vibe-os, verified 95/100 delivery), Generative Creator OS (/products/generative-creator-os), and The Creator\'s Soulbook (/soulbook) are free to start. All paid Stripe and Polar SKUs currently remain pre-stage (not for sale) until delivery tests pass.',
    keywords: ['free', 'kit', 'kits', 'start', 'download', 'soulbook', 'price', 'buy', 'paid', 'checkout', 'product'],
    citationLabel: 'Vibe OS Free Guide',
    citationHref: '/products/vibe-os',
  },
  {
    id: 'books-shelf',
    mode: 'learn',
    title: 'Published Books and Study Guides',
    summary:
      'Frank Riemer has six books readable across /books, spanning The Golden Age of Creators, The Architect\'s Playbook, Personal AI Center of Excellence, Vibe OS, Love & Poetry, and Hoffnung / Hope.',
    keywords: ['book', 'books', 'read', 'chapter', 'chapters', 'golden', 'poetry', 'hoffnung', 'author', 'library'],
    citationLabel: 'Open Monograph Shelf',
    citationHref: '/books',
  },
  {
    id: 'music-lab',
    mode: 'music',
    title: '845-Track Music Practice and Vibe OS',
    summary:
      'Music sits alongside systems engineering at FrankX: an 845-track catalog shaped by classical violin training, Suno arrangements, interactive Music Lab tools (/music-lab), and Music School lessons (/music/learn).',
    keywords: ['music', 'suno', 'violin', 'piano', 'track', 'tracks', 'audio', 'song', 'vibe'],
    citationLabel: 'Open Music Catalog',
    citationHref: '/music',
  },
  {
    id: 'educators',
    mode: 'work',
    title: 'University Seminars and Educator Workshops',
    summary:
      'Modular university seminar agendas, facilitator notes, and free student study guides live at /workshops/for-educators, paired with open reading rooms in /library.',
    keywords: ['university', 'educator', 'student', 'workshop', 'workshops', 'teach', 'seminar', 'class', 'school'],
    citationLabel: 'Educator Workshops',
    citationHref: '/workshops/for-educators',
  },
  {
    id: 'affiliates',
    mode: 'build',
    title: 'Verified Tool Recommendations and Disclosures',
    summary:
      'Only explicitly verified programs appear on /affiliates: ElevenLabs (/go/elevenlabs, 22% Starter/Creator/Pro/Scale for 12 months via PartnerStack), Higgsfield (/go/higgsfield, FirstPromoter), and Wispr (/go/wispr). Tools without programs such as Anthropic, Google, and OpenAI are still recommended purely on merit.',
    keywords: ['elevenlabs', 'higgsfield', 'wispr', 'affiliate', 'tool', 'tools', 'voice', 'video', 'disclosure', 'recommend'],
    citationLabel: 'Tool Disclosures',
    citationHref: '/affiliates',
  },
  {
    id: 'hospitality-work',
    mode: 'work',
    title: 'Hospitality Systems, Speaking, and Collaborations',
    summary:
      'Selected work includes hospitality guest-briefing pilots (/hospitality-intelligence), AI architecture blueprints (/ai-architecture), and speaking profiles (/media-kit). Frank Riemer works independently; any former Oracle experience carries zero Oracle endorsement.',
    keywords: ['work', 'speaking', 'speaker', 'hospitality', 'hotel', 'jojo', 'collaborate', 'contact', 'about', 'oracle', 'founder'],
    citationLabel: 'Speaking & Media Kit',
    citationHref: '/media-kit',
  },
  {
    id: 'acos-research',
    mode: 'build',
    title: 'Agentic Creator OS and Research Observatory',
    summary:
      'ACOS (/acos) packages skills, workflows, and verification gates for coding agents, while /research and /research/model-arena track grounded engineering benchmarks.',
    keywords: ['acos', 'agent', 'agents', 'research', 'arena', 'benchmark', 'cloudflare', 'worker', 'claude', 'codex'],
    citationLabel: 'Open ACOS',
    citationHref: '/acos',
  },
]

function sanitizeQuery(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_QUERY_CHARS)
}

function rankPublicIndex(query: string, mode: AskMode): readonly IndexEntry[] {
  const lower = query.toLowerCase()
  const tokens = lower.split(/[^a-z0-9]+/).filter((t) => t.length >= 2)

  const scored = PUBLIC_INDEX.map((entry) => {
    let score = entry.mode === mode ? 2 : 0
    for (const token of tokens) {
      if (entry.keywords.some((kw) => kw === token || kw.includes(token) || token.includes(kw))) {
        score += 4
      }
      if (entry.title.toLowerCase().includes(token)) score += 3
      if (entry.summary.toLowerCase().includes(token)) score += 1
    }
    return { entry, score }
  }).sort((a, b) => b.score - a.score)

  const matched = scored.filter((item) => item.score > (item.entry.mode === mode ? 2 : 0)).slice(0, 3)
  if (matched.length > 0) return matched.map((item) => item.entry)
  return scored.slice(0, 3).map((item) => item.entry)
}

function resolveWorkersAiEndpoint(): { url: string; token: string } | null {
  if (process.env.FLAGSHIP_ASK_WORKERS_AI_ENABLED !== 'true') return null
  const token = process.env.CLOUDFLARE_API_TOKEN?.trim()
  if (!token) return null

  const customGateway = process.env.CLOUDFLARE_WORKERS_AI_GATEWAY_URL?.trim()
  if (customGateway) {
    try {
      const parsed = new URL(customGateway)
      if (parsed.protocol !== 'https:') return null
      const base = parsed.href.replace(/\/+$/, '')
      const url = base.endsWith(WORKERS_AI_MODEL)
        ? base
        : `${base}/workers-ai/${WORKERS_AI_MODEL}`
      return { url, token }
    } catch {
      return null
    }
  }

  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim()
  if (!accountId || !/^[a-f0-9]{16,64}$/i.test(accountId)) return null
  return {
    url: `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${WORKERS_AI_MODEL}`,
    token,
  }
}

function extractWorkersAiText(payload: unknown): string {
  if (!payload || typeof payload !== 'object') return ''
  const record = payload as Record<string, unknown>
  const result = (record.result && typeof record.result === 'object'
    ? record.result
    : record) as Record<string, unknown>
  if (typeof result.response === 'string') return result.response.trim()
  const choices = Array.isArray(result.choices) ? result.choices : []
  const first = choices[0] as Record<string, unknown> | undefined
  const message = first?.message as Record<string, unknown> | undefined
  if (typeof message?.content === 'string') return message.content.trim()
  return ''
}

function buildFallbackAnswer(query: string, entries: readonly IndexEntry[]): string {
  const lead = entries[0]
  const extras = entries
    .slice(1)
    .map((e) => `${e.title} (${e.citationHref})`)
    .join(' and ')
  if (!lead) {
    return 'Explore /books, /music, /ai-architecture, or /products/vibe-os for public FrankX guides and verified resources.'
  }
  const tail = extras ? ` Related public stops: ${extras}.` : ''
  if (/\b(family|private|net worth|salary|bank)\b/i.test(query)) {
    return `This public assistant only indexes approved public FrankX routes and excludes private or family material. Closest public reference: ${lead.summary}${tail}`
  }
  return `${lead.summary}${tail}`
}

export async function POST(request: NextRequest) {
  try {
    const rawText = await request.text()
    if (Buffer.byteLength(rawText, 'utf8') > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: 'Request payload exceeds 4 KB limit.' },
        { status: 413 }
      )
    }

    let parsed: Record<string, unknown>
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 })
    }

    const query = sanitizeQuery(parsed?.query)
    if (!query) {
      return NextResponse.json({ error: 'A non-empty query is required.' }, { status: 400 })
    }

    const rawMode = parsed?.mode
    let mode: AskMode = 'learn'
    if (rawMode !== undefined) {
      if (typeof rawMode !== 'string' || !VALID_MODES.includes(rawMode as AskMode)) {
        return NextResponse.json({ error: 'Mode must be one of learn, music, build, work.' }, { status: 400 })
      }
      mode = rawMode as AskMode
    }

    const matches = rankPublicIndex(query, mode)
    const citations: AskCitation[] = matches.map((entry) => ({
      label: entry.citationLabel,
      href: entry.citationHref,
      category: entry.mode,
    }))

    const workersConfig = resolveWorkersAiEndpoint()
    if (workersConfig) {
      const contextBlock = matches
        .map((m) => `- ${m.title} (${m.citationHref}): ${m.summary}`)
        .join('\n')

      const systemPrompt = [
        'You are Ask FrankX, a public AI guide for FrankX.ai (Frank Riemer: Founder, AI Architect, Musician in Amsterdam).',
        'Answer strictly from the supplied public context. Never invent prices, credentials, metrics, URLs, or private/family details.',
        'Keep tone warm, concise, plainspoken (max 90 words). Use zero em-dashes and avoid hype adjectives.',
        'Remember: all paid Stripe and Polar SKUs on FrankX.ai are currently pre-stage (not for sale); Vibe OS (/products/vibe-os) and Soulbook (/soulbook) are free.',
        'Public context:',
        contextBlock,
      ].join('\n')

      try {
        const res = await fetch(workersConfig.url, {
          method: 'POST',
          headers: {
            authorization: `Bearer ${workersConfig.token}`,
            'content-type': 'application/json',
          },
          body: JSON.stringify({
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: `Mode: ${mode}\nQuestion: ${query}` },
            ],
            max_tokens: 380,
          }),
          signal: AbortSignal.timeout(WORKERS_AI_TIMEOUT_MS),
        })

        if (res.ok) {
          const data = (await res.json()) as unknown
          const aiText = extractWorkersAiText(data)
          if (aiText) {
            return NextResponse.json({
              answer: aiText,
              citations,
              mode: 'workers-ai' as const,
              model: WORKERS_AI_MODEL,
              aiGenerated: true,
              grounded: true,
              focus: mode,
            })
          }
        }
      } catch {
        // Fail closed to deterministic public-index response without leaking gateway errors.
      }
    }

    return NextResponse.json({
      answer: buildFallbackAnswer(query, matches),
      citations,
      mode: 'indexed-public-fallback' as const,
      model: 'public-index-v1',
      aiGenerated: true,
      grounded: true,
      focus: mode,
    })
  } catch {
    return NextResponse.json({ error: 'Unable to process Ask FrankX request.' }, { status: 400 })
  }
}
