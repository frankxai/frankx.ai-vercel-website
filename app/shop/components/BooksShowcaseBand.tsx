import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, BookOpen } from 'lucide-react'
import { getBookCollection } from '@/app/books/lib/book-collections'
import type { BookConfig } from '@/app/books/types'

interface BooksShowcaseBandProps {
  books: BookConfig[]
}

export default function BooksShowcaseBand({ books }: BooksShowcaseBandProps) {
  return (
    <section
      id="books-showcase"
      aria-labelledby="books-showcase-heading"
      className="border-y border-white/[0.07] bg-[#101214]"
    >
      <div className="mx-auto max-w-7xl px-6 py-16">
        {/* Section Header */}
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#c9b69a]">
              Books &amp; Family Library
            </p>
            <h2
              id="books-showcase-heading"
              className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[#f3efe7] sm:text-3xl"
            >
              Read six featured books and the family shelf online
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#c3beb5]">
              Every available chapter at /books opens free in the browser, alongside illustrated English and German storybooks for families.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/books"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#e8dcc5] px-5 py-2.5 text-xs font-semibold text-[#191b1c] transition-colors hover:bg-[#f2e8d4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8dcc5]"
            >
              <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Browse all books</span>
            </Link>
            <Link
              href="/books/family"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#e8dcc5]/30 bg-white/[0.03] px-5 py-2.5 text-xs font-medium text-[#e8dcc5] transition-colors hover:border-[#e8dcc5]/60 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8dcc5]"
            >
              <span>Family library (EN / DE)</span>
              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Reading Room & Family Bridge Banner */}
        <div className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Link
            href="/books"
            className="group relative overflow-hidden rounded-2xl border border-white/[0.09] bg-[#16191c] lg:col-span-7 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8dcc5]"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden sm:aspect-[21/10]">
              <Image
                src="/images/books/reading-room-nilo-brio-v1.webp"
                alt="Nilo and Brio reading a clothbound book together under a brass lamp in a night library"
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101214] via-[#101214]/45 to-transparent" />
            </div>
            <div className="relative p-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#c9b69a]">
                FrankX Reading Room
              </p>
              <h3 className="mt-1 font-display text-xl font-semibold text-[#f3efe7]">
                Essays, fables, poetry, and Arcanea fiction
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#c3beb5]">
                Selected titles also carry direct PDF editions with zero email gate.
              </p>
            </div>
          </Link>

          <Link
            href="/books/family"
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-amber-200/20 bg-[#181612] p-6 lg:col-span-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
          >
            <div className="relative mb-5 aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/[0.08]">
              <Image
                src="/images/books/family/david/cover.webp"
                alt="Illustrated cover for David's bilingual family storybook"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover object-[50%_35%] transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#181612]/90 via-transparent to-transparent" />
              <span className="absolute top-3 right-3 rounded-full border border-amber-200/30 bg-[#181612]/85 px-2.5 py-0.5 text-[11px] font-medium text-amber-200">
                EN · DE
              </span>
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-amber-200/80">
                Family storybooks
              </p>
              <h3 className="mt-1 font-display text-xl font-semibold text-[#f3efe7]">
                Four illustrated worlds for children and parents
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#c3beb5]">
                Read David&apos;s story online now in English or German alongside upcoming family chapters.
              </p>
              <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#e8dcc5] group-hover:underline">
                Open family library
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        </div>

        {/* 6-Book Showcase Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => {
            const publishedCount = book.chapters.filter((ch) => ch.published).length
            const collection = getBookCollection(book)
            return (
              <Link
                key={book.slug}
                href={`/books/${book.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#141619] p-5 transition-[border-color,background-color] duration-200 hover:border-[#e8dcc5]/35 hover:bg-[#181b1f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8dcc5] motion-reduce:transition-none"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2 font-mono text-[11px] text-[#c9b69a]">
                    <span>{collection}</span>
                    <span className="text-white/50">
                      {book.status === 'published' ? 'Published' : 'In progress'}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#f3efe7] group-hover:underline">
                    {book.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#c5c0b7]">{book.subtitle}</p>
                  <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#a8a39a]">
                    {book.description}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3 text-xs text-[#e8dcc5]">
                  <span>{publishedCount} chapters free online</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
                  />
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
