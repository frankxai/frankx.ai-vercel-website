/** The crawlers behind AI search answers and Google. Training crawlers are a separate choice for the owner. */
export const SEARCH_BOTS = ['OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot', 'Googlebot'] as const
export const OUR_BOT = 'FrankXSiteCheck'

/** Only these are ever asked about, so a file that names thousands of crawlers stays cheap to read. */
const KNOWN = new Set([...SEARCH_BOTS, OUR_BOT, '*'].map(name => name.toLowerCase()))

type Rule = { allow: boolean; pattern: string }
export type Robots = { groups: Map<string, Rule[]>; sitemaps: string[] }

/** Rules and addresses can write the same path as "ü" or "%c3%bc", so both are brought to one form first. */
function oneForm(path: string) {
  return path
    .replace(/%[0-9a-f]{2}/gi, code => {
      const char = String.fromCharCode(parseInt(code.slice(1), 16))
      return /[\w.~-]/.test(char) ? char : code.toUpperCase()
    })
    .replace(/[^\x21-\x7e]|["<>^`{}]/gu, encodeURIComponent)
}

/** RFC 9309: groups for one agent are combined, and blank lines mean nothing. */
export function parseRobots(text: string): Robots {
  const groups: Robots['groups'] = new Map()
  const sitemaps: string[] = []
  let agents: string[] = []
  let namingAgents = false
  for (const line of text.split(/\r?\n/)) {
    const match = /^\s*([a-z-]+)\s*:\s*([^#]*)/i.exec(line)
    if (!match) continue
    const field = match[1].toLowerCase()
    const value = match[2].trim()
    if (field === 'user-agent') {
      if (!namingAgents) agents = []
      namingAgents = true
      const agent = value.toLowerCase()
      if (!KNOWN.has(agent) || agents.includes(agent)) continue
      agents.push(agent)
      if (!groups.has(agent)) groups.set(agent, [])
    } else if (field === 'allow' || field === 'disallow') {
      namingAgents = false
      if (value) for (const agent of agents) groups.get(agent)?.push({ allow: field === 'allow', pattern: oneForm(value) })
    } else if (field === 'sitemap' && value) {
      sitemaps.push(value)
    }
  }
  return { groups, sitemaps }
}

/** Plain search instead of a regular expression, so a hostile pattern cannot stall the check. */
function matches(pattern: string, path: string) {
  const anchored = pattern.endsWith('$')
  const parts = (anchored ? pattern.slice(0, -1) : pattern).split('*')
  if (!path.startsWith(parts[0])) return false
  let at = parts[0].length
  for (const [i, part] of parts.slice(1).entries()) {
    if (anchored && i === parts.length - 2) {
      return path.length - part.length >= at && path.endsWith(part)
    }
    const found = path.indexOf(part, at)
    if (found < 0) return false
    at = found + part.length
  }
  return !anchored || at === path.length
}

/** The longest matching rule wins, and allow wins a tie. No rule means allowed. */
export function mayRead(robots: Robots, bot: string, path: string) {
  const rules = robots.groups.get(bot.toLowerCase()) ?? robots.groups.get('*') ?? []
  const address = oneForm(path)
  let best: Rule | null = null
  for (const rule of rules) {
    if (!matches(rule.pattern, address)) continue
    const longer = rule.pattern.length - (best?.pattern.length ?? -1)
    if (longer > 0 || (longer === 0 && rule.allow)) best = rule
  }
  return best?.allow ?? true
}
