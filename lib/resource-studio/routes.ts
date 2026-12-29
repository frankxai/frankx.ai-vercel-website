/**
 * One record per page: where it lives during the experiment and where it lives for good.
 *
 * The content has one permanent home, frankx.ai. The experiment host is never indexed, and it does
 * not declare a canonical URL, because those pages do not exist on frankx.ai yet and a canonical
 * pointing at a 404 is ignored at best. After integration the host only redirects.
 */

export const CANONICAL_ORIGIN = 'https://www.frankx.ai'

export type PageId = 'home' | 'commitment-check' | 'where-to-run' | 'strategy' | 'mentorship' | 'experience'
export type Host = 'experiment' | 'frankx'

export type Page = {
  id: PageId
  /** Path on the experiment host. */
  path: string
  /** Permanent path on frankx.ai. */
  canonical: string
  /** `existing` URLs keep their history: replace the content in place, never the URL. */
  onFrankx: 'existing' | 'new'
  nav: string
  title: string
  description: string
}

export const PAGES: readonly Page[] = [
  {
    id: 'home',
    path: '/',
    canonical: '/resources',
    onFrankx: 'existing',
    nav: 'All resources',
    title: 'Resources: free tools for AI decisions',
    description: 'See when an AI build pays for itself, check an AI draft against your notes and decide where a model may run. Free tools and workbooks, no email.',
  },
  {
    id: 'commitment-check',
    path: '/commitment-check',
    canonical: '/resources/commitment-check',
    onFrankx: 'new',
    nav: 'Commitment check',
    title: 'Commitment check: test an AI follow-up against your notes',
    description: 'Paste meeting notes and an AI-written follow-up. See which owners and dates match the notes, and which ones to check before you send.',
  },
  {
    id: 'where-to-run',
    path: '/where-to-run',
    canonical: '/resources/where-to-run',
    onFrankx: 'new',
    nav: 'Where to run it',
    title: 'Where to run it: hosted API, your cloud or your own hardware',
    description: 'Answer four questions and add your own prices. See which options your limits rule out, compare an API with running it yourself, and take away a memo.',
  },
  {
    id: 'strategy',
    path: '/advisory',
    canonical: '/advisory',
    onFrankx: 'new',
    nav: 'Private AI Strategy',
    title: 'Private AI strategy session with Frank Riemer',
    description: 'A 45-minute session on one AI decision. You get a recommendation in writing, your numbers worked out and one reply after your own test.',
  },
  {
    id: 'mentorship',
    path: '/mentorship',
    canonical: '/mentorship',
    onFrankx: 'new',
    nav: 'Applied AI Mentorship',
    title: 'Applied AI mentorship with Frank Riemer',
    description: 'A 45-minute session for engineers and architects moving into applied AI. You get a 30-day plan in writing, a project to finish and one reply on what you made.',
  },
  {
    id: 'experience',
    path: '/experience',
    canonical: '/advisory/experience',
    onFrankx: 'new',
    nav: 'Experience and sources',
    title: 'Frank Riemer’s enterprise AI experience, with sources',
    description: 'Each role with the public source behind it, whose word it is, and what it does not show.',
  },
]

/** Tools with their own pages on frankx.ai. The experiment host does not carry them. */
export const FRANKX_TOOLS = [
  { label: 'Career navigator', path: '/resources/career-navigator', line: 'Seven questions, then a 30-day plan with one portfolio project to finish.', cover: '/images/resources/career-navigator-cover.png' },
  { label: 'Architecture review', path: '/resources/architecture-review', line: 'Check nine areas of an agent design and get the gaps in the order to close them.', cover: '/images/resources/architecture-review-cover.png' },
] as const

/** Pages under /resources that already exist on frankx.ai and stay where they are. */
export const EXISTING_RESOURCES = [
  { label: 'Builder stack', path: '/resources/builder-stack' },
  { label: 'SEO and AEO playbooks', path: '/resources/seo-aeo' },
  { label: 'Skills', path: '/resources/skills' },
  { label: 'Templates', path: '/resources/templates' },
] as const

export const pageById = (id: PageId): Page => {
  const page = PAGES.find((p) => p.id === id)
  if (!page) throw new Error(`Unknown page: ${id}`)
  return page
}

export const hrefFor = (id: PageId, host: Host): string => (host === 'frankx' ? pageById(id).canonical : pageById(id).path)

export function headFor(id: PageId, host: Host): { robots: string; canonical: string | null } {
  return host === 'frankx'
    ? { robots: 'index, follow', canonical: `${CANONICAL_ORIGIN}${pageById(id).canonical}` }
    : { robots: 'noindex, nofollow, noarchive', canonical: null }
}

/** Where a request to the retired experiment host goes. Unknown paths go to the resources page. */
export function retiredRedirect(pathname: string): string {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  const page = PAGES.find((p) => p.path === path)
  return `${CANONICAL_ORIGIN}${(page ?? pageById('home')).canonical}`
}
