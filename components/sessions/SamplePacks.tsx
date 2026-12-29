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
      {packs.length > 1 ? (
        <fieldset className="mb-5">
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
      <PackSheet pack={pack} />
    </div>
  )
}

function PackSheet({ pack }: { pack: SamplePack }) {
  return (
    <article aria-label={`Example: ${pack.tab}`} className={PAPER}>
      <p className="text-sm text-[#4e5149]">Fictional example. This is not a customer.</p>
      <p className="mt-4 max-w-[65ch] text-base leading-7 text-[#3b3f37]">{pack.situation}</p>
      <h3 className="mt-6 text-balance font-display text-[clamp(1.5rem,2.4vw,2.125rem)] font-semibold leading-[1.15] tracking-[-0.02em]">
        “{pack.question}”
      </h3>
      <p className="mt-4 max-w-[62ch] text-lg leading-8">{pack.answer}</p>

      <div className="mt-9 grid gap-6 md:grid-cols-3">
        {pack.points.map((point) => (
          <div key={point.title} className="border-t border-[#171915]/20 pt-4">
            <h4 className="font-semibold leading-6">{point.title}</h4>
            <p className="mt-2 text-base leading-7 text-[#3b3f37]">{point.body}</p>
          </div>
        ))}
      </div>

      <h4 className="mt-10 text-sm font-semibold">{pack.tableTitle}</h4>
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
              <td className="block text-[#3b3f37] md:table-cell md:w-[37%] md:py-3 md:pr-6 md:align-top">{second}</td>
              <td className="block text-[#3b3f37] md:table-cell md:py-3 md:align-top">
                <span className="text-[#4e5149] md:hidden">{pack.tableHead[2]}: </span>
                {third}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <div className="rounded-3xl bg-[#e8e1d2] p-5 sm:p-6">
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
    </article>
  )
}
