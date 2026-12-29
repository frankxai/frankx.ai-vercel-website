/**
 * The measurement contract, the same on both hosts.
 *
 * Six events, closed lists of values, no free text. The text a visitor pastes, the amounts they
 * type and the file they download are never properties. frankx.ai sends these through
 * `trackEvent`; the Cloudflare experiment posts them to its own Worker. Both call `readEvent`.
 */

export const EVENT_VALUES = {
  resource_opened: { resource: ['commitment-check', 'where-to-run'] },
  resource_used: { resource: ['commitment-check', 'where-to-run'], with: ['sample', 'own'] },
  resource_exported: { resource: ['commitment-check', 'where-to-run'], outcome: ['clear', 'needs-work'] },
  instructions_copied: { resource: ['commitment-check'] },
  offer_viewed: { offer: ['private-ai-strategy', 'applied-ai-mentorship'] },
  offer_request_started: {
    offer: ['private-ai-strategy', 'applied-ai-mentorship'],
    from: ['commitment-check', 'where-to-run', 'advisory', 'experience', 'home'],
  },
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

export type Funnel = { opened: number; used: number; exported: number; requested: number }

/** Counts of actions, not people. Neither host stores an identifier that could join them up. */
export function funnelFor(resource: string, events: readonly StudioEvent[]): Funnel {
  const count = (name: EventName, key: string) => events.filter((e) => e.name === name && e.props[key] === resource).length
  return {
    opened: count('resource_opened', 'resource'),
    used: count('resource_used', 'resource'),
    exported: count('resource_exported', 'resource'),
    requested: count('offer_request_started', 'from'),
  }
}
