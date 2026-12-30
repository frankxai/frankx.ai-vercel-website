/**
 * The measurement contract, the same on both hosts and for every tool in the studio.
 *
 * Closed lists of values, no free text. The text a visitor pastes, the amounts they type and the
 * file they download are never properties. frankx.ai sends these through `trackEvent`; the
 * Cloudflare experiment posts them to its own Worker. Both call `readEvent`.
 */
const RESOURCE = ['commitment-check', 'where-to-run', 'payback', 'letter', 'twenty-cases'] as const
const OFFER = ['strategy', 'mentorship'] as const

export const EVENT_VALUES = {
  resource_viewed: { resource: RESOURCE },
  resource_used: { resource: RESOURCE, with: ['sample', 'own'] },
  resource_kept: { resource: RESOURCE, outcome: ['clear', 'needs-work'] },
  instructions_copied: { resource: ['commitment-check'] },
  workbook_downloaded: { workbook: ['decision', 'career'], from: [...RESOURCE, 'architecture-review', 'career-navigator', 'home', 'offer'] },
  resource_offer_opened: { resource: [...RESOURCE, 'home', 'experience'], offer: OFFER },
  offer_viewed: { offer: OFFER },
  way_chosen: { way: ['free', 'session', 'sprint'], suggested: ['yes', 'no'] },
  booking_started: { offer: OFFER },
  intake_submitted: { intent: OFFER },
} as const

export type EventName = keyof typeof EVENT_VALUES
export type StudioEvent = { name: EventName; props: Record<string, string> }
export type Track = (name: EventName, props: Record<string, string>) => void

/** Returns a clean event, or null for anything outside the contract. */
export function readEvent(input: unknown): StudioEvent | null {
  if (!input || typeof input !== 'object') return null
  const { name, props } = input as { name?: unknown; props?: unknown }
  if (typeof name !== 'string' || !Object.hasOwn(EVENT_VALUES, name)) return null
  if (!props || typeof props !== 'object' || Array.isArray(props)) return null
  const allowed = EVENT_VALUES[name as EventName] as Record<string, readonly string[]>
  const given = props as Record<string, unknown>
  if (Object.keys(given).length !== Object.keys(allowed).length) return null
  const clean: Record<string, string> = {}
  for (const [key, values] of Object.entries(allowed)) {
    const value = Object.hasOwn(given, key) ? given[key] : undefined
    if (typeof value !== 'string' || !values.includes(value)) return null
    clean[key] = value
  }
  return { name: name as EventName, props: clean }
}

export type Funnel = { viewed: number; used: number; kept: number; offerOpened: number }

/** Counts actions. It cannot count people: neither host stores an identifier that could join them up. */
export function funnelFor(resource: string, events: readonly StudioEvent[]): Funnel {
  const count = (name: EventName) => events.filter((e) => e.name === name && e.props.resource === resource).length
  return { viewed: count('resource_viewed'), used: count('resource_used'), kept: count('resource_kept'), offerOpened: count('resource_offer_opened') }
}
