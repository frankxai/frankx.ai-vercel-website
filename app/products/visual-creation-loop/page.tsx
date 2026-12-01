import Image from 'next/image'
import Script from 'next/script'
import { notFound } from 'next/navigation'

import { TrackedLink } from '@/components/analytics/TrackedLink'
import OfferStack from '@/components/products/OfferStack'
import products from '@/data/products.json'
import { waitlistBonuses } from '@/lib/products/waitlist-public'
import { comingSoonProductStructuredData, createMetadata, siteConfig } from '@/lib/seo'
import type { ProductRecord } from '@/types/products'

const product = products.find((entry) => entry.id === 'visual-creation-loop') as ProductRecord | undefined
const cover = '/images/blog/black-friday-2026/black-friday-2026-cinema-header.webp'
const caseStudy = '/blog/black-friday-2026-higgsfield-elevenlabs-ai-stack#same-brief-four-image-engines'
const guide = '/guides/reference-to-campaign'
const linkFocus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300'

export const metadata = createMetadata({
  title: 'Visual Creation Loop',
  description: 'Compare four treatments of a FrankX cover, use the free campaign brief, and explore the planned visual art-direction kit.',
  path: '/products/visual-creation-loop',
  image: '/images/blog/black-friday-2026/black-friday-2026-cinema-og.jpg',
  keywords: ['visual creation loop', 'art direction', 'campaign brief', 'image generation', 'brand visuals'],
})

export default function VisualCreationLoopPage() {
  if (!product) notFound()

  const productId = product.analyticsId ?? product.id
  const waitlist = `/waitlist?intent=${productId}`
  const structuredData = comingSoonProductStructuredData(
    product.name, product.promise, new URL(cover, siteConfig.url).href,
  )

  return (
    <main className="min-h-screen bg-[#0a0a0b] text-white">
      <section aria-labelledby="visual-loop-title" className="border-b border-white/15">
        <div className="mx-auto grid max-w-7xl items-center gap-6 px-5 pb-10 pt-24 sm:px-8 sm:pb-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-x-12 lg:gap-y-4 lg:py-28">
          <div className="min-w-0 lg:self-end">
            <p className="font-mono text-xs tracking-wide text-emerald-300">Art direction by Frank Riemer</p>
            <h1 id="visual-loop-title" className="mt-4 max-w-[12ch] text-5xl font-semibold leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">{product.name}</h1>
          </div>
          <figure className="min-w-0 lg:col-start-2 lg:row-start-1 lg:row-span-2">
            <Image src={cover} alt="Frank Omega stands between a film camera and a studio microphone, with an Amsterdam canal outside the window." width={2400} height={1350} sizes="(min-width: 1280px) 700px, (min-width: 1024px) 56vw, 100vw" loading="eager" className="h-auto w-full rounded-sm" />
            <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 border-t border-white/20 pt-2 text-sm text-zinc-300">
              <span>Selected cover, November 2026</span>
              <TrackedLink href={caseStudy} eventName="product_cta_click" eventProperties={{ productId, location: 'screen-test', target: 'case-study', href: caseStudy }} className={`inline-flex min-h-11 items-center text-zinc-100 underline decoration-zinc-500 underline-offset-4 hover:decoration-white ${linkFocus}`}>
                Compare the four treatments
              </TrackedLink>
            </figcaption>
          </figure>
          <div className="min-w-0 lg:col-start-1 lg:row-start-2 lg:self-start">
            <p className="max-w-prose text-lg leading-relaxed text-zinc-200">I kept the character and type fixed across four treatments of this cover. In the frame I chose, the camera and microphone face each other. The canal window gives the stage depth.</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1">
              <TrackedLink href={guide} eventName="product_cta_click" eventProperties={{ productId, location: 'hero', target: 'guide', href: guide }} className={`inline-flex min-h-11 items-center rounded-md bg-emerald-200 px-4 font-semibold text-zinc-950 hover:bg-emerald-100 ${linkFocus}`}>
                Use the free campaign brief
              </TrackedLink>
              <TrackedLink href={waitlist} eventName="product_cta_click" eventProperties={{ productId, location: 'hero', target: 'primary', href: waitlist, label: 'join-waitlist' }} ctaClick={{ cta: 'visual-creation-loop-primary', location: 'product-hero' }} className={`inline-flex min-h-11 items-center text-sm text-zinc-100 underline decoration-zinc-500 underline-offset-4 hover:decoration-white ${linkFocus}`}>
                Join the kit waitlist
              </TrackedLink>
            </div>
            <p className="mt-3 max-w-prose text-sm leading-relaxed text-zinc-300">The brief is available now. The full kit is coming soon.</p>
          </div>
        </div>
      </section>
      <OfferStack productId={productId} modules={product.modules} bonuses={waitlistBonuses(product.bonuses)} />
      <Script id="product-structured-data" type="application/ld+json">
        {JSON.stringify(structuredData)}
      </Script>
    </main>
  )
}
