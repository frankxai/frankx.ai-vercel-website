import type { Metadata } from 'next'
import Link from 'next/link'
import FrankXTermsNotice from '@/components/legal/FrankXTermsNotice'

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms of Service for FrankX.',
}

export default function Page() {
  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white">
      <div className="max-w-3xl mx-auto px-6 py-24">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-8 text-sm"
        >
          &larr; Back to Home
        </Link>
        <FrankXTermsNotice />
      </div>
    </div>
  )
}
