'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Calendar, Clock, ArrowUpRight } from 'lucide-react'

import type { BlogPost } from '@/lib/blog'
import { cn } from '@/lib/utils'
import { useMouseGlow } from '@/lib/hooks/useMouseGlow'

// Emerald glow RGB for blog cards
const GLOW_RGB = '16, 185, 129'

interface BlogCardProps {
  post: BlogPost
  featured?: boolean
  className?: string
}

export default function BlogCard({ post, featured = false, className }: BlogCardProps) {
  const [imgError, setImgError] = useState(false)
  const showImage = post.image && !imgError

  const { cardRef, glowRef, handlers } = useMouseGlow<HTMLAnchorElement>({
    rgb: GLOW_RGB,
    radius: 600,
    opacity: 0.15,
  })

  return (
    <Link
      href={`/blog/${post.slug}`}
      ref={cardRef}
      onPointerMove={handlers.onPointerMove}
      onPointerLeave={handlers.onPointerLeave}
      onTouchMove={handlers.onTouchMove}
      onTouchEnd={handlers.onTouchEnd}
      className={cn(
        // Liquid glass base
        'group relative block overflow-hidden rounded-3xl',
        'border border-white/[0.08]',
        'bg-white/[0.03] [backdrop-filter:blur(24px)_saturate(150%)]',
        '[box-shadow:0_8px_32px_-8px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.06)]',
        // Transitions
        'motion-safe:transition-[transform,border-color,box-shadow] motion-safe:duration-300',
        // Hover: lift + deeper shadow + emerald tint
        'hover:border-white/[0.18]',
        'motion-safe:hover:-translate-y-1',
        'hover:[box-shadow:0_24px_64px_-12px_rgba(0,0,0,0.65),0_0_0_1px_rgba(16,185,129,0.10),inset_0_1px_0_rgba(255,255,255,0.10)]',
        // Accessibility
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300',
        featured && 'md:col-span-2 lg:col-span-3',
        className
      )}
    >
      {/* Specular top-edge highlight */}
      <div className="pointer-events-none absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent z-10" />

      {/* Cursor-following radial glow */}
      <div
        ref={glowRef}
        className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-300 z-10"
      />

      {/* Top-edge ambient hover glow */}
      <div
        className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10"
        style={{ background: `radial-gradient(ellipse at 50% 0%, rgba(${GLOW_RGB}, 0.08), transparent 65%)` }}
      />

      {showImage && (
        <div className="relative aspect-video overflow-hidden bg-white/[0.02]">
          <Image
            src={post.image!}
            alt=""
            fill
            className="object-contain"
            sizes={featured ? '(max-width: 1023px) 100vw, 540px' : '(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 360px'}
            onError={() => setImgError(true)}
          />
        </div>
      )}

      <div className="relative z-20 p-5 sm:p-6">
        <div className="mb-3 flex items-center justify-between gap-3 text-sm text-emerald-200">
          <span>{featured ? 'Featured · ' : ''}{post.category || 'Article'}</span>
          <ArrowUpRight aria-hidden="true" className="h-5 w-5 shrink-0" />
        </div>
        {post.thumbnailHook && post.thumbnailHook !== post.title && (
          <p className="mb-2 text-base font-medium text-white/80">{post.thumbnailHook}</p>
        )}
        <h2
          className={cn(
            'font-semibold text-white mb-3 leading-tight group-hover:text-emerald-50 transition-colors duration-300',
            featured ? 'text-2xl md:text-3xl' : 'text-lg md:text-xl'
          )}
        >
          {post.title}
        </h2>

        <p
          className={cn(
            'text-white/75 leading-relaxed mb-4 group-hover:text-white/85 transition-colors duration-300',
            'text-base line-clamp-3'
          )}
        >
          {post.description}
        </p>

        <div className="flex flex-wrap items-center gap-4 text-xs text-white/75 group-hover:text-white/85 transition-colors duration-300">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            {new Date(post.date).toLocaleDateString('en-US', {
              timeZone: 'UTC',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            {post.readingTime}
          </span>
        </div>

        {(featured || !showImage) && post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/[0.05]">
            {post.tags.slice(0, featured ? 5 : 3).map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-full text-xs text-white/75 bg-white/[0.04] border border-white/[0.06] group-hover:bg-white/[0.08] group-hover:text-white/85 transition-colors duration-300"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  )
}
