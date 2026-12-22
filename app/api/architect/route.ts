import { admitTurn } from '@/lib/architect/guard'
import { MAX_BODY_BYTES, requestSchema } from '@/lib/architect/schema'
import { counter, modelSettings, readInput, refuse, streamEvents } from '@/lib/architect/serve'
import { runTurn } from '@/lib/architect/turn'
import { getClientIdentifier } from '@/lib/ratelimit'

export const maxDuration = 60

export async function POST(request: Request) {
  const read = await readInput(request, requestSchema, MAX_BODY_BYTES)
  if ('refused' in read) return read.refused

  const admitted = await admitTurn({
    counter,
    production: process.env.VERCEL_ENV === 'production',
    visitor: getClientIdentifier(request),
  })
  if (admitted !== 'ok') return refuse(admitted === 'closed' ? 503 : 429, admitted)

  return streamEvents(runTurn({ ...modelSettings(), ...read.input, abortSignal: request.signal }))
}
