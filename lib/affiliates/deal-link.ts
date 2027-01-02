import { toolSlug } from '../tools/record.ts'
import { resolveProgramDestination, type ProgramDestination } from './resolve-destination.ts'

export type DealPartner = {
  id: string
  partner: string
  officialUrl: string
  affiliateDisclosure: string
}

export type DealProgram = ProgramDestination & { excludedSurfaces?: readonly string[] }

const CHECK_DUE =
  'Plain vendor link. The referral link is due for its 45-day check, so this one goes straight to the vendor and pays nothing.'

/**
 * Some partner terms forbid referral links on deal or coupon pages. Posting one there can cost the whole account,
 * so the registry marks those programs with excludedSurfaces and deal surfaces always use the vendor URL.
 */
export function resolveDealLink(partner: DealPartner, programs: readonly DealProgram[], now = new Date()) {
  const id = toolSlug(partner.id)
  const program = programs.find(entry =>
    [entry.tool, ...(entry.aliases ?? [])].some(name => toolSlug(name) === id))
  const excluded = program?.excludedSurfaces?.includes('deals') ?? false
  const resolved = excluded
    ? undefined
    : resolveProgramDestination(partner.id, programs, { name: partner.partner, url: partner.officialUrl }, now)
  const isSponsored = Boolean(resolved?.sponsored)
  const targetHref = isSponsored && resolved ? resolved.href : partner.officialUrl
  const isExternal = targetHref.startsWith('http')

  return {
    isSponsored,
    targetHref,
    isExternal,
    rel: isSponsored ? (isExternal ? 'sponsored noopener noreferrer' : 'sponsored') : 'noopener noreferrer',
    checkDue: !isSponsored && !excluded,
    disclosure: isSponsored || excluded ? partner.affiliateDisclosure : CHECK_DUE,
  }
}
