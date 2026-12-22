/**
 * What the public ACOS repository contains. Every page that states a count or
 * the license reads it from here.
 *
 * Source: `node scripts/verify-public-surface.mjs` in frankxai/agentic-creator-os,
 * version 15.0.0. Run it again and update the date when the numbers change.
 * Agent counts are left out on purpose: public copy does not state them.
 */
export const ACOS_REPO = 'https://github.com/frankxai/agentic-creator-os'

export const ACOS_SURFACE = {
  skills: 182,
  commands: 85,
  hooks: 9,
  license: 'Apache-2.0',
  countedOn: '22 December 2026',
} as const
