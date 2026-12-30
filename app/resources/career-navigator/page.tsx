import '@/components/resource-studio/studio.css'

import { CareerNavigator } from '@/components/resource-studio/CareerNavigator'
import { FrankxStudio } from '@/components/resource-studio/FrankxStudio'
import { studioOpen } from '@/lib/resource-studio/release'
import { createMetadata } from '@/lib/seo'
import { sessionOffersOpen } from '@/lib/sessions/offers'

export const metadata = createMetadata({
  title: 'Applied AI career navigator 2027',
  description:
    'Answer seven questions and get a free 30-day plan for moving into applied AI: three priorities, a portfolio project and checked resources.',
  path: '/resources/career-navigator',
  image: '/images/resources/career-navigator-social.png',
  keywords: ['applied ai career', 'forward deployed engineer', 'ai architect career', 'applied ai portfolio'],
})

// Printing keeps the sheet and drops the rest of the site.
const PRINT = `@media print {
  @page { margin: 12mm }
  body *:not(#plan, #plan *, :has(#plan)) { display: none !important }
  :has(#plan) { background: #fff !important; min-height: 0 !important; padding: 0 !important; margin: 0 !important; overflow: visible !important }
  #plan { background: #fff; zoom: 0.72; print-color-adjust: exact; -webkit-print-color-adjust: exact }
  #plan li { break-inside: avoid }
}`

export default function CareerNavigatorPage() {
  const open = sessionOffersOpen()
  return (
    <FrankxStudio page={{ href: '/resources/career-navigator' }} studioOpen={studioOpen()} offersOpen={open}>
      <style>{PRINT}</style>
      <CareerNavigator sessionsOpen={open} />
    </FrankxStudio>
  )
}
