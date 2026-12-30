import { createMetadata } from '@/lib/seo'
import { ACOS_SURFACE } from '@/lib/acos/public-surface'

export const metadata = createMetadata({
  canonical: './',
  title: 'Agentic Creator OS (ACOS): open-source skills and agents for Claude Code',
  description: `Open-source skills, agents and commands for Claude Code: ${ACOS_SURFACE.skills} skills and ${ACOS_SURFACE.commands} commands. Free to clone under ${ACOS_SURFACE.license}.`,
  path: '/acos',
  keywords: [
    'agentic creator os',
    'claude code operating system',
    'ai agent skills',
    'claude code skills',
    'mcp server management',
    'ai creator tools',
    'open source ai agents',
  ],
})

export default function ACOSLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
