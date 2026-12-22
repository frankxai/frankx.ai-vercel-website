const SITE = 'https://www.frankx.ai'

const products = [
  {
    title: 'AI Architect',
    description:
      'Describe one job. It asks a few questions and writes a free one-page plan: who does what, what to build first and what could go wrong. No email needed.',
    href: '/architect',
  },
  {
    title: 'Agentic Creator OS',
    description:
      'The system Frank builds with, open source. Skills and commands for Claude Code.',
    href: '/acos',
  },
  {
    title: 'AI architecture hub',
    description:
      'Open a working system, see what every part does, and start from its code.',
    href: '/ai-architecture',
  },
  {
    title: 'Everything you can take home',
    description:
      'Code, a workbook, guides and books, all free to open today.',
    href: '/products',
  },
  {
    title: 'Music Lab',
    description:
      'Instruments to play in the browser, with guided notes and tabs.',
    href: '/music-lab',
  },
  {
    title: 'Founder Stack Map',
    description:
      'Ten private questions that show where a company is stuck. About four minutes, no account.',
    href: '/founder-stack',
  },
]

const faqs = [
  {
    question: 'What is FrankX?',
    answer:
      'FrankX is Frank Riemer\'s independent studio in Amsterdam. He builds AI systems, makes music and writes books here, and shares much of it for free. It is a personal project and is not affiliated with, endorsed by, or sponsored by Oracle.',
  },
  {
    question: 'Where should I begin?',
    answer:
      'Bring one job to the AI Architect and keep the plan it writes. If you would rather look around first, play Star Show Us or open a book.',
  },
  {
    question: 'What do I get from the AI Architect?',
    answer:
      'A one-page plan for the job you describe: who does what, what to build first and what could go wrong. You can copy, download or print it. It is free and does not ask for your email.',
  },
  {
    question: 'What can I use for free?',
    answer:
      'The Agentic Creator OS is open source. The published book chapters, the guides and the instruments in the Music Lab open in your browser without an account.',
  },
  {
    question: 'How does music fit into FrankX?',
    answer:
      'Frank writes songs and makes records with friends. The music catalog is open to listeners. The production guides are for anyone who wants to try making a track of their own.',
  },
  {
    question: 'Can I work with Frank directly?',
    answer:
      'Yes, on a small number of projects: a review of your AI plans, the design of one system, or ongoing advice. The Founder Stack Map is a private first step that takes about four minutes and needs no account.',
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
  const productBlocks = products
    .map((product) => `### ${product.title}\n\n${product.description}\n\n${link(product.title, product.href)}`)
    .join('\n\n')
  const faqBlocks = faqs.map((faq) => `### ${faq.question}\n\n${faq.answer}`).join('\n\n')
  const pages = [
    link('Music', '/music'),
    link('Guides', '/guides'),
    link('Developers', '/developers'),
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
    link("Today's quote", '/api/quote/today'),
  ].join('\n')

  return `# FrankX

Get extraordinary with AI

Build your AI OS

Tell Frank Riemer's AI Architect about one job and keep the one-page plan it writes. Plus open-source AI systems, music and books from Amsterdam.

Frank Riemer is an AI Architect and musician in Amsterdam. He previously worked at Oracle. FrankX is a personal project and is not affiliated with Oracle.

## Start here

${productBlocks}

## Questions

${faqBlocks}

## Find a page

${pages}
`
}
