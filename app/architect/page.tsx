import { ArchitectDesk } from '@/components/architect/ArchitectDesk'
import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  title: 'Design your AI system with the AI Architect',
  description:
    'Describe one job you want done differently. The AI Architect asks up to three questions and writes a free one-page blueprint: who does what, what to build first, and what could go wrong.',
  path: '/architect',
  keywords: ['ai system design', 'ai blueprint', 'ai architect', 'agent design', 'ai workflow plan'],
})

// Printing keeps the sheet and drops the rest of the site, so no blank pages follow it.
const PRINT = `@media print {
  @page { margin: 12mm }
  body *:not(#blueprint, #blueprint *, :has(#blueprint)) { display: none !important }
  :has(#blueprint) { background: #fff !important; min-height: 0 !important; padding: 0 !important; margin: 0 !important; overflow: visible !important }
  #blueprint { background: #fff; zoom: 0.72; print-color-adjust: exact; -webkit-print-color-adjust: exact }
  #blueprint section, #blueprint li { break-inside: avoid }
}`

export default function ArchitectPage() {
  return (
    <div className="min-h-screen bg-void px-5 pb-24 pt-28 sm:px-8 sm:pt-32 lg:px-12 lg:pt-36">
      <style>{PRINT}</style>
      <ArchitectDesk />
      <p className="mx-auto mt-16 max-w-[1380px] text-sm leading-6 text-white/70 print:hidden">
        FrankX is an independent project and is not affiliated with, endorsed by or sponsored by Oracle.
      </p>
    </div>
  )
}
