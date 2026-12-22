import { FounderInvitation, MoreRooms, StudioLetters, StudioQuestions } from './studio/ClosingRooms'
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
    <main id="main" tabIndex={-1} className="bg-[#0e0b09] font-sans text-[#f6ecdd] outline-none">
      <StudioOpening featuredTrack={featuredTrack} />
      <SystemsRoom />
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
