import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { EmailSignup } from '@/components/email-signup'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import JsonLd from '@/components/seo/JsonLd'
import {
  absoluteUrl,
  galleryCollections,
  getCollectionItems,
  type GalleryCollectionId,
} from '@/lib/gallery/catalog'
import { contentLicense } from '@/lib/seo'

/**
 * One collection: a lead image, then every image linking to its own page. Used by
 * collections whose items live in lib/gallery/originals.ts. A collection with no
 * published image returns 404 rather than an empty page.
 */
export default function GalleryCollectionPage({ id }: { id: GalleryCollectionId }) {
  const collection = galleryCollections[id]
  const items = getCollectionItems(id)
  if (items.length === 0) notFound()

  const lead = items.find((item) => item.featured) ?? items[0]
  const rest = items.filter((item) => item.slug !== lead.slug)

  const schema = {
    name: collection.title,
    url: absoluteUrl(collection.href),
    description: collection.description,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: absoluteUrl(item.href),
        item: {
          '@type': 'ImageObject',
          name: item.title,
          contentUrl: absoluteUrl(item.src),
          url: absoluteUrl(item.href),
          width: item.width,
          height: item.height,
        },
      })),
    },
  }

  return (
    <main className="min-h-screen bg-[#0a0a0b] text-white">
      <JsonLd type="CollectionPage" data={schema} id={`gallery-collection-${id}`} />

      <div className="mx-auto max-w-6xl px-4 pb-24 pt-24 sm:px-6">
        <Breadcrumbs
          items={[
            { label: 'Gallery', href: '/gallery' },
            { label: collection.title, href: collection.href },
          ]}
        />

        <header className="max-w-2xl">
          <p className="text-[11px] tracking-[0.25em] text-white/60">{items.length} images</p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            {collection.title}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-white/60">{collection.description}</p>
        </header>

        <Link
          href={lead.href}
          className="group mt-12 block overflow-hidden rounded-[2rem] border border-white/[0.08] bg-white/[0.02]"
        >
          <div className="relative overflow-hidden" style={{ aspectRatio: `${lead.width} / ${lead.height}` }}>
            <Image
              src={lead.src}
              alt={lead.alt}
              fill
              priority
              sizes="(max-width: 1200px) 100vw, 1152px"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          </div>
          <div className="flex items-baseline justify-between gap-4 px-6 py-5">
            <p className="font-display text-xl font-semibold text-white">{lead.title}</p>
            <span className="text-sm text-white/50 group-hover:text-white">View image and prompt</span>
          </div>
        </Link>

        <ul className="mt-6 grid gap-6 sm:grid-cols-2">
          {rest.map((item, i) => (
            // An odd last image takes the full row instead of leaving a gap.
            <li key={item.slug} className={rest.length % 2 === 1 && i === rest.length - 1 ? 'sm:col-span-2' : undefined}>
              <Link
                href={item.href}
                className="group block overflow-hidden rounded-[1.5rem] border border-white/[0.06] bg-white/[0.02] transition-colors hover:border-white/20"
              >
                <div className="relative overflow-hidden" style={{ aspectRatio: `${item.width} / ${item.height}` }}>
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes={rest.length % 2 === 1 && i === rest.length - 1 ? '(max-width: 1200px) 100vw, 1152px' : '(max-width: 640px) 100vw, 560px'}
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </div>
                <div className="px-5 py-4">
                  <p className="font-medium text-white/90 group-hover:text-white">{item.title}</p>
                  <p className="mt-1 text-sm text-white/45">{item.category}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <section className="mt-16 grid gap-8 rounded-[2rem] border border-white/[0.06] bg-white/[0.03] p-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">New collections by email</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/60">
              One note when a new gallery collection goes live, with the prompts behind it.
            </p>
          </div>
          <EmailSignup
            listType="newsletter"
            source={`gallery-${id}`}
            compact
            placeholder="you@example.com"
            buttonText="Join the list"
          />
        </section>

        <p className="mt-8 text-xs text-white/40">
          {contentLicense.notice} See{' '}
          <Link href="/licensing" className="underline underline-offset-2 hover:text-white/70">
            licensing
          </Link>
          .
        </p>
      </div>
    </main>
  )
}
