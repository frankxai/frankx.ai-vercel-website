import type { MusicRangeTrack } from '@/components/music/MusicRangeList'
import { homepageFeaturedRelease } from '@/data/homepage-featured-release'

/**
 * The four songs at the top of /music. Each one has a verified, site-hosted stream
 * (data/music-playback-sources.json, or the reviewed homepage release), so every row plays
 * on the page. Descriptors are shortened from each track's genre field in the catalog.
 *
 * Proposed 2026-12-08 to show range in four plays. Like the homepage release, raw catalog
 * entries must not replace this list automatically; change it by hand after listening.
 */
export const musicHeroRange: MusicRangeTrack[] = [
  {
    sunoId: homepageFeaturedRelease.sunoId,
    title: homepageFeaturedRelease.title,
    descriptor: 'Latin progressive house, violin',
    duration: homepageFeaturedRelease.duration,
    streamUrl: homepageFeaturedRelease.audioUrl,
    note: 'Latest release',
  },
  {
    sunoId: '5281ac63-ed5a-4933-b8ae-10d2312f3c1a',
    title: 'Golden Frequencies',
    descriptor: 'Solo piano, strings, wordless vocals',
    duration: '3:07',
  },
  {
    sunoId: 'afb1cd30-7aca-4edf-aa21-73db4766b132',
    title: 'Magic Show',
    descriptor: 'Cinematic piano and vocals',
    duration: '3:05',
  },
  {
    sunoId: '9cbad174-9276-427f-9aed-1ba00c7db3db',
    title: 'Vibe O S',
    descriptor: 'Hip hop, heavy bass',
    duration: '4:00',
  },
]
