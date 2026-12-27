import { FounderInvitation, MoreRooms, StudioLetters, StudioQuestions } from './studio/ClosingRooms'
import { EcosystemAtlas } from './studio/EcosystemAtlas'
import { StudioOpening } from './studio/StudioOpening'
import { BookShelf, CharacterRoom, ReleaseRoom, SystemsRoom, WritingRoom } from './studio/WorkRooms'
import type { StudioBook, StudioFaq, StudioPost, StudioTrack } from './studio/types'

type HomeStudioProps = {
  latestPosts: StudioPost[]
  faqs: StudioFaq[]
  books: StudioBook[]
  featuredTrack: StudioTrack
}

/** Order and jobs of the sections: docs/strategy/HOMEPAGE-STUDIO-CONTRACT.md. */
export default function HomeStudio({ latestPosts, faqs, books, featuredTrack }: HomeStudioProps) {
  return (
    <main className="bg-[#0a0a0b] font-sans text-[#f5f6f7]">
      <StudioOpening featuredTrack={featuredTrack} />
      <SystemsRoom />
      <EcosystemAtlas />
      <ReleaseRoom featuredTrack={featuredTrack} />
      <CharacterRoom />
      <BookShelf books={books} />
      <WritingRoom latestPosts={latestPosts} />
      <MoreRooms />
      <FounderInvitation />
      <StudioLetters />
      <StudioQuestions faqs={faqs} />
    </main>
  )
}
