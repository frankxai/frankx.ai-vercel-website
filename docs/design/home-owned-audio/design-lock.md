# Homepage studio release: owned in-browser audio

Change class: copy polish inside the existing studio-release section (HOMEPAGE-PRESERVATION-CONTRACT). No layout, order, component or route change; `components/home/**` is untouched. Requested by Frank on 2026-12-06 ("this link to Suno is sub ideal").

## What changed

- `public/audio/e7d082d3-8ecd-4fdb-a8fa-582026554153.mp3`: Frank's own export of "Star Show Us", downloaded through his Suno account. SHA-256 `5c18d5331604cefffef7d424e3bd2cd9862df75cbdb7a344d42c8346bdf6437b`, 6,198,813 bytes, 266.352 s, MP3 48 kHz stereo, full ffmpeg decode clean. The embedded cover-art stream and tags were removed with stream copy; audio frames are unchanged.
- `data/homepage-featured-release.ts`: `audioUrl` points at that file. Title, artwork, copy and review state are unchanged.
- `lib/music-playback.ts`: `safeMediaUrl` accepts same-origin root-relative paths. Before this, the card showed Play for any `/` path while `MusicRuntime.selectSuno` rejected every non-`https:` URL, so an owned file would have rendered a Play button that did nothing.

## Preservation

| Job | Effect |
|---|---|
| Human proof | Better: the release plays on the page instead of leaving for Suno. Still optional; nothing autoplays (`preload="none"`, playback only on press). |
| Identity, orientation, portfolio, founder relevance, trust, conversion | Preserved: no copy, order or route change. "Open on Suno" and "Enter Music" remain. |
| Accessibility and motion | Preserved: existing labelled Play/Pause and seek controls; no new motion. |

## Evidence

Before (production, www.frankx.ai): [390](screens/home-before-card-390.png) · [1440](screens/home-before-card-1440.png). After (dev server): [390 while playing](screens/after-card-390-playing.png) · [1440](screens/after-card-1440.png).

Real playback in Chromium at 390 px: after pressing Play, `audio.currentTime` read 1.86 s at 2 s and 5.86 s at 6 s, duration 266.32 s, no media error, Pause button shown. The file serves `206 Partial Content` for byte ranges with `audio/mpeg`.

Tests: `music-playback.test.mjs` and `homepage-mind-palace-contract.test.mjs`, 17 pass, 0 fail. Two new assertions failed before the fix (same-origin path rejected; owned release rejected by the runtime) and pass after it.

## Release

Reverting restores the Suno link-out. No data migration.
