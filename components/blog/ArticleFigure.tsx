import Image from 'next/image'
import visuals from '@/data/editorial-visuals.json'
import { LiquidGlassImage } from './LiquidGlassImage'

/** Registry-backed figure: every asset keeps its caption and provenance. */
export function ArticleFigure({ id }: { id: keyof typeof visuals }) {
  const visual = visuals[id]
  if (!visual) throw new Error(`Unknown editorial visual: ${id}`)
  return <LiquidGlassImage {...visual} />
}

/** Switch between native captures of the same app state at each viewport. */
export function BrowserCapture({
  desktop, mobile, alt, children,
}: {
  desktop: { src: string; width: number; height: number }
  mobile: { src: string; width: number; height: number }
  alt: string
  children: React.ReactNode
}) {
  return (
    <figure className="my-8 overflow-hidden rounded-xl border border-white/15 bg-[#101015]">
      <picture>
        <source media="(max-width: 600px)" srcSet={mobile.src} width={mobile.width} height={mobile.height} />
        <Image {...desktop} alt={alt} unoptimized className="m-0 block h-auto w-full" />
      </picture>
      <figcaption className="m-0 border-t border-white/15 px-5 py-4 text-sm text-white/80">
        {children}
      </figcaption>
    </figure>
  )
}
