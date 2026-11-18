import { NextRequest, NextResponse } from 'next/server'

import { processIntake } from '@/lib/contact-intake'
import { getClientIdentifier, leadRatelimit } from '@/lib/ratelimit'

// Studio inquiries run through the shared intake pipeline (lib/contact-intake.ts)
// so each one is recorded in the Notion "Inquiries" database and pinged to Slack,
// the same as Foundry and Founders Circle. Before this, the inquiry existed only
// as one notification email.
const FIELD_LIMITS = {
  name: 200,
  email: 200,
  company: 200,
  // The pipeline schema caps the stored message at 4000 characters and this
  // route prepends a short header, so the visitor's text stops below that.
  message: 3800,
} as const

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    try {
      const { success } = await leadRatelimit.limit(getClientIdentifier(request))
      if (!success) {
        return NextResponse.json(
          { error: 'Too many submissions. Please try again later.' },
          { status: 429 },
        )
      }
    } catch (error) {
      console.error('Studio inquiry rate-limit check failed:', error)
      return NextResponse.json(
        {
          error:
            'The inquiry form is temporarily unavailable. Please try again shortly or email frank@frankx.ai.',
        },
        { status: 503 },
      )
    }

    const body = await request.json()
    // Honeypot: humans never see this field. Pretend success and record nothing.
    if (typeof body.website === 'string' && body.website.trim() !== '') {
      return NextResponse.json({ success: true })
    }

    const rawInput = {
      name: String(body.name ?? ''),
      email: String(body.email ?? ''),
      company: String(body.company ?? ''),
      message: String(body.message ?? ''),
    }
    const oversizedField = Object.entries(FIELD_LIMITS).find(
      ([key, limit]) => rawInput[key as keyof typeof rawInput].length > limit,
    )
    if (oversizedField) {
      return NextResponse.json(
        {
          error: `The ${oversizedField[0]} field is too long. Please shorten it and submit again.`,
        },
        { status: 400 },
      )
    }
    const input = Object.fromEntries(
      Object.entries(rawInput).map(([key, value]) => [key, value.trim()]),
    ) as typeof rawInput

    if (input.name.length < 2) {
      return NextResponse.json({ error: 'Please enter your name.' }, { status: 400 })
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }
    if (input.message.length < 20) {
      return NextResponse.json(
        { error: 'Please describe your challenge in a few sentences so the reply can be specific.' },
        { status: 400 },
      )
    }
    if (body.consent !== true) {
      return NextResponse.json(
        { error: 'Please confirm consent so Frank can review and respond.' },
        { status: 400 },
      )
    }

    const result = await processIntake(
      {
        intent: 'advisory',
        name: input.name,
        email: input.email,
        company: input.company,
        message: ['STUDIO INQUIRY', '', input.message].join('\n'),
        source: '/work-with-me',
        consent: true,
      },
      {
        referrer: request.headers.get('referer'),
        userAgent: request.headers.get('user-agent'),
      },
      { label: 'Studio inquiry' },
    )

    if (!result.ok) {
      return NextResponse.json(
        { error: 'Failed to send your message. Please email frank@frankx.ai directly.' },
        { status: 500 },
      )
    }

    return NextResponse.json({ success: true, ackSent: result.entry.ack === 'sent' })
  } catch (error) {
    console.error('Studio inquiry error:', error)
    return NextResponse.json(
      { error: 'Something went wrong. Please email frank@frankx.ai directly.' },
      { status: 500 },
    )
  }
}
