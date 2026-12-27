import { admitCheck, admitSite } from '@/lib/architect/guard'
import { counter, deployed, modelSettings, readInput, refuse, streamEvents } from '@/lib/architect/serve'
import { publicUrl } from '@/lib/architect/website/address'
import { websiteRequestSchema } from '@/lib/architect/website/request'
import { checkWebsite } from '@/lib/architect/website/run'
import { getClientIdentifier } from '@/lib/ratelimit'

export const maxDuration = 120

export async function POST(request: Request) {
  const read = await readInput(request, websiteRequestSchema, 4000)
  if ('refused' in read) return read.refused
  const address = publicUrl(read.input.address)
  if (!address) return refuse(400, 'invalid')

  const admitted = await admitCheck({
    counter,
    deployed,
    visitor: getClientIdentifier(request),
    site: address,
  })
  if (admitted !== 'ok') return refuse(admitted === 'closed' ? 503 : 429, admitted)

  return streamEvents(checkWebsite({
    ...modelSettings(), address, task: read.input.task, signal: request.signal,
    admitSite: site => admitSite({ counter, deployed, site }),
  }))
}
