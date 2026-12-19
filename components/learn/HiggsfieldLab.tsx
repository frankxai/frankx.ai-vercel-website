'use client'

import { useEffect, useState } from 'react'

const drills = [
  {
    name: 'Reveal the product',
    lesson: '9OCjtX42iVs', time: 453, cue: 'Higgsfield AI · 07:33',
    prompt: 'Vertical frame. A cobalt bottle rests on wet slate. Keep the white lettering facing us. Push slowly from a medium shot to a close-up. Window light from the left. Hold the final composition for one second.',
    check: 'I can read the same letters at the start, middle and end.',
    repair: 'Lock the camera. When the label still changes, use the original pack shot for the end card.',
    skill: 'Product reviewer. Compare my source photo and three frames. Transcribe the label in each, flag uncertain letters and mark any change in cap shape or bottle proportions. Recommend the longest usable trim.'
  },
  {
    name: 'Match the cut',
    lesson: '4RTVWL3H_Jc', time: 634, cue: 'Diego Galvao · 10:34',
    prompt: 'Use the approved bottle reference. Wide shot of a sunlit workbench. A hand in a rust sleeve slides the bottle from left to right and stops at the chalk mark. Static camera. Keep the cap and label visible.',
    check: 'The bottle, sleeve and movement match my close-up across the cut.',
    repair: 'Cut before contact and start the close-up after the hand leaves. Compare the cap silhouette at the cut.',
    skill: 'Continuity editor. Request the outgoing and incoming frames. Compare screen direction, sleeve, cap and light. Mark each match, mismatch or unknown. Propose a cut point or one insert that hides the worst mismatch.'
  },
  {
    name: 'Land on the beat',
    lesson: '9OCjtX42iVs', time: 1618, cue: 'Higgsfield AI · 26:58',
    prompt: 'Macro insert of one droplet on cobalt glass. A bright reflection crosses from left to right once. Camera locked. Hold on the still glass after the highlight passes.',
    check: 'The reflection peaks on the beat and the final frame holds cleanly.',
    repair: 'Slide the clip in the editor until the brightest frame hits the beat. Trim any second sweep.',
    skill: 'Music editor. Ask for tempo, frame rate, peak frame and target beat. Calculate the frame offset from beat one, show rounding, and suggest an edit using available handles before proposing another render.'
  },
]

const key = 'frankx.higgsfield.drills.v1'
const action = 'inline-block rounded-full border border-white/30 px-4 py-2 text-sm text-white hover:bg-white/10'

export default function HiggsfieldLab() {
  const [done, setDone] = useState<number[]>([])
  const [status, setStatus] = useState('')
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '[]')
      if (Array.isArray(saved)) setDone(drills.map((_, i) => i).filter(i => saved.includes(i)))
    } catch { setStatus('Progress is available for this visit only.') }
  }, [])
  function toggle(i: number) {
    const next = done.includes(i) ? done.filter(n => n !== i) : [...done, i]
    setDone(next)
    try { localStorage.setItem(key, JSON.stringify(next)) }
    catch { setStatus('Progress is available for this visit only.') }
  }
  async function copy(value: string) {
    try { await navigator.clipboard.writeText(value); setStatus('Copied to clipboard.') }
    catch { setStatus('Select the text above and copy it manually.') }
  }
  const kit = ['# Three-shot review', 'Use only supplied evidence. Ask for missing frames. Return keep, trim or reshoot with one reason per shot. Never initiate generation.', ...drills.map(d => '## ' + d.name + '\n' + d.prompt + '\n' + d.skill + '\n' + d.repair)].join('\n\n')
  return (
    <section aria-labelledby="shot-lab" className="mx-auto max-w-6xl px-6 pb-16 text-zinc-200">
      <h2 id="shot-lab" className="text-3xl font-semibold text-white">One bottle, three shots</h2>
      <p className="my-4 max-w-2xl">Cut the wide shot into the label reveal, then finish on the reflection. Use your own footage or try the prompts. Check each take to unlock a review prompt for your AI assistant. Finish all three to download the set.</p>
      <p className="mb-3 text-sm">FrankX may earn a commission through this link. Rendering may cost credits. No purchase or sign-in here is required to unlock the kit.</p>
      <div className="flex flex-wrap items-center gap-4">
        <a className="rounded-full bg-white px-5 py-3 font-medium text-black" href="/go/higgsfield" target="_blank" rel="sponsored noopener">Open Higgsfield ↗</a>
        <a className="underline" href="/downloads/higgsfield-shot-brief.md" download>Shot brief</a>
        <a className="underline" href="/downloads/higgsfield-shot-ledger.csv" download>Credit ledger</a>
      </div>
      <p className="mt-7 text-sm text-violet-200" aria-live="polite">{done.length} / 3 reviewed · This browser only · {status}</p>
      {drills.map((d,i) => (
        <details key={d.name} open={i === 0} className="mt-4 border-t border-white/20 py-3">
          <summary className="cursor-pointer text-xl font-medium text-white">0{i+1}　{d.name}{done.includes(i) && ' ✓'}</summary>
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            <div>
              <p className="mb-4">{d.prompt}</p>
              <button type="button" className={action} onClick={() => copy(d.prompt)}>Copy prompt</button>
              <a className="ml-3 text-sm underline" href={'https://www.youtube.com/watch?v=' + d.lesson + '&t=' + d.time + 's'} target="_blank" rel="noopener">Watch {d.cue}</a>
            </div>
            <div>
              <label className="cursor-pointer"><input type="checkbox" checked={done.includes(i)} onChange={() => toggle(i)} /> {d.check}</label>
              <p className="my-3 text-sm text-zinc-300">{d.repair}</p>
              {done.includes(i) && <><p className="mb-3">{d.skill}</p><button className={action} type="button" onClick={() => copy(d.skill)}>Copy review skill</button></>}
            </div>
          </div>
        </details>
      ))}
      {done.length === drills.length && <a className={action} download="three-shot-review.md" href={'data:text/markdown;charset=utf-8,' + encodeURIComponent(kit)}>Download the review kit ↓</a>}
    </section>
  )
}
