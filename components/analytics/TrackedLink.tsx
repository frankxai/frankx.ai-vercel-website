'use client'

import type { ComponentProps } from 'react'
import Link from 'next/link'

import { trackEvent } from '@/lib/analytics'
import { trackCtaClick } from '@/lib/track'

type TrackedLinkProps = ComponentProps<typeof Link> & {
  eventName: string
  eventProperties?: Record<string, string | number | boolean | undefined>
  /** Also record the standard `cta_click` conversion, which carries inbound UTM attribution. */
  ctaClick?: { cta: string; location: string }
}

export function TrackedLink({
  eventName,
  eventProperties,
  ctaClick,
  onClick,
  ...props
}: TrackedLinkProps) {
  return (
    <Link
      {...props}
      onClick={(event) => {
        trackEvent(eventName, eventProperties)
        if (ctaClick) trackCtaClick(ctaClick)
        onClick?.(event)
      }}
    />
  )
}
