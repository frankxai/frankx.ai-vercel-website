import Image from 'next/image'
import { ListenButton } from '../ListenButton'
import { focusRing, release } from '../content'

export function StudioOpening() {
  return (
    <section
      aria-labelledby="a-title"
      className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden bg-[#0e0b09]"
    >
      <Image
        src="/images/home/music-lab-studio-v2.webp"
        alt="The studio at night: a grand piano and a synthesizer in a walnut room, crossed by a thread of amber light"
        fill
        preload
        sizes="100vw"
        className="-z-20 object-cover object-[38%_50%] sm:object-center"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,#0e0b09_4%,rgba(14,11,9,0.86)_34%,rgba(14,11,9,0.2)_70%,rgba(14,11,9,0.45)_100%)] sm:bg-[linear-gradient(to_top,#0e0b09_0%,rgba(14,11,9,0.7)_32%,rgba(14,11,9,0)_66%)]"
      />

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-5 pb-10 pt-32 sm:px-8 sm:pb-28 lg:flex-row lg:items-end lg:justify-between lg:gap-16 lg:pb-32">
        <div className="flex max-w-3xl flex-col gap-6">
          <p className="text-[17px] leading-relaxed text-[#d9c7ae]">Frank Riemer, in a studio in Amsterdam</p>
          <h1
            id="a-title"
            className="text-balance font-serif text-[3.25rem] leading-[0.98] tracking-[-0.02em] text-[#f6ecdd] sm:text-7xl lg:text-[6.5rem]"
          >
            Build a world you can hear.
          </h1>
          <p className="max-w-xl text-pretty text-[18px] leading-relaxed text-[#e4d5c1] sm:text-xl">
            I make music, write books and build AI systems here. Press play first. The rest of the studio is
            further down the page.
          </p>
        </div>

        <div className="flex w-full max-w-sm flex-col gap-4 rounded-2xl border border-[#f6ecdd]/15 bg-[#0e0b09]/45 p-5 backdrop-blur-xl sm:p-6">
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
              <Image src={release.imageUrl} alt="" fill sizes="64px" className="object-cover" />
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-[15px] leading-snug text-[#d9c7ae]">{release.kicker}</p>
              <p className="truncate font-serif text-2xl leading-tight text-[#f6ecdd]">{release.title}</p>
            </div>
          </div>
          <ListenButton
            className={`inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-[#e3a55b] px-6 text-[17px] font-medium text-[#1a120a] transition-colors hover:bg-[#efb974] focus-visible:outline-[#f6ecdd] ${focusRing}`}
          />
          <p className="text-[15px] leading-relaxed text-[#cdbba3]">
            {release.duration} · {release.genre.join(', ')}. Nothing plays until you press it.
          </p>
        </div>
      </div>
    </section>
  )
}
