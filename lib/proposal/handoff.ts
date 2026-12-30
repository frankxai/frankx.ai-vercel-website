/**
 * Carries a finished plan into the form on /work-with-me. It travels in sessionStorage, because a URL
 * would put the visitor's own words into server logs and analytics. Nothing is sent until they press send.
 */
const KEY = 'studio-brief'
/** The form accepts 3,500 characters. The rest is left for the visitor's own words. */
export const BRIEF_LIMIT = 3000

export function trimBrief(plan: string) {
  // The form shows plain text, so heading marks would only be noise.
  const text = plan.trim().replace(/^#+ /gm, '')
  if (text.length <= BRIEF_LIMIT) return text
  const cut = text.slice(0, BRIEF_LIMIT)
  return `${cut.slice(0, Math.max(cut.lastIndexOf('\n'), BRIEF_LIMIT / 2)).trimEnd()}\n\n(The plan continues. I can send the rest.)`
}

export function saveBrief(plan: string) {
  try {
    window.sessionStorage.setItem(KEY, trimBrief(plan))
  } catch {
    /* Private browsing can refuse storage. The form then starts empty. */
  }
}

export function takeBrief(): string {
  try {
    const brief = window.sessionStorage.getItem(KEY) ?? ''
    window.sessionStorage.removeItem(KEY)
    return brief
  } catch {
    return ''
  }
}
