import type { ProductConfig } from './handler.ts'

/**
 * The waitlists this site accepts signups for. Each row is copied from
 * starlight/graph/products.graph.json, which stays the authority: change a row
 * there first, then here. Only the fields the handler reads are kept.
 */
export const WAITLIST_PRODUCTS: ProductConfig[] = [
  {
    id: 'starlight-academy-operator-lab',
    stage: 'concept',
    waitlist: { enabled: true, publicCountThreshold: 50, foundingCohort: 25 },
  },
  {
    id: 'arcanea-academy-world-proof-lab',
    stage: 'concept',
    waitlist: { enabled: true, publicCountThreshold: 25, foundingCohort: 20 },
  },
  {
    id: 'gencreator-community-cohort',
    stage: 'concept',
    waitlist: { enabled: true, publicCountThreshold: 50, foundingCohort: 25 },
  },
]

/**
 * Ids that a live form sends although the registry uses another one. The signup is stored under
 * the registry id. arcanea.academy and gencreator.community post from their servers, so they
 * need no CORS grant.
 */
export const WAITLIST_ALIASES: Record<string, string> = {
  'arcanea-academy-founding-lab': 'arcanea-academy-world-proof-lab',
  'gencreator-community-proof-sprint': 'gencreator-community-cohort',
}
