export const phrases = ['SEO brief template', 'SEO brief example', 'how to write an SEO brief'] as const
export const reports = ['DataForSEO Labs', 'Semrush'] as const
export const choices = ['Undecided', 'Keep the template', 'Add an example', 'Get more evidence'] as const

export function createWorksheet(example = false) {
  return {
    baseline: example ? 'Keep the template' : 'Undecided',
    month: example ? '2026-10' : '',
    confirmed: example,
    sources: example ? ['Illustration A · 5 Nov 2026', 'Illustration B · 5 Nov 2026'] : ['', ''],
    volumes: example ? [['180', '90', '0'], ['80', '150', '']] : [['', '', ''], ['', '', '']],
    decisions: example ? ['Keep the template', 'Add an example'] : ['Undecided', 'Undecided'],
    minutes: ['', ''],
    judgment: example ? 'Get more evidence' : 'Undecided',
    evidence: example ? 'Ask a reader to complete the brief. Which field makes them pause?' : '',
  }
}

export type Worksheet = ReturnType<typeof createWorksheet>

function volume(value: string) {
  if (!value.trim()) return null
  return /^\d+$/.test(value.trim()) && Number.isSafeInteger(Number(value)) ? Number(value) : NaN
}

export function compare(sheet: Worksheet) {
  const values = sheet.volumes.map(row => row.map(volume))
  const valid = values.every(row => row.every(value => !Number.isNaN(value)))
  const coverage = values.map(row => row.filter(value => value !== null && Number.isFinite(value)).length)
  const paired = phrases.map((_, i) => i).filter(i => values.every(row => Number.isFinite(row[i])))
  const minutes = sheet.minutes.map(value => value.trim() ? volume(value) : null)
  const review = minutes.reduce<number>((total, value) => total + (value ?? 0), 0)
  const invalidTime = !Number.isFinite(review) || review > 15
  const aligned = sheet.confirmed && /^\d{4}-(0[1-9]|1[0-2])$/.test(sheet.month) && sheet.sources.every(s => s.trim())
  const ready = Boolean(valid && !invalidTime && aligned && paired.length >= 2)
  const leaders = values.map(row => {
    const high = Math.max(...paired.map(i => row[i] ?? 0))
    return paired.filter(i => row[i] === high).map(i => phrases[i])
  })
  let summary = 'Enter both dated sources and the common month, then confirm the scope.'
  if (!valid) summary = 'Use nonnegative whole numbers. Leave unavailable estimates blank.'
  else if (invalidTime) summary = 'Use whole minutes and stay within 15 minutes total.'
  else if (aligned && !ready) summary = 'You need at least two matched phrases to compare their order.'
  else if (ready) summary = leaders[0].join('|') === leaders[1].join('|')
    ? 'Both reports put the same phrase or tied group first.'
    : 'Different phrases lead. Check how each report groups searches before changing the page.'
  return { values, minutes, coverage, paired, ready, valid: valid && !invalidTime, summary, leaders: ready ? leaders : [] }
}

export function decisionRecord(sheet: Worksheet, example: boolean) {
  const result = compare(sheet)
  if (!result.valid) return null
  return {
    kind: example ? 'synthetic_exercise' : 'user_supplied_estimates',
    page: '/resources/seo-aeo', market: 'US', queryLanguage: 'en', month: sheet.month || null,
    scopeConfirmed: sheet.confirmed, baseline: sheet.baseline,
    reports: reports.map((provider, i) => ({
      provider, reference: sheet.sources[i].trim() || null, reviewMinutes: result.minutes[i],
      estimates: Object.fromEntries(phrases.map((phrase, j) => [phrase, result.values[i][j]])),
      decision: sheet.decisions[i], coverage: result.coverage[i],
      changesBaseline: [sheet.baseline, sheet.decisions[i]].includes('Undecided') ? null : sheet.baseline !== sheet.decisions[i],
    })),
    comparable: result.ready, matched: result.paired.map(i => phrases[i]), finding: result.summary,
    judgment: sheet.judgment, observationOrGap: sheet.evidence.trim() || null,
    acquisitionCost: null, paidRequests: 0, publicationAuthorized: false,
  }
}
