import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  canonical: './',
  title: 'For Forward Deployed Engineers — Production Agent Systems | FrankX',
  description:
    'Field protocols, MCP security boundaries, eval harnesses, and isolated edge runtimes for forward deployed engineers shipping AI systems inside customer environments.',
  keywords: [
    'forward deployed engineer',
    'forward deployed ai engineering',
    'production ai agents',
    'mcp server security',
    'agent eval harness',
    'cloudflare workers agents',
    'multi-agent orchestration',
  ],
  path: '/for/forward-deployed-engineers',
})

export default function ForwardDeployedEngineersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
