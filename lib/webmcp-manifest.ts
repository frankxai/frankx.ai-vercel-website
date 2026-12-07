import productsCatalog from '../data/products.json' with { type: 'json' }

export type WebMcpToolDescriptor = {
  name: string
  description: string
  inputSchema: Record<string, unknown>
  annotations?: {
    readOnlyHint: boolean
    destructiveHint: boolean
    idempotentHint: boolean
  }
}

export type FrankxGoalRoute = {
  goal: 'skills' | 'architecture' | 'music' | 'products' | 'community' | 'blueprint'
  destination: string
  installCommand?: string
  summary: string
}

const GOAL_ROUTES: Record<FrankxGoalRoute['goal'], FrankxGoalRoute> = {
  skills: {
    goal: 'skills',
    destination: 'https://www.frankx.ai/skills',
    installCommand: 'npx skills add frankxai/claude-skills-library',
    summary: 'Open-source MIT agent skills library, SKILL.md anatomy, and Starlight Playbooks.',
  },
  architecture: {
    goal: 'architecture',
    destination: 'https://www.frankx.ai/ai-architecture',
    summary: 'Production AI architecture blueprints, MCP patterns, and multi-agent system guides.',
  },
  music: {
    goal: 'music',
    destination: 'https://www.frankx.ai/music-lab',
    summary: 'Suno AI music workflows, state-change prompt systems, and Vibe OS toolkits.',
  },
  products: {
    goal: 'products',
    destination: 'https://www.frankx.ai/products',
    summary: 'Digital products, Soulbook obsidian vault, and waitlist-gated creator toolkits.',
  },
  community: {
    goal: 'community',
    destination: 'https://www.frankx.ai/community#operator-lab',
    summary: 'Operator Lab waitlist and builder community.',
  },
  blueprint: {
    goal: 'blueprint',
    destination: 'https://www.agenticincome.ai/offers/blueprint',
    summary: '7-file Agentic Income Operating Desk Blueprint ($67) with SHA-256 manifest.',
  },
}

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
} as const

export const FRANKX_WEBMCP_TOOLS: readonly WebMcpToolDescriptor[] = [
  {
    name: 'frankx_route_goal',
    description:
      'Route a builder or creator goal (skills, architecture, music, products, community, blueprint) to the verified canonical FrankX or ecosystem URL and CLI command.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['goal'],
      properties: {
        goal: {
          type: 'string',
          enum: ['skills', 'architecture', 'music', 'products', 'community', 'blueprint'],
        },
      },
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'frankx_list_products',
    description:
      'List FrankX products and free vaults from data/products.json with category, display price, and canonical route. Read-only; never starts checkout.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        category: { type: 'string' },
      },
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'frankx_get_discovery_surface',
    description:
      'Return machine-readable discovery endpoints on frankx.ai (llms.txt, llms-full.txt, agents.md, agent.json).',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {},
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
]

export function executeFrankxWebMcpTool(
  name: string,
  rawArgs: Record<string, unknown> = {},
): { ok: true; data: unknown } | { ok: false; error: string } {
  if (name === 'frankx_route_goal') {
    const goal = typeof rawArgs.goal === 'string' ? rawArgs.goal.trim().toLowerCase() : ''
    if (!Object.prototype.hasOwnProperty.call(GOAL_ROUTES, goal)) {
      return {
        ok: false,
        error: `Unknown goal "${goal}". Valid goals: ${Object.keys(GOAL_ROUTES).join(', ')}.`,
      }
    }
    return { ok: true, data: GOAL_ROUTES[goal as FrankxGoalRoute['goal']] }
  }

  if (name === 'frankx_list_products') {
    const category =
      typeof rawArgs.category === 'string' ? rawArgs.category.trim().toLowerCase() : ''
    const items = (productsCatalog as Array<{
      id: string
      slug: string
      name: string
      category?: string
      badge?: string
      offer?: { primaryPriceDisplay?: string; ctaPrimaryHref?: string }
    }>)
      .filter((p) => !category || (p.category ?? '').toLowerCase().includes(category))
      .map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        category: p.category ?? null,
        badge: p.badge ?? null,
        priceDisplay: p.offer?.primaryPriceDisplay ?? null,
        href: p.offer?.ctaPrimaryHref ?? `/products/${p.slug}`,
      }))
    return { ok: true, data: { count: items.length, products: items } }
  }

  if (name === 'frankx_get_discovery_surface') {
    return {
      ok: true,
      data: {
        schema: 'agent.discovery.v1',
        llmsTxt: 'https://www.frankx.ai/llms.txt',
        llmsFullTxt: 'https://www.frankx.ai/llms-full.txt',
        agentsMd: 'https://www.frankx.ai/agents.md',
        agentJson: 'https://www.frankx.ai/.well-known/agent.json',
      },
    }
  }

  return { ok: false, error: `Unknown tool: ${name}` }
}
