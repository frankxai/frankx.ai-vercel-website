import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react'

import { EmailSignup } from '@/components/email-signup'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import JsonLd from '@/components/seo/JsonLd'
import {
  absoluteUrl,
  galleryCollections,
  getCollectionItems,
  imageObjectSchema,
  type GalleryItem,
} from '@/lib/gallery/catalog'
import { contentLicense } from '@/lib/seo'

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
}

export default function GalleryImagePage({ item }: { item: GalleryItem }) {
  const collection = galleryCollections[item.collection]
  const siblings = getCollectionItems(item.collection)
  const index = siblings.findIndex((s) => s.slug === item.slug)
  const prev = index > 0 ? siblings[index - 1] : siblings[siblings.length - 1]
  const next = index < siblings.length - 1 ? siblings[index + 1] : siblings[0]
  const more = siblings
    .filter((s) => s.slug !== item.slug)
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, 6)

  const pageUrl = absoluteUrl(item.href)
  const shareText = `${item.title}, from the FrankX gallery`
  const shareLinks = [
    {
      label: 'Share on X',
      href: `https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(pageUrl)}`,
    },
    {
      label: 'Share on LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(pageUrl)}`,
    },
    {
      label: 'Pin it',
      href: `https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(pageUrl)}&media=${encodeURIComponent(absoluteUrl(item.src))}&description=${encodeURIComponent(shareText)}`,
    },
  ]

  const details: { label: string; value: string }[] = [
    { label: 'Collection', value: collection.title },
    { label: 'Category', value: item.category },
    { label: 'Model', value: item.model },
    ...(item.style ? [{ label: 'Style', value: item.style }] : []),
    { label: 'Size', value: `${item.width} × ${item.height}` },
    { label: 'Created', value: formatDate(item.createdAt) },
  ]

  return (
    <main className="min-h-screen bg-[#0a0a0b] text-white">
      <link rel="license" href={contentLicense.url} />
      <JsonLd type="ImageObject" data={imageObjectSchema(item)} id={`gallery-image-${item.collection}-${item.slug}`} />

      <div className="mx-auto max-w-6xl px-4 pb-24 pt-24 sm:px-6">
        <Breadcrumbs
          items={[
            { label: 'Gallery', href: '/gallery' },
            { label: collection.title, href: collection.href },
            { label: item.title, href: item.href },
          ]}
        />

        <figure className="overflow-hidden rounded-[2rem] border border-white/[0.08] bg-white/[0.02]">
          <Image
            src={item.src}
            alt={item.alt}
            width={item.width}
            height={item.height}
            priority
            sizes="(max-width: 1200px) 100vw, 1152px"
            className="mx-auto h-auto max-h-[78vh] w-auto max-w-full object-contain"
          />
        </figure>

        <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            <p className="text-[11px] tracking-[0.25em] text-white/60">{collection.title}</p>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {item.title}
            </h1>

            {item.relatedPost && (
              <Link
                href={item.relatedPost.href}
                className="mt-5 inline-flex items-center gap-2 text-sm text-emerald-400 transition-colors hover:text-emerald-300"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                Read the article: {item.relatedPost.title}
              </Link>
            )}

            {item.prompt && (
              <section className="mt-10" aria-labelledby="prompt-heading">
                <h2 id="prompt-heading" className="text-sm font-medium text-white/70">
                  Prompt
                </h2>
                <p className="mt-3 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-5 font-mono text-sm leading-relaxed text-white/70">
                  {item.prompt}
                </p>
              </section>
            )}

            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
              {details.map((d) => (
                <div key={d.label}>
                  <dt className="text-xs text-white/40">{d.label}</dt>
                  <dd className="mt-1 text-sm text-white/80 tabular-nums">{d.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-10 flex flex-wrap gap-2">
              {shareLinks.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/70 transition-colors hover:border-white/25 hover:text-white"
                >
                  {s.label}
                </a>
              ))}
            </div>
            <p className="mt-4 text-xs text-white/40">
              {contentLicense.notice} See{' '}
              <Link href="/licensing" className="underline underline-offset-2 hover:text-white/70">
                licensing
              </Link>
              .
            </p>
          </div>

          <aside className="h-fit rounded-[2rem] border border-white/[0.06] bg-white/[0.03] p-6 backdrop-blur-sm">
            <h2 className="font-display text-lg font-semibold text-white">New collections by email</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/60">
              One note when a new gallery collection goes live, with the prompts behind it.
            </p>
            <EmailSignup
              listType="newsletter"
              source={`gallery-${item.collection}-${item.slug}`}
              compact
              placeholder="you@example.com"
              buttonText="Join the list"
              className="mt-5"
            />
          </aside>
        </div>

        <nav aria-label="More images" className="mt-16 flex items-center justify-between gap-4 border-t border-white/[0.06] pt-8 text-sm">
          <Link href={prev.href} className="group inline-flex min-w-0 items-center gap-2 text-white/60 hover:text-white">
            <ArrowLeft className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
            <span className="truncate">{prev.title}</span>
          </Link>
          <Link href={next.href} className="group inline-flex min-w-0 items-center gap-2 text-right text-white/60 hover:text-white">
            <span className="truncate">{next.title}</span>
            <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </nav>

        {more.length > 0 && (
          <section className="mt-14" aria-labelledby="more-heading">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="more-heading" className="font-display text-xl font-semibold text-white">
                More from {collection.title.toLowerCase()}
              </h2>
              <Link href={collection.href} className="text-sm text-white/50 hover:text-white">
                View collection
              </Link>
            </div>
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {more.map((m) => (
                <li key={m.slug}>
                  <Link
                    href={m.href}
                    className="group block overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.02] transition-colors hover:border-white/20"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <Image
                        src={m.src}
                        alt={m.alt}
                        fill
                        sizes="(max-width: 640px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                    </div>
                    <p className="truncate px-3 py-2.5 text-sm text-white/70 group-hover:text-white">{m.title}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  )
}
