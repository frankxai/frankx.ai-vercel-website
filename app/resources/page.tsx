import '@/components/resource-studio/studio.css'

import { FrankxStudio } from '@/components/resource-studio/FrankxStudio'
import { ResourcesDirectory } from '@/components/resource-studio/ResourcesDirectory'
import { ResourcesHub } from '@/components/resources/ResourcesHub'
import { studioOpen } from '@/lib/resource-studio/release'
import { sessionOffersOpen } from '@/lib/sessions/offers'

export default function ResourcesPage() {
  if (!studioOpen()) return <ResourcesHub />
  return <FrankxStudio page="home" studioOpen offersOpen={sessionOffersOpen()} after={<ResourcesDirectory />} />
}
