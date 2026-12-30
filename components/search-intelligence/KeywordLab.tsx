'use client'

import { useState, useSyncExternalStore } from 'react'
import { choices, compare, createWorksheet, decisionRecord, phrases, reports, type Worksheet } from '@/lib/search-intelligence/keyword-lab'

const subscribe = () => () => {}
const hydrated = () => true
const server = () => false
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300'
const control = 'mt-2 min-h-11 w-full min-w-0 rounded-lg border border-white/25 bg-[#111113] px-3 py-2 text-base text-white placeholder:text-slate-400 ' + focus
const button = 'min-h-11 rounded-full border border-white/25 px-4 py-2 font-medium hover:border-emerald-300 ' + focus

function Choice({ label, value, onChange }: { label: string; value: string; onChange: (choice: string) => void }) {
  return <label className="block min-w-0">{label}
    <select className={control} value={value} onChange={event => onChange(event.target.value)}>
      {choices.map(choice => <option key={choice}>{choice}</option>)}
    </select>
  </label>
}

export default function KeywordLab() {
  const ready = useSyncExternalStore(subscribe, hydrated, server)
  const [example, setExample] = useState(true)
  const [own, setOwn] = useState(() => createWorksheet())
  const [sample, setSample] = useState(() => createWorksheet(true))
  const [message, setMessage] = useState('')
  const sheet = example ? sample : own
  const result = compare(sheet)
  const scale = Math.max(1, ...result.values.flat().map(n => n && Number.isFinite(n) ? n : 0))

  function update(patch: Partial<Worksheet>) {
    const set = example ? setSample : setOwn
    set(current => ({ ...current, ...patch }))
    setMessage('')
  }

  function edit(key: 'sources' | 'minutes' | 'decisions', index: number, value: string) {
    update({ [key]: sheet[key].map((s, i) => i === index ? value : s) })
  }

  function save() {
    const record = decisionRecord(sheet, example)
    if (!record) return
    const download = document.createElement('a')
    download.href = URL.createObjectURL(new Blob([JSON.stringify(record, null, 2)], { type: 'application/json' }))
    download.download = example ? 'synthetic-search-decision.json' : 'search-decision.json'
    download.click()
    setTimeout(() => URL.revokeObjectURL(download.href), 2000)
    setMessage('Download requested. Keep the record with your source files.')
  }

  return (
    <div id="search-lab" className="mt-8 scroll-mt-28 rounded-3xl border border-white/15 bg-[#111517] p-4 text-slate-200 sm:p-8">
      <noscript>To work without JavaScript, use the experiment protocol in the downloads below.</noscript>
      <fieldset disabled={!ready} className="min-w-0">
        <legend className="sr-only">Compare two saved keyword reports</legend>
        <div className="flex flex-wrap gap-2">
          {['Synthetic example', 'My saved reports'].map((label, index) => (
            <button type="button" key={label} aria-pressed={example === (index === 0)}
              className={button + ' aria-pressed:border-emerald-300 aria-pressed:bg-emerald-300 aria-pressed:text-[#071310]'}
              onClick={() => { setExample(index === 0); setMessage('') }}>{label}</button>
          ))}
        </div>
        <p id="lab-mode" className="mt-4 leading-7 text-amber-200">{example
          ? 'Invented numbers for practice. Switch to My saved reports to enter your own estimates.'
          : 'Enter anonymized references only. Changes stay in this tab until you leave. Save a copy before closing.'}</p>
        <div className="mt-6 grid min-w-0 gap-4 sm:grid-cols-2">
          <Choice label="Your decision before comparing" value={sheet.baseline} onChange={baseline => update({ baseline })} />
          <label className="min-w-0">Common reporting month
            <input id="lab-month" type="month" className={control} placeholder="YYYY-MM" value={sheet.month} onChange={e => update({ month: e.target.value })} />
          </label>
          {reports.map((name, i) => <label key={name} className="min-w-0">{name} report ID and date
            <input id={'lab-ref-' + i} autoComplete="off" maxLength={100} className={control} placeholder="File ID · YYYY-MM-DD" value={sheet.sources[i]} onChange={e => edit('sources', i, e.target.value)} />
          </label>)}
        </div>
        <label className="mt-4 flex min-h-11 items-center gap-3"><input id="lab-aligned" className={'size-5 shrink-0 accent-emerald-300 ' + focus} type="checkbox" checked={sheet.confirmed} onChange={e => update({ confirmed: e.target.checked })} />
          Both reports cover the same US national market, month and device scope.</label>

        <figure aria-labelledby="estimates-caption" className="mt-6 border-y border-white/15 py-6">
          <figcaption id="estimates-caption" className="text-xl font-semibold text-white">Monthly searches by phrase</figcaption>
          <p className="mt-2 leading-7 text-slate-300">Both series use the same scale. A blank means unknown. Enter 0 only for a reported zero.</p>
          {phrases.map((phrase, j) => <div key={phrase} className="mt-6">
            <p className="mb-1 font-semibold text-white">“{phrase}”</p>
            {reports.map((name, i) => {
              const amount = result.values[i][j]
              const width = amount && Number.isFinite(amount) ? 100 * amount / scale : 0
              return <label key={name} className="grid min-w-0 grid-cols-[minmax(0,1fr)_6.5rem] items-center gap-3 sm:grid-cols-[10rem_minmax(0,1fr)_8rem]">
                <span className={i ? 'text-amber-200' : 'text-emerald-200'}>{name}</span>
                <span aria-hidden="true" className="col-span-2 row-start-2 h-2 overflow-hidden rounded-full bg-white/10 sm:col-span-1 sm:col-start-2 sm:row-start-1">
                  <span className={'block h-full rounded-full ' + (i ? 'bg-amber-200' : 'bg-emerald-300')} style={{ width: width + '%' }} />
                </span>
                <input id={`lab-${i}-${j}`} aria-label={name + ' monthly searches for ' + phrase} aria-invalid={Number.isNaN(amount)}
                  autoComplete="off" inputMode="numeric" maxLength={16} className={control + ' text-right font-mono tabular-nums'} placeholder="Unknown"
                  value={sheet.volumes[i][j]} onChange={event => {
                    const next = sheet.volumes.map(row => [...row])
                    next[i][j] = event.target.value
                    update({ volumes: next })
                  }} />
              </label>
            })}
          </div>)}
        </figure>

        <div id="lab-result" role="status" className="py-5 leading-7">
          <p className="font-mono text-sm text-emerald-200">DataForSEO {result.coverage[0]}/3 · Semrush {result.coverage[1]}/3 · {result.paired.length} matched</p>
          <p className="mt-2 text-lg font-semibold text-white">{result.summary}</p>
          {result.leaders.map((group, i) => <p key={reports[i]}>{reports[i]} ranks {group.map(term => '“' + term + '”').join(' and ')} first among matched phrases.</p>)}
        </div>
        <div className="grid min-w-0 gap-5 sm:grid-cols-2">
          {reports.map((name, i) => <div key={name} className="min-w-0 space-y-3">
            <Choice label={'Decision with ' + name} value={sheet.decisions[i]} onChange={value => edit('decisions', i, value)} />
            <label className="block">{name} review minutes
              <input inputMode="numeric" maxLength={2} placeholder="Unknown" className={control} value={sheet.minutes[i]} onChange={e => edit('minutes', i, e.target.value)} />
            </label>
            {sheet.baseline !== 'Undecided' && sheet.decisions[i] !== 'Undecided' && <p className="text-emerald-200">{sheet.decisions[i] === sheet.baseline ? 'Same as your initial decision.' : 'Changes your initial decision.'}</p>}
          </div>)}
        </div>
        <label className="mt-6 block">What did a reader struggle with, or what evidence is missing?
          <textarea id="lab-evidence" autoComplete="off" maxLength={800} rows={3} className={control} value={sheet.evidence} onChange={e => update({ evidence: e.target.value })} />
        </label>
        <Choice label="Your final decision" value={sheet.judgment} onChange={judgment => update({ judgment })} />
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" id="lab-save" className={button + ' bg-emerald-300 text-[#071310] disabled:opacity-50'} disabled={!result.valid} onClick={save}>Save decision as JSON</button>
          <button type="button" id="lab-clear" className={button} onClick={() => {
            if (example || window.confirm('Clear your report entries? Saved downloads will stay on your device.')) {
              update(createWorksheet(example))
              setMessage(example ? 'Example restored.' : 'Entries cleared.')
            }
          }}>{example ? 'Restore example' : 'Clear my entries'}</button>
          <a className={'inline-flex min-h-11 items-center text-emerald-200 underline underline-offset-4 ' + focus} href="#prepare-brief">Write the brief</a>
        </div>
        <p role="status" className="mt-2 text-emerald-200">{message}</p>
      </fieldset>
    </div>
  )
}
