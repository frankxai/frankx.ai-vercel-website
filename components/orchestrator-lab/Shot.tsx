'use client'

import type { ReactElement } from 'react'
import { getImageProps } from 'next/image'

import { ScrollScene } from '@/components/motion'

/** A full-width photograph that drifts a little slower than the page. Without motion it is simply a photograph. */
export function Shot({ name, alt, className = '' }: { name: 'late' | 'canal'; alt: string; className?: string }): ReactElement {
  const { props: wide } = getImageProps({ src: `/images/orchestrator-lab/${name}-wide.webp`, alt: '', width: 2400, height: 1021, sizes: '100vw', quality: 75 })
  const { props: tall } = getImageProps({ src: `/images/orchestrator-lab/${name}-tall.webp`, alt: '', width: 1000, height: 1163, sizes: '100vw', quality: 75 })
  return (
    <ScrollScene
      start="top bottom"
      end="bottom top"
      className={`overflow-hidden ${className}`}
      timeline={(tl, root) => {
        tl.fromTo(root.querySelector('picture'), { yPercent: -5, scale: 1.12 }, { yPercent: 5, scale: 1.04, ease: 'none' })
      }}
    >
      <picture className="block h-full w-full">
        <source media="(min-width: 1024px)" srcSet={wide.srcSet} sizes={wide.sizes} />
        <img {...tall} alt={alt} width={1000} height={1163} loading="lazy" decoding="async" className="h-full w-full object-cover lg:object-[82%_50%]" />
      </picture>
    </ScrollScene>
  )
}
