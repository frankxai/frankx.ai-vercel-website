const SITE = 'https://www.frankx.ai'

const products = [
  {
    title: 'AI Architect',
    description:
      'Describe one job. It asks up to three questions and writes a free one-page system blueprint: who does each step, what to build first and how to test it. No email needed.',
    href: '/architect',
  },
  {
    title: 'Agentic Creator OS',
    description:
      'The Claude Code setup Frank builds with: skills and commands, open source under Apache 2.0.',
    href: '/acos',
  },
  {
    title: 'AI architecture hub',
    description:
      'Starter code for a retrieval app and an agent team, with a diagram of what each component does.',
    href: '/ai-architecture',
  },
  {
    title: 'Free code, guides and books',
    description:
      'What you can use today, with the kits still in development listed separately.',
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
      'Ten private questions across five areas that show what holds a company back. About four minutes, no account.',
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
      'Describe one job to the AI Architect and keep the blueprint it writes. If you want code, start with the Agentic Creator OS or the AI architecture hub.',
  },
  {
    question: 'What do I get from the AI Architect?',
    answer:
      'A one-page blueprint. It assigns each step to a person, software or an AI agent, defines the first version and the test it has to pass, and names the likeliest failure with a guard against it. You can copy, download or print it. It is free and does not ask for your email.',
  },
  {
    question: 'What happens to what I type into the AI Architect?',
    answer:
      'Your words go to an AI model that writes the answer, and this site does not save them. Leave out passwords and client names. An AI writes the blueprint, so check it before you build on it.',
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

Describe one job and get a one-page system blueprint from Frank Riemer's AI Architect. Plus open-source skills for Claude Code, architecture starters, books and music.

Frank Riemer is an AI Architect and musician in Amsterdam. He previously worked at Oracle. FrankX is a personal project and is not affiliated with Oracle.

## Start here

${productBlocks}

## Questions

${faqBlocks}

## Find a page

${pages}
`
}
