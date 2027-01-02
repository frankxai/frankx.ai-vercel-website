'use client'

import type { ComponentProps } from 'react'
import Link from 'next/link'
import { trackEvent } from '@/lib/analytics'

/** The hero buttons report under the same event name as on the previous homepage, so the numbers stay comparable. */
export function TrackedLink({ type, ...props }: ComponentProps<typeof Link> & { type: string }) {
  return <Link {...props} onClick={() => trackEvent('hero_cta_click', { type })} />
}
