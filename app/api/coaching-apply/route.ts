import { NextRequest, NextResponse } from 'next/server'

import { processIntake } from '@/lib/contact-intake'
import { getClientIdentifier, leadRatelimit } from '@/lib/ratelimit'

// Architect Residency applications run through the shared intake pipeline
// (lib/contact-intake.ts): operator email, applicant acknowledgement, a Notion
// "Inquiries" row and a Slack ping. Before this, focus and situation existed
// only in one notification email.
//
// This route used to add every applicant to the Resend newsletter audience.
// It no longer does: the form asks for consent to review and reply, which is
// narrower than a marketing opt-in. See addToAudience() in the pipeline.
const VALID_FOCUS_AREAS = [
  'AI Architecture',
  'Creator Business',
  'Music Production',
  'Content Systems',
] as const

const FIELD_LIMITS = {
  name: 200,
  email: 200,
  company: 200,
  focus: 50,
  // The pipeline schema caps the stored message at 4000 characters and this
  // route prepends a header and the focus area, so the applicant's text stops
  // below that.
  situation: 3700,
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
      console.error('Residency application rate-limit check failed:', error)
      return NextResponse.json(
        {
          error:
            'The application form is temporarily unavailable. Please try again shortly or email frank@frankx.ai.',
        },
        { status: 503 },
      )
    }

    const body = await request.json()
    // Honeypot: humans never see this field. Pretend success and record nothing.
    if (typeof body.website === 'string' && body.website.trim() !== '') {
      return NextResponse.json({ success: true, message: 'Application submitted successfully.' })
    }

    const rawInput = {
      name: String(body.name ?? ''),
      email: String(body.email ?? ''),
      company: String(body.company ?? ''),
      focus: String(body.focus ?? ''),
      situation: String(body.situation ?? ''),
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
      return NextResponse.json({ error: 'Please enter your full name.' }, { status: 400 })
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }
    if (!VALID_FOCUS_AREAS.includes(input.focus as (typeof VALID_FOCUS_AREAS)[number])) {
      return NextResponse.json({ error: 'Please select a valid focus area.' }, { status: 400 })
    }
    if (input.situation.length < 20) {
      return NextResponse.json(
        { error: 'Please tell us more about your situation (at least a few sentences).' },
        { status: 400 },
      )
    }
    if (body.consent !== true) {
      return NextResponse.json(
        { error: 'Please confirm consent so Frank can review and respond.' },
        { status: 400 },
      )
    }

    const message = [
      'ARCHITECT RESIDENCY APPLICATION',
      `Focus: ${input.focus}`,
      '',
      'Situation:',
      input.situation,
    ].join('\n')

    const result = await processIntake(
      {
        intent: 'advisory',
        name: input.name,
        email: input.email,
        company: input.company,
        message,
        source: '/coaching',
        consent: true,
      },
      {
        referrer: request.headers.get('referer'),
        userAgent: request.headers.get('user-agent'),
      },
      { label: 'Architect Residency application' },
    )

    if (!result.ok) {
      return NextResponse.json(
        {
          error:
            "We couldn't submit your application just now. Please try again, or email frank@frankx.ai directly.",
        },
        { status: 502 },
      )
    }

    return NextResponse.json({
      success: true,
      ackSent: result.entry.ack === 'sent',
      message: 'Application submitted successfully.',
    })
  } catch (error) {
    console.error('Residency application error:', error)
    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again.' },
      { status: 500 },
    )
  }
}
