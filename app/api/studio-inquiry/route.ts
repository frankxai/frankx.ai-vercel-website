import type { NextRequest } from 'next/server'

import { handleInquiry, text } from '@/lib/inquiry-route'
import type { Intent } from '@/lib/intake-types'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * The engagements on /work-with-me: the intake label each falls under and the title Frank reads.
 * The title comes from here and never from the request, so it always matches where the enquiry is
 * filed. scripts/tests/offers.test.mjs compares these titles with the page.
 */
const ENGAGEMENTS: Record<string, { intent: Intent; title: string }> = {
  assessment: { intent: 'advisory', title: 'AI Architecture Assessment' },
  sprint: { intent: 'sprint', title: 'Architecture Sprint' },
  practice: { intent: 'advisory', title: 'AI Practice Builder' },
  partner: { intent: 'advisory', title: 'Architecture Partner' },
  session: { intent: 'workshop', title: 'AI Strategy Session' },
}

export async function POST(request: NextRequest) {
  return handleInquiry(request, (body) => {
    const message = text(body.message)
    if (message.length < 20) return { error: 'Please describe the project in a few sentences, so the reply can be specific.' }
    const offerId = text(body.offerId)
    const engagement = Object.hasOwn(ENGAGEMENTS, offerId) ? ENGAGEMENTS[offerId] : undefined
    return {
      intent: engagement?.intent ?? 'general',
      message: `STUDIO ENQUIRY\nAbout: ${engagement?.title ?? 'Not sure yet'}\n\n${message}`,
      source: '/work-with-me',
    }
  })
}
