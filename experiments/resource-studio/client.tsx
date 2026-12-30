import { hydrateRoot } from 'react-dom/client'

import { EXPERIMENT_HOST } from '../../components/resource-studio/parts.tsx'
import { Studio } from '../../components/resource-studio/Studio.tsx'
import { allowsAnalyticsMeasurement } from '../../lib/analytics-policy.ts'
import { readEvent, type Track } from '../../lib/resource-studio/events.ts'
import type { PageId } from '../../lib/resource-studio/routes.ts'

const nav = navigator as Navigator & { globalPrivacyControl?: boolean }

const track: Track = (name, props) => {
  if (!allowsAnalyticsMeasurement(nav.doNotTrack, nav.globalPrivacyControl)) return
  const event = readEvent({ name, props })
  if (event) void fetch('/api/event', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify(event) }).catch(() => undefined)
}

const root = document.getElementById('root')
if (root) hydrateRoot(root, <Studio {...EXPERIMENT_HOST} page={root.dataset.page as PageId} track={track} />)
