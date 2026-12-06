import type { Metadata } from 'next'
import FrankXPrivacyNotice from '@/components/legal/FrankXPrivacyNotice'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy for FrankX.',
}

export default function Page() {
  return <FrankXPrivacyNotice />
}
