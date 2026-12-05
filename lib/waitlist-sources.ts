// Waitlist source tags (folded in from #1398).
//
// The free skill repos link to /waitlist?source=<tag>. The tag is the only way to tell
// which repo sent a signup, so it must reach the subscribe request instead of being
// dropped in favour of the hardcoded "/waitlist" surface. Unknown but well-formed tags
// are still recorded; known skill-repo tags also get repo-specific copy and the paid
// product that is the natural next step from that repo.

export { sanitizeSource } from '@/lib/diagnostic/waitlist-intents'

export interface SkillRepoSource {
  /** Short name of the free repo the visitor came from, in sentence case. */
  repoLabel: string
  repoUrl: string
  /** What the free repo gives them, used in the page intro. */
  freeValue: string
  /** Waitlist intent of the next paid product. Must exist in WAITLIST_INTENTS. */
  nextIntent: string
  nextName: string
  /** From data/products.json `offer.primaryPriceDisplay`. */
  nextPrice: string
  nextPromise: string
  nextHref: string
}

export const SKILL_REPO_SOURCES: Record<string, SkillRepoSource> = {
  'motion-design-skills': {
    repoLabel: 'Motion design agent skills',
    repoUrl: 'https://github.com/frankxai/awesome-motion-design-agent-skills',
    freeValue: 'The free skills teach your agent how to plan and review motion.',
    nextIntent: 'visual-creation-loop',
    nextName: 'Visual Creation Loop',
    nextPrice: '$147',
    nextPromise:
      'Lock palette, camera geometry, negative constraints, and a 30-point visual QA rubric before you generate a frame.',
    nextHref: '/products/visual-creation-loop',
  },
}

/**
 * The skill repo a source tag names, or undefined. Own keys only: a well-formed tag such as
 * "constructor" must not resolve to an inherited Object property.
 */
export function skillRepoForSource(source: string): SkillRepoSource | undefined {
  return Object.prototype.hasOwnProperty.call(SKILL_REPO_SOURCES, source)
    ? SKILL_REPO_SOURCES[source]
    : undefined
}
