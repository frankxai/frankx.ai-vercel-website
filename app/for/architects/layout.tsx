import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  canonical: './',
  title: 'For AI Architects — Multi-Agent Production Systems | FrankX',
  description:
    'Production AI architecture patterns for multi-agent orchestration, MCP security boundaries, progressive disclosure memory, and spend-capped edge runtimes.',
  keywords: [
    'ai architect',
    'multi-agent systems',
    'mcp architecture',
    'production ai systems',
    'agentic workflows',
    'cloudflare workers agents',
    'ai systems architecture',
  ],
  path: '/for/architects',
})

export default function ArchitectsLayout({ children }: { children: React.ReactNode }) {
  return children
}
