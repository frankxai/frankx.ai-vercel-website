import Link from 'next/link'
import { getVibeTool, monthlyTools, vibeStack } from '@/lib/vibe-coding-stack'

const max = Math.max(...vibeStack.rungs.map((r) => monthlyTools(r.preset)))

/** Four stages on one rail. The reason to move up sits on the line between two stages. */
export default function StackLadder({ linkTools = true }: { linkTools?: boolean }) {
  return (
    <ol className="my-10 list-none p-0" aria-label="Four stages from a first prompt to several agents">
      {vibeStack.rungs.map((rung, index) => {
        const total = monthlyTools(rung.preset)
        const last = index === vibeStack.rungs.length - 1
        return (
          <li key={rung.id} className={`relative pl-12 sm:pl-16 ${last ? '' : 'pb-8'}`}>
            {!last ? (
              <span aria-hidden="true" className="absolute bottom-0 left-[15px] top-8 w-px bg-gradient-to-b from-emerald-400/60 to-cyan-400/25 sm:left-[19px]" />
            ) : null}
            <span
              aria-hidden="true"
              className="absolute left-0 top-0 flex h-8 w-8 items-center justify-center rounded-full border border-emerald-400/50 bg-[#0a0a0b] font-mono text-sm text-emerald-300 sm:h-10 sm:w-10"
            >
              {index + 1}
            </span>
            <div className="grid gap-x-8 gap-y-4 pb-6 sm:grid-cols-[minmax(0,1fr)_11rem]">
              <div>
                <h3 className="font-display text-2xl font-semibold leading-8 tracking-tight text-white sm:leading-10">{rung.name}</h3>
                <p className="mt-1 text-base leading-7 text-white/80">{rung.summary}</p>
                <p className="mt-3 text-base leading-7 text-white/70">
                  <span className="font-semibold text-white">Proof: </span>
                  {rung.proof}
                </p>
                <ul className="mt-3 flex list-none flex-wrap gap-x-4 p-0">
                  {rung.tools.map((id) => {
                    const tool = getVibeTool(id)
                    return (
                      <li key={id} className="text-sm">
                        {linkTools && tool.guide ? (
                          <Link href={tool.guide} className="inline-flex min-h-[44px] min-w-[44px] items-center text-emerald-300 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300 underline decoration-emerald-400/30 underline-offset-4 hover:decoration-emerald-300">
                            {tool.name}
                          </Link>
                        ) : (
                          <span className="inline-flex min-h-[44px] items-center text-white/70">{tool.name}</span>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
              <div className="sm:pt-1 sm:text-right">
                <p className="font-mono text-3xl tabular-nums text-white">
                  ${total}
                  <span className="text-sm text-white/60"> / month</span>
                </p>
                <div aria-hidden="true" className="mt-2 flex h-1 overflow-hidden rounded-full bg-white/[0.07]">
                  <div className="h-full rounded-full bg-emerald-400" style={{ width: `${(total / max) * 100}%` }} />
                </div>
                <p className="mt-2 text-sm leading-5 text-white/60">{rung.example}</p>
              </div>
            </div>
            {rung.moveWhen ? (
              <p className="border-l-2 border-cyan-400/50 pl-4 text-base leading-7 text-white/75">
                <span className="font-semibold text-cyan-300">Move up when: </span>
                {rung.moveWhen}
              </p>
            ) : null}
          </li>
        )
      })}
    </ol>
  )
}
