import { LiquidGlassImage } from '@/components/blog/LiquidGlassImage'
import { cn } from '@/lib/utils'

type HeroImageProps = {
  title: string
  subtitle?: string
  src?: string
  alt?: string
  priority?: boolean
  className?: string
  thumbnailHook?: string
  category?: string
}

export default function HeroImage({
  title,
  subtitle,
  src,
  alt,
  priority = true,
  className,
  thumbnailHook,
  category,
}: HeroImageProps) {
  if (src) {
    return (
      <div className="relative">
        <LiquidGlassImage
          src={src}
          alt={alt || title}
          caption={subtitle}
          priority={priority}
          className={cn(
            'shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)] ring-1 ring-white/[0.08]',
            className
          )}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-20 rounded-t-2xl md:rounded-t-3xl bg-gradient-to-b from-[#0a0a0b]/55 to-transparent"
        />
        {thumbnailHook ? (
          <div className="pointer-events-none absolute left-4 top-4 sm:left-6 sm:top-6 z-10 max-w-[min(28rem,calc(100%-2rem))] rounded-2xl border border-white/15 bg-[#0a0a0b]/90 px-4 py-3 backdrop-blur-xl shadow-2xl">
            {category && (
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-emerald-300">
                {category}
              </p>
            )}
            <p className="mt-1 text-sm sm:text-base font-semibold leading-snug tracking-tight text-white">
              {thumbnailHook}
            </p>
          </div>
        ) : category ? (
          <div className="pointer-events-none absolute left-4 top-4 sm:left-6 sm:top-6 z-10 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0a0a0b]/85 px-3 py-1 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-white/85">
              {category}
            </span>
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <div
      role="img"
      aria-label={alt || title}
      className={cn(
        'relative overflow-hidden rounded-3xl border border-white/[0.10] bg-[#0c0d10] px-8 py-12 text-white',
        className
      )}
    >
      <div
        className="absolute inset-0 opacity-60"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 18% 15%, rgba(16,185,129,0.16), transparent 52%), radial-gradient(circle at 85% 80%, rgba(6,182,212,0.10), transparent 48%)',
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.04]"
        aria-hidden="true"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />
      <div className="relative space-y-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-emerald-300/90">
          FrankX Dispatch
        </span>
        <p className="max-w-3xl font-display text-2xl font-semibold leading-tight tracking-tight text-white md:text-3xl">
          {title}
        </p>
        {subtitle && <p className="max-w-2xl text-sm leading-relaxed text-white/70">{subtitle}</p>}
      </div>
    </div>
  )
}
