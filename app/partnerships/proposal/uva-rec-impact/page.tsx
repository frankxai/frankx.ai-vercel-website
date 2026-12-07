import type { Metadata } from 'next'
import { contractMarkdown } from '@/content/partnerships/proposals/uva-contract-snapshots'
import CollaborationExperience from '@/components/partnerships/uva/CollaborationExperience'
import { amsterdam } from '@/content/partnerships/proposals/uva-rec-impact-salon'
import { agentContracts } from '@/content/partnerships/proposals/uva-rec-impact'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: { absolute: 'Frank Riemer, Impact Fellow at REC Impact | University of Amsterdam' },
  description: amsterdam.copy,
  robots: {
    index: false, follow: false, noarchive: true, nosnippet: true,
    googleBot: { index: false, follow: false, noarchive: true, nosnippet: true },
  },
  openGraph: {
    title: 'A fellowship working page by Frank Riemer',
    description: 'A personal page by Frank Riemer, Impact Fellow at REC Impact. Not an official UvA publication.',
    images: [],
  },
  twitter: {
    card: 'summary',
    title: 'A fellowship working page by Frank Riemer',
    description: 'A personal page by Frank Riemer, Impact Fellow at REC Impact. Not an official UvA publication.',
    images: [],
  },
}

export default function UvaCollaborationPage() {
  // Reviewed, immutable public snapshots; no request-dependent file access.
  const contracts = agentContracts.map((agent, index) => ({
    ...agent,
    markdown: contractMarkdown[index],
  }))
  return <CollaborationExperience contracts={contracts} amsterdam={amsterdam} />
}
