import type { SVGProps } from 'react'

// The homepage repeats the same arrows dozens of times. Inlining the full
// Lucide path for each one cost ~360 bytes per arrow in the server HTML; a
// <use> reference to one shared symbol costs about a third of that. The
// geometry and stroke attributes match lucide-react's ArrowRight and
// ArrowUpRight so the rendered icons are identical.

const ARROW_RIGHT_ID = 'home-icon-arrow-right'
const ARROW_UP_RIGHT_ID = 'home-icon-arrow-up-right'

export function HomeIconSprite() {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute h-0 w-0 overflow-hidden">
      <defs>
        <symbol
          id={ARROW_RIGHT_ID}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </symbol>
        <symbol
          id={ARROW_UP_RIGHT_ID}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7 7h10v10" />
          <path d="M7 17 17 7" />
        </symbol>
      </defs>
    </svg>
  )
}

type IconProps = Omit<SVGProps<SVGSVGElement>, 'children'>

export function ArrowRight(props: IconProps) {
  return (
    <svg aria-hidden="true" focusable="false" {...props}>
      <use href={`#${ARROW_RIGHT_ID}`} />
    </svg>
  )
}

export function ArrowUpRight(props: IconProps) {
  return (
    <svg aria-hidden="true" focusable="false" {...props}>
      <use href={`#${ARROW_UP_RIGHT_ID}`} />
    </svg>
  )
}
