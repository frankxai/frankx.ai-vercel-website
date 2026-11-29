import assert from 'node:assert/strict'
import { canonicalOrigin, parseJsonLd } from '../check-frankx-discoverability.mjs'

const base = process.env.DISCOVERY_BASE_URL || canonicalOrigin
const checkedImages = new Set()

async function read(path) {
  const response = await fetch(new URL(path, base), {
    headers: { 'user-agent': 'Twitterbot/1.0' },
    signal: AbortSignal.timeout(30_000),
  })
  assert.equal(response.status, 200, path)
  return response.text()
}

async function verifyImage(src) {
  if (checkedImages.has(src)) return
  const response = await fetch(src, { method: 'HEAD', signal: AbortSignal.timeout(30_000) })
  assert.ok(response.ok, `publisher image ${src} returned ${response.status}`)
  assert.match(response.headers.get('content-type') || '', /^image\//)
  checkedImages.add(src)
}

const feed = await read('/watch/shorts/feed.xml')
assert.match(feed, /<rss\b/)
assert.match(feed, /<media:thumbnail\b/)
const channelImage = feed.split('<item>')[0].match(/<image>\s*<url>([^<]+)<\/url>/)?.[1]
if (channelImage) await verifyImage(channelImage)

// Check a published Short from the actual feed, including its nested collection entry.
const detail = feed.match(/<item>\s*<title>[\s\S]*?<\/title>\s*<link>([^<]+)<\/link>/)?.[1]
assert.ok(detail, 'the Shorts feed needs a published detail link')
const paths = ['/watch/shorts', new URL(detail).pathname]
for (const path of paths) {
  const docs = parseJsonLd(await read(path))
  const videos = docs.flatMap((doc) =>
    doc['@type'] === 'CollectionPage' ? doc.hasPart || [] : [doc]
  ).filter((doc) => doc['@type'] === 'VideoObject')
  assert.ok(videos.length > 0, path)
  for (const video of videos) {
    assert.equal(video.publisher?.['@type'], 'Organization')
    assert.equal(video.publisher?.name, 'FrankX.AI')
    assert.ok(video.embedUrl && video.thumbnailUrl?.length, 'keep the video and thumbnail')
    if (video.publisher.logo) await verifyImage(video.publisher.logo.url ?? video.publisher.logo)
  }
  console.log(path, videos.length, 'VideoObject publisher records checked')
}
