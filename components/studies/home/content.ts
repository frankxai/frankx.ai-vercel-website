import type { Metadata } from 'next'
import { homepageFeaturedRelease } from '@/data/homepage-featured-release'

export const studyRobots: Metadata['robots'] = {
  index: false,
  follow: false,
  nocache: true,
  googleBot: { index: false, follow: false },
}

export const release = homepageFeaturedRelease

export const routes = {
  start: '/start',
  founderStack: '/founder-stack',
  foundersCircle: '/founders-circle',
  music: '/music',
  musicLab: '/music-lab',
  books: '/books',
  blog: '/blog',
  acos: '/acos',
  architecture: '/ai-architecture',
  characters: '/frankx',
  about: '/about',
} as const

export const circlePrice = '€2,997 per quarter'

export const oracleDisclaimer =
  'Independent project by former Oracle AI architect Frank Riemer. Not affiliated with, endorsed by, or sponsored by Oracle.'

export const books = [
  {
    title: 'Love & Poetry',
    year: '2026',
    line: 'Rumi, Rilke, Goethe and Gibran in conversation with original verse.',
    href: '/books/love-and-poetry',
    cover: '/images/books/love-and-poetry-cover.png',
    alt: 'Cover of Love & Poetry by Frank, a rose gold quill over a dark field of petals',
  },
  {
    title: 'The Wordless Laws: In Practice',
    year: '2026',
    line: 'Self-talk, mental rehearsal, gratitude and persistence, written to be practised.',
    href: '/books/the-wordless-laws-book-two',
    cover: '/images/books/wordless-practice-nilo-brio-v1.webp',
    alt: 'Cover of The Wordless Laws: In Practice, two small robots building a model at a lamp-lit desk',
  },
  {
    title: 'Hoffnung',
    year: '2026',
    line: 'Gedichte, Briefe und Texte über Abschied, Wandel und Nähe.',
    href: '/books/hoffnung',
    cover: '/images/books/hoffnung-cover.png',
    alt: 'Cover of Hoffnung, a painted sky of violet clouds over a golden horizon',
  },
] as const

export const systems = [
  {
    title: 'Agentic Creator OS',
    year: '2026',
    line: 'An open creator operating system for agent skills, commands and repeatable workflows on your own keys.',
    href: '/acos',
  },
  {
    title: 'AI Architecture Hub',
    year: '2026',
    line: 'Patterns for agent workflows, orchestration, governance and production-minded system design.',
    href: '/ai-architecture',
  },
  {
    title: 'Music Lab',
    year: '2026',
    line: 'Playable browser instruments for violin, piano, drums and pads, with guided notes and tabs.',
    href: '/music-lab',
  },
] as const

export const articles = [
  { title: 'Agentic architecture decision framework', href: '/blog/production-agentic-ai-systems' },
  { title: 'Build your first MCP server', href: '/blog/mcp-server-architecture-workshop' },
  { title: 'Seven pillars of production agents', href: '/blog/production-agent-patterns-7-pillars' },
  { title: 'Suno prompt engineering guide', href: '/blog/suno-prompt-engineering-complete-guide' },
] as const

export const founderLayers = [
  {
    name: 'State',
    line: 'How you are running. Energy, focus and the hours you actually have.',
  },
  {
    name: 'Signal',
    line: 'Your voice, judgment and earned beliefs, the part AI should amplify rather than average away.',
  },
  {
    name: 'Systems',
    line: 'The site, agent harness, business memory and quality controls that carry real work.',
  },
  {
    name: 'Scale',
    line: 'What happens when the same work has to reach more people without more of you.',
  },
  {
    name: 'Stewardship',
    line: 'Who owns the knowledge, the creative work and the keys when a tool changes.',
  },
] as const

export const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4'
