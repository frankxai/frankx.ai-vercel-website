import { ArchitectDesk } from '@/components/architect/ArchitectDesk'
import { printOnly } from '@/components/architect/printOnly'
import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  title: 'Design your AI system with the AI Architect',
  description:
    'Choose a goal and describe your work. The AI Architect asks a few questions and writes a free one-page blueprint: who does what, what to build first, and what could go wrong.',
  path: '/architect',
  keywords: ['ai system design', 'ai blueprint', 'ai architect', 'agent design', 'ai workflow plan'],
})

export default function ArchitectPage() {
  return (
    <div className="min-h-screen bg-void px-5 pb-24 pt-28 sm:px-8 sm:pt-32 lg:px-12 lg:pt-36">
      <style>{printOnly('blueprint')}</style>
      <ArchitectDesk />
      <p className="mx-auto mt-16 max-w-[1380px] text-sm leading-6 text-white/70 print:hidden">
        FrankX is an independent project and is not affiliated with, endorsed by or sponsored by Oracle.
      </p>
    </div>
  )
}
