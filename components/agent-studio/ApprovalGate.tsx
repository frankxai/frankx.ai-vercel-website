'use client'

import { useId, useState } from 'react'
import { Banknote, Send, ShieldAlert } from 'lucide-react'
import type { ApprovalRequest } from '@/lib/agent-studio/sample-run'

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]'

const APPROVE_LABEL: Record<ApprovalRequest['riskClass'], string> = {
  'external-send': 'Approve and send',
  money: 'Stage for the owner',
}

/**
 * One request, one action. The approval is a server record bound to the run, the tool call and
 * the hash of the exact arguments shown, and its nonce is spent on the first decision. In this
 * sample nothing is connected, so the approving control is disabled and says why.
 */
export function ApprovalGate({ request }: { request: ApprovalRequest }) {
  const titleId = useId()
  const riskId = useId()
  const [rejected, setRejected] = useState(false)
  const RiskIcon = request.riskClass === 'money' ? Banknote : Send

  return (
    <section
      role="group"
      aria-labelledby={titleId}
      aria-describedby={riskId}
      className="rounded-2xl border-2 border-amber-300/70 bg-amber-300/[0.04] p-5 sm:p-6"
    >
      <p className="flex items-center gap-2 text-sm font-medium text-amber-200">
        <ShieldAlert className="h-4 w-4" aria-hidden />
        Waiting for you
      </p>
      <h3 id={titleId} className="mt-2 text-xl font-semibold text-white">{request.title}</h3>
      <p id={riskId} className="mt-1 flex items-center gap-2 text-base text-slate-200">
        <RiskIcon className="h-4 w-4 shrink-0" aria-hidden />
        {request.riskLine}
      </p>

      <dl className="mt-5 space-y-4 text-base">
        <div>
          <dt className="text-sm text-slate-400">Account</dt>
          <dd className="text-slate-100">{request.account}</dd>
        </div>
        <div>
          <dt className="text-sm text-slate-400">Tool</dt>
          <dd className="break-all font-mono text-sm text-slate-100">{request.toolName}</dd>
        </div>
        <div>
          <dt className="text-sm text-slate-400">Arguments, exactly as they would be executed</dt>
          <dd className="mt-2 overflow-x-auto rounded-xl border border-white/10 bg-black/40">
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-white/10">
                {Object.entries(request.args).map(([key, value]) => (
                  <tr key={key}>
                    <th scope="row" className="whitespace-nowrap px-4 py-3 align-top font-mono font-normal text-slate-400">{key}</th>
                    <td className="px-4 py-3 text-slate-100">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </dd>
        </div>
        <div>
          <dt className="text-sm text-slate-400">What would exist afterwards</dt>
          <dd className="text-slate-100">{request.effect}</dd>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-slate-400">Arguments hash (SHA-256, first 12)</dt>
            <dd className="font-mono text-sm text-slate-100" title={request.argsHash}>{request.argsHash.slice(0, 12)}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-400">Single-use nonce</dt>
            <dd className="break-all font-mono text-sm text-slate-100">{request.nonce}</dd>
          </div>
        </div>
      </dl>

      <p className="mt-4 text-sm leading-relaxed text-slate-300">
        The server recomputes the hash before it acts and refuses if one argument changed. The nonce is deleted on the
        first decision, so the same approval cannot be replayed. {request.expiry}
      </p>

      {rejected ? (
        <p role="status" className="mt-5 rounded-xl border border-white/15 px-4 py-3 text-base text-white">
          Rejected. Nothing was sent.
        </p>
      ) : (
        <div className="mt-5 flex flex-col gap-3 sm:flex-row-reverse sm:justify-start">
          <button
            type="button"
            disabled
            aria-describedby={`${titleId}-why`}
            className="min-h-[48px] cursor-not-allowed rounded-full border border-white/15 bg-white/[0.06] px-6 text-base font-semibold text-slate-400"
          >
            {APPROVE_LABEL[request.riskClass]}
          </button>
          <button
            type="button"
            onClick={() => setRejected(true)}
            className={`min-h-[48px] rounded-full border border-white/30 px-6 text-base font-semibold text-white transition-colors hover:bg-white/[0.08] ${focusRing}`}
          >
            Reject
          </button>
        </div>
      )}
      {!rejected && (
        <p id={`${titleId}-why`} className="mt-3 text-sm text-slate-300">
          {request.riskClass === 'money'
            ? 'Nothing is staged in a sample preview. In a live run the agent never executes a money action; the account owner does.'
            : 'Nothing is sent in a sample preview. In a live run this button works only for the signed-in owner of the account.'}
        </p>
      )}
    </section>
  )
}
