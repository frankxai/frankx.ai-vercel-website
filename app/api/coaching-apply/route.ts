import type { NextRequest } from 'next/server'

import { handleInquiry, text } from '@/lib/inquiry-route'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const VALID_FOCUS_AREAS = ['AI Architecture', 'Creator Business', 'Music Production', 'Content Systems']

// Applying does not subscribe anyone. The newsletter has its own form and its own consent.
export async function POST(request: NextRequest) {
  return handleInquiry(request, (body) => {
    const focus = text(body.focus)
    if (!VALID_FOCUS_AREAS.includes(focus)) return { error: 'Please select a focus area.' }
    const situation = text(body.situation)
    if (situation.length < 20) return { error: 'Please say more about your situation, in at least a few sentences.' }
    return {
      intent: 'advisory',
      message: `COACHING APPLICATION\nFocus: ${focus}\n\n${situation}`,
      source: '/coaching',
    }
  })
}
