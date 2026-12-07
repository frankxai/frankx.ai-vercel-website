'use client'

import type { NewsletterStream } from '@/lib/newsletter'

export default function StreamCompare({
  streams,
}: {
  streams: NewsletterStream[]
}) {
  return (
    <section className="border-b border-[#202020] py-20">
      <div className="mx-auto max-w-5xl px-6">
        <div className="mb-10">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#909090]">
            Directory
          </p>
          <h2 className="mt-2 text-2xl font-medium tracking-[-0.02em] text-[#ededed] sm:text-3xl">
            Publication schedule at a glance
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr className="border-b border-[#343434]">
                <th className="py-3.5 pr-4 text-left font-mono text-[11px] uppercase tracking-[0.16em] text-[#909090]">
                  Publication
                </th>
                <th className="px-4 py-3.5 text-left font-mono text-[11px] uppercase tracking-[0.16em] text-[#909090]">
                  Cadence
                </th>
                <th className="px-4 py-3.5 text-left font-mono text-[11px] uppercase tracking-[0.16em] text-[#909090]">
                  Focus
                </th>
                <th className="px-4 py-3.5 text-left font-mono text-[11px] uppercase tracking-[0.16em] text-[#909090]">
                  Register
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#202020]">
              {streams.map((stream) => (
                <tr key={stream.id} className="transition-colors hover:bg-[#0e0e0e]">
                  <td className="py-4 pr-4">
                    <a
                      href={`#${stream.id}`}
                      className="text-sm font-medium text-[#ededed] hover:underline"
                    >
                      {stream.name}
                    </a>
                  </td>
                  <td className="px-4 py-4 font-mono text-xs text-[#909090]">
                    {stream.cadence}
                  </td>
                  <td className="px-4 py-4 text-sm text-[#a9a9a9]">
                    {stream.audience}
                  </td>
                  <td className="px-4 py-4 text-sm text-[#606060]">
                    {stream.voice}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
