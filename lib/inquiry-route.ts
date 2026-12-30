import { NextRequest, NextResponse } from 'next/server'

import { IntakeSchema, processIntake, type IntakePayload } from './contact-intake'
import { clientKey, rateLimited } from './rate-limit'

type Fields = Record<string, unknown>

/** What a form adds to the shared intake record. */
export type InquiryFields = Pick<IntakePayload, 'intent' | 'message' | 'source'>

/** The schema's own messages are written for developers. */
const PROBLEM: Record<string, string> = {
  name: 'Please enter your name.',
  email: 'Please enter a valid email address.',
  company: 'Please shorten the company name.',
  message: 'Please shorten your message to about 3,500 characters.',
  consent: 'Please tick the box, so Frank may store your message and reply.',
}

/**
 * One handler for the enquiry forms that keep their own endpoint. It validates, then hands over to
 * processIntake: email to Frank, record in Notion, Slack, and a receipt for the visitor.
 */
export async function handleInquiry(request: NextRequest, read: (body: Fields) => InquiryFields | { error: string }) {
  const refuse = (error: string, status: number, extra = {}) => NextResponse.json({ error, ...extra }, { status })
  try {
    if (rateLimited('intake', clientKey(request))) {
      return refuse('Too many requests. Please wait a minute and send it again.', 429)
    }
    const body: unknown = await request.json().catch(() => null)
    if (!body || typeof body !== 'object' || Array.isArray(body)) return refuse('Invalid request.', 400)
    const fields = body as Fields

    // Autofill can fill the hidden field for a real person, so say that nothing was sent.
    if (fields.website) {
      return refuse('Your message was not sent because a hidden field was filled in. Please press send again.', 422, {
        code: 'spam_check',
      })
    }

    const specific = read(fields)
    if ('error' in specific) return refuse(specific.error, 400)

    const parsed = IntakeSchema.safeParse({
      ...specific,
      name: fields.name,
      email: fields.email,
      company: fields.company,
      consent: fields.consent,
    })
    if (!parsed.success) {
      const field = String(parsed.error.issues[0]?.path[0] ?? '')
      return refuse(PROBLEM[field] ?? 'Please check the form and send it again.', 400)
    }

    const result = await processIntake(parsed.data, {
      referrer: request.headers.get('referer'),
      userAgent: request.headers.get('user-agent'),
    })
    if (!result.ok) {
      return refuse('Your message did not get through. Please try again or email frank@frankx.ai.', 500)
    }
    return NextResponse.json({ success: true, ackSent: result.entry.ack === 'sent' })
  } catch (error) {
    console.error('[inquiry] unexpected error', error)
    return refuse('Something went wrong. Please email frank@frankx.ai.', 500)
  }
}

export const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
