import type { Metadata } from 'next'
import CollaborationExperience from '@/components/partnerships/uva/CollaborationExperience'
import { agentContracts } from '@/content/partnerships/proposals/uva-rec-impact'
import { contractMarkdown } from '@/content/partnerships/proposals/uva-contract-snapshots'

const title = 'What will your university create next? | FrankX × Starlight Intelligence'
const description = 'Five signature experiences that put frontier AI in the hands of students, researchers and staff: a generative studio, a venture foundry, an intelligence lab and more. Explore, then bring one to your campus.'
const image = '/images/partnerships/universities/academia/02-university-of-tomorrow.webp'

export const metadata: Metadata = {
  title: { absolute: title }, description,
  alternates: { canonical: '/partnerships/universities' },
  openGraph: { title, description, url: '/partnerships/universities', images: [{ url: image, alt: 'A student looks up from an imagined university square under a vast orbit of glass' }] },
  twitter: { card: 'summary_large_image', title, description, images: [image] },
}

export default async function UniversityCollaborationPage({ searchParams }: { searchParams: Promise<{ programme?: string | string[]; via?: string | string[] }> }) {
  const { programme, via } = await searchParams
  const contracts = agentContracts.map((agent, index) => ({ ...agent, markdown: contractMarkdown[index] }))
  return <CollaborationExperience contracts={contracts} context="public" fromSourceCheck={via === 'source-check'} initialProgrammeId={typeof programme === 'string' ? programme : undefined} />
}
