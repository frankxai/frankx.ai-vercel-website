import type { Metadata } from 'next'
import FrankXLegalFrame from '@/components/legal/FrankXLegalFrame'
import FrankXTermsNotice from '@/components/legal/FrankXTermsNotice'

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms of Service for FrankX.',
}

export default function Page() {
  return (
    <FrankXLegalFrame>
      <FrankXTermsNotice />
    </FrankXLegalFrame>
  )
}
