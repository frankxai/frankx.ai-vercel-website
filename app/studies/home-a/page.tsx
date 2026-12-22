import type { Metadata } from 'next'
import { HomeLateStudio } from '@/components/studies/home/a/HomeLateStudio'
import { studyRobots } from '@/components/studies/home/content'

export const metadata: Metadata = {
  title: 'Homepage study A, the late studio',
  description: 'Design study for the frankx.ai homepage. Not for indexing.',
  robots: studyRobots,
}

export default function HomeStudyAPage() {
  return <HomeLateStudio />
}
