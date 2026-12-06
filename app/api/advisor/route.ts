import { NextRequest, NextResponse } from 'next/server'
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from 'ai'

import { isGatewayAvailable } from '@/lib/ai/gateway-client'
import {
  ADVISOR_INSTRUCTIONS,
  ADVISOR_LIMITS,
  ADVISOR_MODEL,
  ADVISOR_PRICING,
  advisorTools,
} from '@/lib/advisor/agent'
import { costUsd } from '@/lib/advisor/grounding'
import { clientKey, rateLimited } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const MAX_BODY_BYTES = 48_000

function problem(status: number, error: string, headers?: Record<string, string>) {
  return NextResponse.json({ ok: false, error }, { status, headers })
}

/** Bounds the conversation before any token is spent on it. */
function validMessages(value: unknown): value is UIMessage[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > ADVISOR_LIMITS.maxMessages) return false
  return value.every((m) => {
    if (!m || typeof m !== 'object') return false
    const { role, parts } = m as { role?: unknown; parts?: unknown }
    if (role !== 'user' && role !== 'assistant') return false
    if (!Array.isArray(parts)) return false
    if (role !== 'user') return true
    const text = parts
      .map((p) => (p && typeof p === 'object' && (p as { type?: unknown }).type === 'text' ? String((p as { text?: unknown }).text ?? '') : ''))
      .join('')
    return text.trim().length > 0 && text.length <= ADVISOR_LIMITS.maxCharsPerMessage
  })
}

export async function POST(request: NextRequest) {
  if (rateLimited('advisor', clientKey(request))) {
    return problem(429, 'Too many questions in a minute. Try again shortly.', { 'Retry-After': '60' })
  }

  const raw = await request.text()
  if (raw.length > MAX_BODY_BYTES) return problem(413, 'Conversation is too long. Start a new one.')

  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return problem(400, 'Invalid request.')
  }
  const messages = (body as { messages?: unknown })?.messages
  if (!validMessages(messages)) return problem(400, 'Invalid conversation.')

  if (!isGatewayAvailable()) {
    return problem(503, 'The advisor is offline in this environment. Browse the answers below or use the contact page.')
  }

  const result = streamText({
    model: ADVISOR_MODEL,
    instructions: ADVISOR_INSTRUCTIONS,
    messages: await convertToModelMessages(messages),
    tools: advisorTools,
    stopWhen: isStepCount(ADVISOR_LIMITS.maxSteps),
    maxOutputTokens: ADVISOR_LIMITS.maxOutputTokens,
    timeout: ADVISOR_LIMITS.timeoutMs,
    abortSignal: request.signal,
  })

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      originalMessages: messages,
      messageMetadata: ({ part }) => {
        if (part.type === 'finish') {
          const usage = part.totalUsage
          const receipt = {
            model: ADVISOR_MODEL,
            inputTokens: usage.inputTokens ?? 0,
            outputTokens: usage.outputTokens ?? 0,
            costUsd: costUsd(usage, ADVISOR_PRICING),
          }
          // One structured line per completed turn: the cost-per-task ledger in Vercel logs.
          console.info(JSON.stringify({ event: 'advisor.turn', ...receipt }))
          return receipt
        }
      },
      onError: () => 'The advisor hit an error. Try again, or use the contact page.',
    }),
  })
}
