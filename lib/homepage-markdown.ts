const SITE = 'https://www.frankx.ai'

const ecosystem = [
  {
    title: 'AI Architecture',
    description: 'Reference designs, MCP control planes and starter repos for production agents.',
    href: '/ai-architecture',
  },
  {
    title: 'Agentic Creator OS',
    description: 'Portable Claude Code skills, commands and repeatable studio workflows.',
    href: '/acos',
  },
  {
    title: 'Library',
    description: 'Curated book reviews, primary passages and linked mental models.',
    href: '/library',
  },
  {
    title: 'Arcanea',
    description: 'Original storyworld, creative education and interactive worldbuilding.',
    url: 'https://www.arcanea.ai',
  },
  {
    title: 'Vibe OS',
    description: 'Creative production practice pairing songs, prompts and releases.',
    href: '/products/vibe-os',
  },
  {
    title: 'Music Lab',
    description: 'Original tracks and playable piano, violin, drums and pads in your browser.',
    href: '/music',
  },
  {
    title: 'Starlight Intelligence',
    description: 'Cross-vendor verification, memory routing and intelligence infrastructure.',
    url: 'https://starlightintelligence.org',
  },
  {
    title: 'GenCreator',
    description: 'Turns one source idea into reviewed campaign, article and video drafts.',
    url: 'https://gencreator.ai',
  },
  {
    title: 'Agentic Income',
    description: 'Packaged workflow blueprints and starter kits for independent founders.',
    url: 'https://www.agenticincome.ai',
  },
]

const faqs = [
  {
    question: 'What is FrankX?',
    answer:
      "FrankX is Frank Riemer's independent Amsterdam studio for AI architecture, connected systems, books, imagined worlds and original music. It is a personal project and is not affiliated with, endorsed by, or sponsored by Oracle.",
  },
  {
    question: 'Where should I begin?',
    answer:
      'Describe one job to the AI Architect for a free one-page blueprint, explore the nine connected sites in the Ecosystem Atlas, or play Star Show Us to hear the studio music.',
  },
  {
    question: 'How does music fit into FrankX?',
    answer:
      'Frank writes songs and makes records with friends. The music catalog is open to listeners, and the Music Lab offers playable browser instruments alongside production guides.',
  },
  {
    question: 'Can I use the systems and tools?',
    answer:
      'Yes. FrankX includes public guides and open systems you can inspect first, plus paid kits and guided paths such as Build Your AI Team for founders who want a supported rollout. Each offer states its scope on its own page.',
  },
  {
    question: 'Is FrankX an agency or coaching business?',
    answer:
      'FrankX is a founder studio rather than a conventional client agency. Bounded architecture engagements, workshops and private advisory open when the fit is mutual, while the public work stays accessible first.',
  },
  {
    question: 'How are new music and studio updates chosen?',
    answer:
      'A weekly process can prepare candidates, but nothing is featured automatically from a catalog or social feed. Music, copy, links and rights state are reviewed before a homepage update or public send.',
  },
]

function link(label: string, href: string): string {
  return `- [${label}](${SITE}${href})`
}

const markdownHeaders = {
  'Content-Type': 'text/markdown; charset=utf-8',
  Vary: 'Accept',
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
}

export function homepageMarkdownResponse(method: string): Response {
  return new Response(method === 'HEAD' ? null : homepageMarkdown(), {
    status: 200,
    headers: markdownHeaders,
  })
}

export function homepageMarkdown(): string {
  const atlasBlocks = ecosystem
    .map((site) => {
      const target = 'href' in site && site.href ? link(site.title, site.href) : `- [${site.title}](${site.url})`
      return `### ${site.title}\n\n${site.description}\n\n${target}`
    })
    .join('\n\n')
  const faqBlocks = faqs.map((faq) => `### ${faq.question}\n\n${faq.answer}`).join('\n\n')
  const pages = [
    link('AI Architect', '/architect'),
    link('Work with Frank', '/work-with-me'),
    link('Founder Stack Map', '/founder-stack'),
    link('Ecosystem', '/ecosystem'),
    link('Music', '/music'),
    link('Music Lab', '/music-lab'),
    link('Guides', '/guides'),
    link('Books', '/books'),
    link('Library', '/library'),
    link('Blog', '/blog'),
    link('Agent index', '/llms.txt'),
    link('Sitemap', '/sitemap.xml'),
    link('Public API catalog', '/api/v1'),
    link('OpenAPI', '/openapi.json'),
    link('API catalog (RFC 9727)', '/.well-known/api-catalog'),
    link('AI catalog (SEP-2127)', '/.well-known/ai-catalog.json'),
    link('MCP endpoint', '/api/mcp'),
    link('MCP server card', '/api/mcp/server-card'),
  ].join('\n')

  return `# Get extraordinary with AI

Frank Riemer, AI Architect and musician in Amsterdam.

Describe one job to the AI Architect. It asks up to three questions and writes a one-page blueprint: who owns each step, what to build first and how to test it. Free, with no email needed.

Independent project by former Oracle AI Architect Frank Riemer. Not affiliated with, endorsed by, or sponsored by Oracle.

## Signature advisory

Build Your AI Team works alongside Anthropic, OpenAI, Google, xAI, Cloudflare, Vercel, Linear, T3 Code and Cursor.

## Nine connected sites and systems

${atlasBlocks}

## Questions about FrankX

${faqBlocks}

## Find a page

${pages}
`
}
