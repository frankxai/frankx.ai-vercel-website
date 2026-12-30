import '@/components/resource-studio/studio.css'

import { ArchitectureReview } from '@/components/resource-studio/ArchitectureReview'
import { FrankxStudio } from '@/components/resource-studio/FrankxStudio'
import { studioOpen } from '@/lib/resource-studio/release'
import { createMetadata } from '@/lib/seo'
import { sessionOffersOpen } from '@/lib/sessions/offers'

export const metadata = createMetadata({
  title: 'Agentic architecture review kit',
  description:
    'A free review for AI agent designs. Check nine areas, from permissions to cost, and get the gaps in the order to close them, with a template and an example.',
  path: '/resources/architecture-review',
  image: '/images/resources/architecture-review-social.png',
  keywords: ['ai agent architecture review', 'agent security checklist', 'llm evaluation checklist', 'agentic architecture'],
})

// Printing keeps the sheet and drops the rest of the site.
const PRINT = `@media print {
  @page { margin: 12mm }
  body *:not(#report, #report *, :has(#report)) { display: none !important }
  :has(#report) { background: #fff !important; min-height: 0 !important; padding: 0 !important; margin: 0 !important; overflow: visible !important }
  #report { background: #fff; zoom: 0.72; print-color-adjust: exact; -webkit-print-color-adjust: exact }
  #report li { break-inside: avoid }
}`

export default function ArchitectureReviewPage() {
  const open = sessionOffersOpen()
  return (
    <FrankxStudio page={{ href: '/resources/architecture-review' }} studioOpen={studioOpen()} offersOpen={open}>
      <style>{PRINT}</style>
      <ArchitectureReview sessionsOpen={open} />
    </FrankxStudio>
  )
}
