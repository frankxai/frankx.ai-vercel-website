import type { Metadata } from 'next'
import Link from 'next/link'
import FrankXPrivacyNotice from '@/components/legal/FrankXPrivacyNotice'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy for FrankX.',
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
        <FrankXPrivacyNotice />
      </div>
    </div>
  )
}
