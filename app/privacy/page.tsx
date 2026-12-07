import type { Metadata } from 'next'
import FrankXLegalFrame from '@/components/legal/FrankXLegalFrame'
import FrankXPrivacyNotice from '@/components/legal/FrankXPrivacyNotice'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy for FrankX.',
}

export default function Page() {
  return (
    <FrankXLegalFrame>
      <FrankXPrivacyNotice />
    </FrankXLegalFrame>
  )
}
