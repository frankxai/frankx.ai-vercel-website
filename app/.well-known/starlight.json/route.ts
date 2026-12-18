import { buildManifest } from '@/lib/agent-ready'
import config from '@/lib/agent-ready/config'

export const dynamic = 'force-static'
export const revalidate = 3600

/** starlight.discovery.v1 — generated from config, never hand-edited. */
export function GET() {
  return Response.json(buildManifest(config), {
    headers: {
      'Cache-Control': 'public, max-age=300, s-maxage=3600',
      'Access-Control-Allow-Origin': '*',
    },
  })
}
