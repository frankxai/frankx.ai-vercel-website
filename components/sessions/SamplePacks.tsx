'use client'

import Link from 'next/link'
import { useState } from 'react'

import { PAPER, PAPER_LINK } from '@/components/resource-studio/styles'
import { trackEvent } from '@/lib/analytics'
import type { SamplePack } from '@/lib/sessions/sample-packs'

export function SamplePacks({ packs }: { packs: SamplePack[] }) {
  const [active, setActive] = useState(packs[0].id)
  const pack = packs.find((p) => p.id === active) ?? packs[0]
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-white sm:text-2xl">This is what you receive</h2>
        {packs.length > 1 ? (
        <fieldset>
          <legend className="sr-only">Choose an example</legend>
          <div className="flex flex-wrap gap-2">
            {packs.map((p) => (
              <label key={p.id} className="relative cursor-pointer">
                <input
                  type="radio"
                  name="sample-pack"
                  value={p.id}
                  checked={p.id === active}
                  onChange={() => {
                    setActive(p.id)
                    trackEvent('sample_pack_viewed', { offer: p.offer, pack: p.id })
                  }}
                  className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
                <span
                  className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white/85 transition-colors hover:border-white/35 peer-checked:border-white peer-checked:bg-white peer-checked:text-[#171915] peer-focus-visible:ring-2 peer-focus-visible:ring-[#e9d8b4] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-void motion-reduce:transition-none"
                >
                  {p.tab}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        ) : null}
      </div>
      <PackSheet pack={pack} />
    </div>
  )
}

function PackSheet({ pack }: { pack: SamplePack }) {
  return (
    <article aria-label={`Example: ${pack.tab}`} className={`${PAPER} shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)] lg:p-14`}>
      <div className="grid gap-x-14 gap-y-7 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div>
          <h3 className="text-balance font-display text-[clamp(1.5rem,2.6vw,2.125rem)] font-semibold leading-[1.12] tracking-[-0.03em]">
            “{pack.question}”
          </h3>
          <p className="mt-5 max-w-[56ch] text-lg leading-8">{pack.answer}</p>
        </div>
        <div className="border-t border-[#171915]/20 pt-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-1">
          <h4 className="text-sm font-semibold">Who asked</h4>
          <p className="mt-2 leading-7 text-[#3b3f37]">{pack.situation}</p>
          <p className="mt-3 text-sm leading-6 text-[#4e5149]">Invented example. No client is described.</p>
        </div>
      </div>

      <h4 className="mt-10 font-semibold">{pack.tableTitle}</h4>
      <table className="mt-2 block w-full text-left text-base leading-7 md:table">
        <thead className="hidden text-sm text-[#4e5149] md:table-header-group">
          <tr>
            {pack.tableHead.map((head) => (
              <th key={head} scope="col" className="border-b border-[#171915]/20 py-2 pr-6 font-medium">
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block md:table-row-group">
          {pack.table.map(([first, second, third]) => (
            <tr key={first} className="block border-b border-[#171915]/10 py-3 md:table-row md:py-0">
              <th scope="row" className="block font-semibold md:table-cell md:w-[26%] md:py-3 md:pr-6 md:align-top">
                {first}
              </th>
              <td className="block text-[#3b3f37] md:table-cell md:w-[37%] md:py-3 md:pr-6 md:align-top">
                <span className="text-[#4e5149] md:hidden">{pack.tableHead[1]}: </span>
                {second}
              </td>
              <td className="block text-[#3b3f37] md:table-cell md:py-3 md:align-top">
                <span className="text-[#4e5149] md:hidden">{pack.tableHead[2]}: </span>
                {third}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <details key={pack.id} className="group mt-9">
        <summary className="inline-flex min-h-12 cursor-pointer list-none items-center gap-2 rounded-full border border-[#171915]/30 px-6 text-sm font-semibold transition-colors hover:border-[#171915] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171915] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f3efe6] motion-reduce:transition-none [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">Read the full example</span>
          <span className="hidden group-open:inline">Show less</span>
        </summary>
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {pack.points.map((point) => (
          <div key={point.title} className="border-t border-[#171915]/20 pt-4">
            <h4 className="font-semibold leading-6">{point.title}</h4>
            <p className="mt-2 text-base leading-7 text-[#3b3f37]">{point.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <div className="self-start rounded-3xl bg-[#e8e1d2] p-5 sm:p-6">
          <h4 className="font-semibold">{pack.exercise.title}</h4>
          <p className="mt-2 text-base leading-7 text-[#3b3f37]">{pack.exercise.body}</p>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Read these</h4>
          <ul className="mt-1">
            {pack.resources.map((r) =>
              r.href.startsWith('/') ? (
                <li key={r.href}>
                  <Link href={r.href} className={`inline-block py-1.5 text-base leading-6 ${PAPER_LINK}`}>
                    {r.label}
                  </Link>
                </li>
              ) : (
                <li key={r.href}>
                  <a href={r.href} target="_blank" rel="noopener" className={`inline-block py-1.5 text-base leading-6 ${PAPER_LINK}`}>
                    {r.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ),
            )}
          </ul>
          <h4 className="mt-5 text-sm font-semibold">Leave out for now</h4>
          <p className="mt-1 text-base leading-7 text-[#3b3f37]">{pack.leaveOut}</p>
        </div>
      </div>
      </details>
    </article>
  )
}
