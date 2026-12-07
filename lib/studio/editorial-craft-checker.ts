/**
 * 4-Gate Structural Anti-Slop & Editorial Craft Checker (TypeScript).
 *
 * Mirrors scripts/lint-editorial-craft.mjs in Starlight-Intelligence-System
 * so writers see live editorial gate feedback inside /content-studio before staging a draft PR.
 */

export interface EditorialFinding {
  id: string
  category: 'disclaimer' | 'negation_cadence' | 'oracle_claim' | 'vanity_stat' | 'envelope_warning'
  severity: 'error' | 'warn'
  message: string
  excerpt?: string
}

export interface EditorialCraftReport {
  pass: boolean
  negationCount: number
  negations: string[]
  errorCount: number
  warningCount: number
  findings: EditorialFinding[]
}

const DISCLAIMER_RULES: Array<{ id: string; re: RegExp; message: string }> = [
  { id: 'disclaimer-may-not-open', re: /\bmay not open\b/i, message: 'Defensive uncertainty ("may not open")' },
  { id: 'disclaimer-not-open-yet', re: /\bnot open yet\b/i, message: 'Defensive refusal ("not open yet")' },
  { id: 'disclaimer-not-currently-open', re: /\bnot currently open\b/i, message: 'Defensive refusal ("not currently open")' },
  { id: 'disclaimer-not-currently-paid', re: /\bnot currently a paid\b/i, message: 'Defensive caveat ("not currently a paid")' },
  { id: 'disclaimer-no-announced-date', re: /\bno announced launch date\b/i, message: 'Dampener ("no announced launch date")' },
  { id: 'disclaimer-no-date-no-price', re: /\bno date and no price\b/i, message: 'Dampener ("no date and no price")' },
  { id: 'disclaimer-worked-example', re: /\bworked example,\s*not a measurement\b/i, message: 'Internal QA caveat ("worked example, not a measurement")' },
  { id: 'disclaimer-generated-draft', re: /\bGENERATED_DRAFT\b/, message: 'Internal state leak ("GENERATED_DRAFT")' },
  { id: 'disclaimer-signed-credential', re: /\bnot a signed credential\b/i, message: 'Internal QA caveat ("not a signed credential")' },
  { id: 'disclaimer-no-tricks', re: /\bno tricks,\s*no pressure\b/i, message: 'Apologetic opt-in ("no tricks, no pressure")' },
  { id: 'disclaimer-most-weeks', re: /\bone email most weeks\b/i, message: 'Weak cadence ("one email most weeks")' },
]

const ORACLE_RULES: Array<{ id: string; re: RegExp; message: string }> = [
  { id: 'stale-oracle-cloud-ai', re: /\bOracle Cloud AI\b/i, message: 'Stale Oracle Cloud AI positioning (TRUTH.md §1)' },
  { id: 'stale-oracle-emea', re: /\bOracle EMEA\b/i, message: 'Stale Oracle EMEA affiliation (TRUTH.md §1)' },
  { id: 'stale-oracle-level', re: /\bOracle-level\b/i, message: 'Stale Oracle-level positioning (TRUTH.md §1)' },
]

const VANITY_RE = /["']?downloadsCount["']?\s*:\s*(?:\d[\d_,]*|["'][\d,+.KkMm]+["'])/

const NEGATION_FORMULA_RE =
  /,\s*not\s+(?!(?:only|yet|if|when|while|because|until|unless|to|for|from|in|on|at|with|by|about|into|of|that|so|sure|always|necessarily|everyone|everything|all|even|here|there|now|today)\b)[a-z]|\bnot (?:a|an)\b|\brather than\b/gi

export function checkEditorialCraft(
  text: string,
  options: { negationThreshold?: number; subject?: string; preview?: string } = {},
): EditorialCraftReport {
  const threshold = Number.isFinite(options.negationThreshold) ? Number(options.negationThreshold) : 1
  const findings: EditorialFinding[] = []
  const negations: string[] = []

  const combined = `${options.subject ?? ''}\n${options.preview ?? ''}\n${text}`

  for (const rule of DISCLAIMER_RULES) {
    const match = rule.re.exec(combined)
    if (match) {
      findings.push({
        id: rule.id,
        category: 'disclaimer',
        severity: 'error',
        message: rule.message,
        excerpt: match[0],
      })
    }
  }

  for (const rule of ORACLE_RULES) {
    const match = rule.re.exec(combined)
    if (match) {
      findings.push({
        id: rule.id,
        category: 'oracle_claim',
        severity: 'error',
        message: rule.message,
        excerpt: match[0],
      })
    }
  }

  const vanityMatch = VANITY_RE.exec(combined)
  if (vanityMatch) {
    findings.push({
      id: 'unverified-downloads-count',
      category: 'vanity_stat',
      severity: 'error',
      message: 'Hardcoded unverified downloadsCount stat',
      excerpt: vanityMatch[0],
    })
  }

  for (const match of combined.matchAll(NEGATION_FORMULA_RE)) {
    negations.push(match[0].trim())
  }

  if (negations.length > threshold) {
    findings.push({
      id: 'excessive-not-x-formula',
      category: 'negation_cadence',
      severity: 'error',
      message: `${negations.length} negation-formula contrasts detected (max ${threshold} allowed per piece)`,
      excerpt: negations.slice(0, 4).join(' | '),
    })
  }

  if (options.subject && options.subject.trim().length > 72) {
    findings.push({
      id: 'subject-length',
      category: 'envelope_warning',
      severity: 'warn',
      message: `Subject is ${options.subject.trim().length} chars (target <= 72 chars)`,
    })
  }

  if (options.preview && options.preview.trim().length > 140) {
    findings.push({
      id: 'preview-length',
      category: 'envelope_warning',
      severity: 'warn',
      message: `Preview preheader is ${options.preview.trim().length} chars (target <= 140 chars)`,
    })
  }

  const errorCount = findings.filter((f) => f.severity === 'error').length
  const warningCount = findings.filter((f) => f.severity === 'warn').length

  return {
    pass: errorCount === 0,
    negationCount: negations.length,
    negations,
    errorCount,
    warningCount,
    findings,
  }
}
