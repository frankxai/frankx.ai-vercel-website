import { WebsiteDesk } from '@/components/architect/WebsiteDesk'
import { printOnly } from '@/components/architect/printOnly'
import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  title: 'Check if your website is ready for AI assistants',
  description:
    'Enter your website and one task a customer would hand to an assistant. You get what your pages say, with quotes, what is missing, and what to fix first. Free, with no email.',
  path: '/architect/website',
  keywords: ['agent ready website', 'ai assistant website check', 'ai search readiness', 'website for ai agents'],
})

export default function WebsiteCheckPage() {
  return (
    <div className="min-h-screen bg-void px-5 pb-24 pt-28 sm:px-8 sm:pt-32 lg:px-12 lg:pt-36">
      <style>{printOnly('website-report')}</style>
      <WebsiteDesk />
      <p className="mx-auto mt-16 max-w-[1380px] text-sm leading-6 text-white/70 print:hidden">
        FrankX is an independent project and is not affiliated with, endorsed by or sponsored by Oracle.
      </p>
    </div>
  )
}
