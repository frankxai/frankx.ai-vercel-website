const series = new Map([
  ['wispr-flow-vs-superwhisper-vs-macwhisper-vs-willow', ['FrankX Benchmark', 'October 2026 feature comparison. No controlled accuracy scores. FrankX may earn a commission from Wispr Flow links.']],
  ['ai-video-generation-2026-sora-runway-kling-veo', ['Inside the Workflow', 'November 2026 guide. The worked budget is an estimate. Check current model availability and prices before a production run.']],
])

export default function SeriesNote({ slug }: { slug: string }) {
  const note = series.get(slug)
  if (!note) return null
  return (
    <aside aria-label="Editorial scope" className="mb-6 max-w-2xl border-l-2 border-[#bca47a] pl-4 text-base leading-relaxed text-white/85">
      <strong className="block font-mono text-sm uppercase tracking-wider text-[#e2cfad]">{note[0]}</strong>
      {note[1]}
    </aside>
  )
}
