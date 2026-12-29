'use client'

import { useEffect } from 'react'

import { trackEvent } from '@/lib/analytics'
import type { SessionKey } from '@/lib/sessions/offers'

export function OfferViewed({ session }: { session: SessionKey }) {
  useEffect(() => trackEvent('offer_viewed', { offer: session }), [session])
  return null
}
