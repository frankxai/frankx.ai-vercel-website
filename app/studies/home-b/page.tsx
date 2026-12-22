import type { Metadata } from 'next'
import { HomeCatalogue } from '@/components/studies/home/b/HomeCatalogue'
import { studyRobots } from '@/components/studies/home/content'

export const metadata: Metadata = {
  title: 'Homepage study B, the catalogue',
  description: 'Design study for the frankx.ai homepage. Not for indexing.',
  robots: studyRobots,
}

export default function HomeStudyBPage() {
  return <HomeCatalogue />
}
