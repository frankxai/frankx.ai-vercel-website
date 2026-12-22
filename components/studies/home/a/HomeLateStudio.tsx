import { StudioOpening } from './StudioOpening'
import { BookShelf, CharacterRoom, FounderInvitation, ReleaseRoom, SystemsRoom } from './StudioSections'

export function HomeLateStudio() {
  return (
    <main id="main" tabIndex={-1} className="bg-[#0e0b09] font-sans text-[#f6ecdd]">
      <StudioOpening />
      <ReleaseRoom />
      <CharacterRoom />
      <BookShelf />
      <SystemsRoom />
      <FounderInvitation />
    </main>
  )
}
