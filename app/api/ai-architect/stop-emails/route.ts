import { NextRequest } from 'next/server'

import { readStopIds } from '@/lib/ai-architect/review-emails'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const KEY = process.env.RESEND_API_KEY ?? ''

function page(title: string, body: string, status = 200) {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><style>body{margin:0;background:#0a0a0b;color:#e2e8f0;font:16px/1.6 system-ui,sans-serif}main{max-width:34rem;margin:0 auto;padding:20vh 1.5rem 3rem}h1{color:#fff;font-size:1.75rem;line-height:1.2}button{min-height:44px;padding:0 1.5rem;border:0;border-radius:999px;background:#fff;color:#0a0a0b;font:600 1rem system-ui,sans-serif;cursor:pointer}button:focus-visible,a:focus-visible{outline:2px solid #34d399;outline-offset:3px}a{color:#6ee7b7}</style></head><body><main><h1>${title}</h1>${body}</main></body></html>`,
    {
      status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'Referrer-Policy': 'no-referrer',
      },
    },
  )
}

const BY_HAND =
  '<p>Write to <a href="mailto:frank@frankx.ai?subject=Stop%20the%20review%20emails">frank@frankx.ai</a> and I will stop them by hand.</p>'

function idsFrom(request: NextRequest) {
  const params = new URL(request.url).searchParams
  return readStopIds(params.get('ids'), params.get('sig'), KEY)
}

// Mail scanners open links, so opening the link only asks. The button does the work.
export async function GET(request: NextRequest) {
  if (!idsFrom(request)) return page('This link does not work', BY_HAND, 400)
  return page(
    'Stop the review emails?',
    '<p>You will not get the remaining emails about your architecture review.</p><form method="post"><button type="submit">Stop the emails</button></form>',
  )
}

async function stopOne(id: string) {
  const headers = { Authorization: `Bearer ${KEY}` }
  // Resend documents POST for this: https://resend.com/docs/api-reference/emails/cancel-email
  const cancelled = await fetch(`https://api.resend.com/emails/${id}/cancel`, { method: 'POST', headers })
  if (cancelled.ok) return true
  // An email that already went out cannot be cancelled, and that is fine.
  const current = await fetch(`https://api.resend.com/emails/${id}`, { headers })
  if (!current.ok) return false
  const { last_event } = (await current.json()) as { last_event?: string }
  return typeof last_event === 'string' && last_event !== 'scheduled'
}

// Also answers the one-click request mail apps send for the List-Unsubscribe header.
export async function POST(request: NextRequest) {
  const ids = idsFrom(request)
  if (!ids) return page('This link does not work', BY_HAND, 400)
  let stopped = true
  for (const id of ids) {
    const ok = await stopOne(id).catch(() => false)
    if (!ok) stopped = false
  }
  if (!stopped) {
    console.error('Review follow-up emails could not all be cancelled')
    return page('That did not work', BY_HAND, 502)
  }
  return page('The emails have stopped', '<p>You will not get any more emails about your architecture review.</p>')
}
