import type { Metadata } from 'next'
import { HomeFounderDoor } from '@/components/studies/home/c/HomeFounderDoor'
import { studyRobots } from '@/components/studies/home/content'

export const metadata: Metadata = {
  title: "Homepage study C, the founder's door",
  description: 'Design study for the frankx.ai homepage. Not for indexing.',
  robots: studyRobots,
}

export default function HomeStudyCPage() {
  return <HomeFounderDoor />
}
