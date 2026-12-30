'use client'

import { useEffect, useRef } from 'react'

import { attachMenuBehavior } from './behavior.js'
import { renderExploreWithAI, type ExploreOptions } from './core.js'
import { STYLES } from './styles.js'

/**
 * Server-rendered links with a small client enhancement for closing menus.
 * Every value in the HTML string is escaped in core.js.
 */
export function ExploreWithAI(props: ExploreOptions) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => (ref.current ? attachMenuBehavior(ref.current) : undefined), [])

  return (
    <div
      ref={ref}
      style={{ width: '100%' }}
      dangerouslySetInnerHTML={{ __html: `<style>${STYLES}</style>${renderExploreWithAI(props)}` }}
    />
  )
}
