import Link from 'next/link'
import { getVibeTool, readableDate, vibeStack } from '@/lib/vibe-coding-stack'

const checked = readableDate(vibeStack.checkedOn)

/** Names a source by its page, so two pages on one site do not read the same. */
function pageName(source: string) {
  const { hostname, pathname } = new URL(source)
  const page = pathname.split('/').filter(Boolean).pop()?.replace(/-/g, ' ')
  return `${hostname.replace('www.', '')}${page ? ` (${page})` : ''}`
}

/** The same facts in the same order on every tool guide: price, where things live, what breaks first. */
export default function ToolFacts({ id }: { id: string }) {
  const tool = getVibeTool(id)
  const step = vibeStack.rungs.findIndex((r) => r.id === tool.rung)
  const rung = vibeStack.rungs[step]
  const places = [
    ['Code', tool.code],
    ['Data', tool.data],
    ['Hosting', tool.hosting],
  ].filter(([, value]) => value !== 'None')
  return (
    <section aria-label={`${tool.name} at a glance`} className="my-10 overflow-hidden rounded-2xl border border-white/10 bg-[#0d1117]">
      <div className="grid gap-6 p-5 sm:grid-cols-2 sm:p-7">
        <div>
          <p className="text-sm text-white/60">{tool.maker}</p>
          <p className="mt-1 font-display text-xl font-semibold leading-7 text-white">{tool.job}</p>
        </div>
        <dl className="space-y-3 text-base">
          <div>
            <dt className="text-sm text-white/60">Paid</dt>
            <dd className="font-mono text-lg text-emerald-300">{tool.price}</dd>
          </div>
          <div>
            <dt className="text-sm text-white/60">Free</dt>
            <dd className="text-white/85">{tool.free}</dd>
          </div>
        </dl>
      </div>
      <dl className={`grid border-t border-white/10 ${places.length > 1 ? 'sm:grid-cols-3' : ''} sm:divide-x sm:divide-white/10`}>
        {places.map(([label, value]) => (
          <div key={label} className="border-b border-white/5 px-5 py-4 last:border-b-0 sm:border-b-0 sm:px-7">
            <dt className="text-sm text-white/60">{label}</dt>
            <dd className="mt-1 text-base leading-6 text-white/85">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="border-t border-white/10 px-5 py-4 text-base leading-7 text-white/85 sm:px-7">
        <span className="font-semibold text-white">Breaks first: </span>
        {tool.breaksFirst}
      </p>
      <p className="border-t border-white/10 px-5 py-4 text-sm leading-6 text-white/65 sm:px-7">
        Stage {step + 1} of 4, {rung.name}, in the{' '}
        <Link href={vibeStack.hub} className="text-emerald-300 underline underline-offset-4">vibe coding stack</Link>. Checked {checked} against{' '}
        {tool.sources.map((source, i) => (
          <span key={source}>
            {i > 0 ? (i === tool.sources.length - 1 ? ' and ' : ', ') : ''}
            <a href={source} className="text-white/80 underline underline-offset-4">{pageName(source)}</a>
          </span>
        ))}
        . No affiliate link.
      </p>
    </section>
  )
}
