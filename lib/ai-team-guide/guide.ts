const SITE = 'https://www.frankx.ai'

export const AI_TEAM_GUIDE = {
  title: 'Build your first AI team',
  path: '/guides/build-your-first-ai-team',
  file: '/downloads/build-your-first-ai-team.pdf',
  data: '/data/orchestrator-lab/test-2026-12-22.json',
} as const

export const guideUrl = (path: string) => `${SITE}${path}`

/** Medians and means from `letter.runs` in the data file. A test recomputes them. */
export const RESULTS = [
  { setup: 'A short request', clean: 0, seconds: 15, cost: '$0.024' },
  { setup: 'The same job with a brief', clean: 4, seconds: 15, cost: '$0.025' },
  { setup: 'The brief and six agents', clean: 4, seconds: 55, cost: '$0.13' },
]
