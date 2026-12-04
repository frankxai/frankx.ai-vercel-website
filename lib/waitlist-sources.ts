// Waitlist source tags.
//
// The free skill repos link to /waitlist?source=<tag>. The tag is the only way to tell
// which repo sent a signup, so it must reach the subscribe request instead of being
// dropped in favour of the hardcoded "/waitlist" surface. Unknown but well-formed tags
// are still recorded; known skill-repo tags also get repo-specific copy and the paid
// product that is the natural next step from that repo.

export interface SkillRepoSource {
  /** Short name of the free repo the visitor came from, in sentence case. */
  repoLabel: string
  repoUrl: string
  /** What the free repo gives them, used in the page intro. */
  freeValue: string
  /** Waitlist intent of the next paid product. Must exist in WAITLIST_INTENTS. */
  nextIntent: string
  nextName: string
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

/** Shape-checked source tag. It is written to a contact property, so it is never trusted. */
export function sanitizeSource(value: unknown): string {
  const source = typeof value === 'string' ? value.trim().toLowerCase() : ''
  return /^[a-z0-9][a-z0-9-]{0,59}$/.test(source) ? source : ''
}
