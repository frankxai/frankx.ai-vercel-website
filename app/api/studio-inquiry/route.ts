import type { NextRequest } from 'next/server'

import { handleInquiry, text } from '@/lib/inquiry-route'
import type { Intent } from '@/lib/intake-types'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Which existing intake label an engagement on /work-with-me falls under. */
const INTENT: Record<string, Intent> = {
  assessment: 'advisory',
  sprint: 'sprint',
  practice: 'advisory',
  partner: 'advisory',
  session: 'workshop',
}

export async function POST(request: NextRequest) {
  return handleInquiry(request, (body) => {
    const message = text(body.message)
    if (message.length < 20) return { error: 'Please describe the project in a few sentences, so the reply can be specific.' }
    const offer = text(body.offer).slice(0, 100)
    const offerId = text(body.offerId)
    return {
      intent: Object.hasOwn(INTENT, offerId) ? INTENT[offerId] : 'general',
      message: `STUDIO ENQUIRY\nAbout: ${offer || 'Not sure yet'}\n\n${message}`,
      source: '/work-with-me',
    }
  })
}
