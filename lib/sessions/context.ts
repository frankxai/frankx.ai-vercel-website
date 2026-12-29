import type { SessionKey } from './offers'

/**
 * Carries a result from a resource to the request form in this browser tab.
 * The form shows it and the visitor can take it off before sending.
 */
const KEY = 'fx-session-context'
export const MAX_CONTEXT_CHARS = 1400

export interface SessionContext {
  session: SessionKey
  resource: string
  text: string
}

export function saveSessionContext(session: SessionKey, resource: string, text: string) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ session, resource, text: text.slice(0, MAX_CONTEXT_CHARS) }))
  } catch {
    /* Storage can be blocked. The form still works without the attachment. */
  }
}

export function readSessionContext(session: SessionKey): SessionContext | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as SessionContext | null
    if (value?.session !== session || typeof value.text !== 'string' || typeof value.resource !== 'string') return null
    return { ...value, text: value.text.slice(0, MAX_CONTEXT_CHARS) }
  } catch {
    return null
  }
}

export function clearSessionContext() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* Nothing stored. */
  }
}
