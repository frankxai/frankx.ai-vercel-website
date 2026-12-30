'use client'

import type { CSSProperties } from 'react'
import Link from 'next/link'

import { trackEvent } from '@/lib/analytics'
import { readEvent, type Track } from '@/lib/resource-studio/events'
import { themeVars } from '@/lib/resource-studio/tokens'
import { composeSessionRequest } from '@/lib/sessions/request'

import type { SendRequest } from './parts'
import { Studio, type StudioProps } from './Studio'

/** Colours come from the shared tokens, fonts from the root layout. */
const theme = themeVars({
  display: 'var(--font-poppins), system-ui, sans-serif',
  body: 'var(--font-inter), system-ui, sans-serif',
  mono: 'var(--font-mono), ui-monospace, monospace',
}) as CSSProperties

const track: Track = (name, props) => {
  if (readEvent({ name, props })) trackEvent(name, props)
}

const send: SendRequest = async (r) => {
  try {
    const response = await fetch('/api/intake', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        intent: r.session,
        name: r.name,
        email: r.email,
        message: composeSessionRequest({
          question: r.question,
          wants: r.wants,
          zone: r.zone,
          context: r.attached,
        }),
        source: window.location.pathname,
        consent: r.consent,
      }),
    })
    const result = await response.json().catch(() => ({}))
    if (response.ok && result.ok) return { ok: true, confirmed: Boolean(result.ackSent) }
    if (response.status === 429)
      return {
        ok: false,
        error: 'Too many messages from this connection. Wait a minute and send it again.',
      }
    return {
      ok: false,
      error: result.error ?? 'Your message did not go through.',
    }
  } catch {
    return {
      ok: false,
      error: 'Your message did not go through. Check your connection and send it again.',
    }
  }
}

export function FrankxStudio({ sprintOpen = false, ...props }: Pick<StudioProps, 'page' | 'after' | 'children' | 'studioOpen' | 'offersOpen'> & { sprintOpen?: boolean }) {
  return (
    <div style={theme}>
      <Studio {...props} sprintOpen={sprintOpen} host="frankx" track={track} Link={Link} send={send} />
    </div>
  )
}
