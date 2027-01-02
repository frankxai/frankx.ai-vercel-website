/**
 * Whether /api/agent/agui may call a model. It may not, in this release.
 *
 * A live run costs money, so it needs three things, checked in this order: the operator switch,
 * a spending cap, and an upstream adapter that enforces the cap. The adapter is not built, so
 * the gate is closed for every environment. The two settings are still read so the closed
 * reason is accurate and so turning one on by mistake cannot start spending.
 */

export const LIVE_FLAG = 'AGENT_STUDIO_LIVE'
export const SPEND_CAP = 'AGENT_STUDIO_DAILY_SPEND_CAP_EUR'

/** Flip only together with an adapter that stops at the cap and a test that proves it. */
const LIVE_ADAPTER_BUILT = false

export type LiveGate =
  | { open: false; reason: 'switch-off' | 'no-spend-cap' | 'no-adapter' }
  | { open: true; dailyCapEur: number }

type Env = Record<string, string | undefined>

export function liveGate(env: Env): LiveGate {
  if (env[LIVE_FLAG] !== 'on') return { open: false, reason: 'switch-off' }
  const cap = Number(env[SPEND_CAP])
  if (!Number.isFinite(cap) || cap <= 0) return { open: false, reason: 'no-spend-cap' }
  if (!LIVE_ADAPTER_BUILT) return { open: false, reason: 'no-adapter' }
  return { open: true, dailyCapEur: cap }
}
