import type { ResolvedOffer } from './offers.ts'
import type { Blueprint } from './schema.ts'

export const WHO_LABEL = { person: 'You', software: 'Software', agent: 'Agent' } as const

/** The page as Markdown, for copy, download and the model's own context. */
export function blueprintText(blueprint: Blueprint, offer?: ResolvedOffer, siteUrl = '') {
  const lines = [
    `# ${blueprint.title}`,
    '',
    blueprint.outcome,
    '',
    '## How the work moves',
    '',
    ...blueprint.parts.map((part, i) => `${i + 1}. ${part.name} (${WHO_LABEL[part.who]}): ${part.job}`),
    '',
    '## Build this first',
    '',
    blueprint.first_build.scope,
    '',
    `Done when: ${blueprint.first_build.done_when}`,
    '',
    '## This week',
    '',
    ...blueprint.steps.map((step, i) => `${i + 1}. ${step}`),
    '',
    '## What could go wrong',
    '',
    `${blueprint.risk.what} ${blueprint.risk.guard}`,
    '',
    '## Leave out for now',
    '',
    blueprint.leave_out,
  ]
  if (blueprint.assumptions.length) {
    lines.push('', '## Assumed', '', ...blueprint.assumptions.map(item => `- ${item}`))
  }
  if (offer) {
    lines.push('', '## Next step', '', `${offer.title}: ${blueprint.next_step.why}`, new URL(offer.href, siteUrl).href)
    if (offer.disclosure) lines.push(offer.disclosure)
    lines.push('', 'Drafted by the AI Architect on frankx.ai. Check it before you build on it.')
  }
  return `${lines.join('\n')}\n`
}
