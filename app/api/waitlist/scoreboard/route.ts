import { WAITLIST_PRODUCTS } from '@/lib/demand-capture/products'
import { createScoreboardRoute } from '@/lib/demand-capture/scoreboard-route'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const route = createScoreboardRoute({ products: WAITLIST_PRODUCTS })

export const GET = route.GET
