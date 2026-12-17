import type { Answers } from './score.ts'

/**
 * Fictional sample used by the report specimen and tests.
 * "Noordlicht Studio": a 14-person brand and web studio. Not a client.
 */
export const SAMPLE_ORG = { name: 'Noordlicht Studio', size: 'team' as const, people: 14, fictional: true }

export const SAMPLE_ANSWERS: Answers = {
  'web-discovery': { score: 3, evidence: 'observed' },
  'web-structure': { score: 4, evidence: 'observed' },
  'web-action': { score: 1, evidence: 'observed' },
  'web-safety': { score: 4, evidence: 'observed' },
  'ops-workflow': { score: 3, evidence: 'stated' },
  'ops-data': { score: 2, evidence: 'stated' },
  'ops-approval': { score: 1, evidence: 'stated' },
  'ops-review': { score: 2, evidence: 'stated' },
  'bm-unit-cost': { score: 1, evidence: 'stated' },
  'bm-offer': { score: 2, evidence: 'stated' },
  'bm-distribution': { score: 1, evidence: 'stated' },
  'bm-asset': { score: 3, evidence: 'stated' },
  'wf-communication': { score: 3, evidence: 'stated' },
  'wf-collaboration': { score: 2, evidence: 'stated' },
  'wf-creation': { score: 4, evidence: 'stated' },
  'wf-learning': { score: 3, evidence: 'stated' },
  'ld-owner': { score: 2, evidence: 'stated' },
  'ld-rules': { score: 1, evidence: 'stated' },
  'ld-investment': { score: 1, evidence: 'unknown' },
  'ld-review': { score: 2, evidence: 'stated' },
}
