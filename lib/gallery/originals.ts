/**
 * Original gallery collections made for the gallery itself rather than for an
 * article. Each entry is published through lib/gallery/catalog.ts like every
 * other gallery image, so it only appears once its [width, height] is listed in
 * data/gallery-image-dimensions.json and its file is in public/.
 *
 * Files are written by scripts/gallery/ingest-originals.mjs, which downloads the
 * renders, resizes them to web masters and records the sizes.
 */

export type OriginalCollectionId = 'horizons' | 'builders'

export type OriginalArtwork = {
  slug: string
  collection: OriginalCollectionId
  src: string
  title: string
  alt: string
  category: string
  tags: string[]
  prompt: string
  model: string
  featured: boolean
  createdAt: string
}

const CREATED = '2026-12-06'
const MODEL = 'gpt-image-2.6'

export const originalArtworks: OriginalArtwork[] = [
  // ── Horizons ──────────────────────────────────────────────────────────────
  {
    slug: 'studio-on-the-lava-coast',
    collection: 'horizons',
    src: '/images/gallery/horizons/studio-on-the-lava-coast.jpg',
    title: 'Studio on the lava coast',
    alt: 'A small glass and basalt studio built into a black volcanic cliff at sunrise, with a gold path of light across the Atlantic',
    category: 'Coast',
    tags: ['sunrise', 'ocean', 'volcanic', 'studio'],
    prompt:
      'Cinematic film still, first light over a black volcanic coastline: a small glass-and-basalt studio built into the lava cliff, warm interior lamplight, Atlantic swell breaking white below, the sun just cresting the horizon and laying a long gold path across the water, low sea mist, vast scale with the studio tiny in the lower third. Shot on 35mm anamorphic, 40mm lens, deep shadows, emerald and cyan in the water, quiet hope. No text, no people visible.',
    model: MODEL,
    featured: true,
    createdAt: CREATED,
  },
  {
    slug: 'houseboat-studio-at-blue-hour',
    collection: 'horizons',
    src: '/images/gallery/horizons/houseboat-studio-at-blue-hour.jpg',
    title: 'Houseboat studio at blue hour',
    alt: 'A houseboat music studio glowing amber on a still city canal at blue hour as the first snow falls',
    category: 'City',
    tags: ['canal', 'blue hour', 'music studio', 'snow'],
    prompt:
      'Cinematic film still at blue hour: a canal in an old northern European city, narrow brick houses mirrored in still water, one long houseboat converted into a music studio glowing amber through its windows, a bicycle on the quay, first snow just starting, a single gull. Composed with leading lines along the canal toward a pale dawn sky. 50mm lens, Kodak Vision3 grain, calm and warm, a feeling of coming home. No text, no logos.',
    model: MODEL,
    featured: false,
    createdAt: CREATED,
  },
  {
    slug: 'morning-table-above-the-sea',
    collection: 'horizons',
    src: '/images/gallery/horizons/morning-table-above-the-sea.jpg',
    title: 'Morning table above the sea',
    alt: 'A long stone table set for a morning gathering on a white cliff terrace above a calm Mediterranean sea at sunrise',
    category: 'Coast',
    tags: ['sunrise', 'mediterranean', 'gathering', 'terrace'],
    prompt:
      'Cinematic wide shot, sunrise from a whitewashed cliff terrace above the Mediterranean: a long stone table set for a morning gathering, linen blowing, olive tree, an infinity pool edge dissolving into an endless calm sea, rose and gold light on the water, distant mountains in haze. 24mm lens, low angle, airy and generous, magnitude through open horizon. No people, no text.',
    model: MODEL,
    featured: false,
    createdAt: CREATED,
  },
  {
    slug: 'workshop-in-the-stone-village',
    collection: 'horizons',
    src: '/images/gallery/horizons/workshop-in-the-stone-village.jpg',
    title: 'Workshop in the stone village',
    alt: 'An old limestone house turned into a creative workshop with synthesizers and a guitar, above a turquoise Adriatic bay at golden hour',
    category: 'Village',
    tags: ['golden hour', 'workshop', 'adriatic', 'music'],
    prompt:
      'Cinematic film still, golden hour on an Adriatic stone village: an old limestone house turned into a creative workshop, wooden doors open, inside long workbenches with synthesizers, sketchbooks and a guitar, strings of warm lights, cypress trees and the turquoise sea below, swallows in the sky. 35mm lens, soft rim light, rich ochre and teal palette, the feeling of a place where people make things together. No text, no faces.',
    model: MODEL,
    featured: true,
    createdAt: CREATED,
  },
  {
    slug: 'coast-road-at-first-light',
    collection: 'horizons',
    src: '/images/gallery/horizons/coast-road-at-first-light.jpg',
    title: 'Coast road at first light',
    alt: 'Aerial view of an electric car alone on a cliff road above the ocean at sunrise, low clouds below the road',
    category: 'Road',
    tags: ['sunrise', 'electric car', 'cliffs', 'aerial'],
    prompt:
      'Cinematic aerial film still: a sleek unbranded electric car driving alone on an empty coastal road carved into dramatic sea cliffs at sunrise, headlights still on, road curving into the distance, ocean on one side and mountain ridge on the other, low clouds below the road catching gold light. Drone shot, 28mm, high dynamic range, sense of freedom and forward motion. No logos, no text, no visible driver.',
    model: MODEL,
    featured: false,
    createdAt: CREATED,
  },
  {
    slug: 'observatory-before-dawn',
    collection: 'horizons',
    src: '/images/gallery/horizons/observatory-before-dawn.jpg',
    title: 'Observatory before dawn',
    alt: 'A small observatory on a mountain ridge above a sea of clouds, the Milky Way overhead and dawn rising on the horizon',
    category: 'Mountain',
    tags: ['milky way', 'dawn', 'observatory', 'clouds'],
    prompt:
      'Epic cinematic wide shot: a small observatory dome on a high mountain ridge above a sea of clouds, the Milky Way arcing overhead while the first blue-to-gold band of dawn rises on the horizon, one lit window, a lone figure tiny on the ridge path holding a lantern. 14mm lens, long exposure feel, deep obsidian sky with cyan and emerald airglow, immense scale, hope at the edge of night. No text.',
    model: MODEL,
    featured: true,
    createdAt: CREATED,
  },

  // ── The builders ──────────────────────────────────────────────────────────
  {
    slug: 'the-systems-architect',
    collection: 'builders',
    src: '/images/gallery/builders/the-systems-architect.jpg',
    title: 'The systems architect',
    alt: 'A woman in a dark coat studying hand-drawn system diagrams on a large drafting table in morning light',
    category: 'Architect',
    tags: ['systems', 'diagrams', 'portrait', 'morning light'],
    prompt:
      "Character film still, 'The Systems Architect': a woman in her forties in a dark wool coat standing at a huge drafting table covered in hand-drawn system diagrams and translucent layered maps of connected nodes, morning window light, coffee cup, pencil behind her ear, seen in three-quarter profile looking at the work, not the camera. Natural skin texture, fine lines, real hands. 50mm, shallow depth of field, obsidian room with cyan accent light from a monitor. Cinema, not stock. No text.",
    model: MODEL,
    featured: true,
    createdAt: CREATED,
  },
  {
    slug: 'the-composer',
    collection: 'builders',
    src: '/images/gallery/builders/the-composer.jpg',
    title: 'The composer',
    alt: 'A bearded man playing an upright piano at night beside a glowing modular synthesizer, eyes closed',
    category: 'Composer',
    tags: ['music', 'piano', 'synthesizer', 'night'],
    prompt:
      "Character film still, 'The Composer': a man in his late thirties with a beard and rolled sleeves seated at an old upright piano in a dim studio at night, modular synthesizer patch cables glowing beside him, headphones around his neck, eyes closed mid-phrase, lit by one warm tungsten lamp and a cool cyan strip of light. Seen from the side, hands on the keys in sharp focus, natural skin, real imperfections. 85mm lens, film grain, intimate and quiet. No text, no logos.",
    model: MODEL,
    featured: true,
    createdAt: CREATED,
  },
  {
    slug: 'the-gamer',
    collection: 'builders',
    src: '/images/gallery/builders/the-gamer.jpg',
    title: 'The gamer',
    alt: 'A young woman in a hoodie before three screens showing a vast open-world landscape at dawn, lit in emerald and cyan',
    category: 'Gamer',
    tags: ['games', 'open world', 'screens', 'night'],
    prompt:
      "Character film still, 'The Gamer': a young woman in a hoodie seen from behind and slightly to the side, sitting in a dark room before three large screens that show a vast glowing open-world landscape at dawn, the light from the screens washing over her face and the room in emerald and cyan, controller in hand, posters and sketches on the wall. Composition makes the world on screen feel enormous. 35mm lens, cinematic contrast. No readable text, no brand logos.",
    model: MODEL,
    featured: false,
    createdAt: CREATED,
  },
  {
    slug: 'the-builder',
    collection: 'builders',
    src: '/images/gallery/builders/the-builder.jpg',
    title: 'The builder',
    alt: 'A carpenter planing a long timber beam in a workshop full of sawdust lit by low golden sunlight, a 3D model open on a laptop',
    category: 'Builder',
    tags: ['craft', 'timber', 'workshop', 'golden light'],
    prompt:
      "Character film still, 'The Builder': a weathered carpenter in his fifties in a timber workshop full of sawdust motes floating in a shaft of low golden sunlight, planing a long beam, workbench with hand tools and a laptop showing a 3D model, strong forearms, focused expression in profile. Natural skin texture, real hands. 35mm lens, Kodak film look, warm amber with deep shadows. Dignity of making. No text.",
    model: MODEL,
    featured: false,
    createdAt: CREATED,
  },
  {
    slug: 'the-creator',
    collection: 'builders',
    src: '/images/gallery/builders/the-creator.jpg',
    title: 'The creator',
    alt: 'A young creator arranging projected frames of their own artwork and storyboards in a dark studio, lit gold and cyan',
    category: 'Creator',
    tags: ['art', 'storyboards', 'projection', 'studio'],
    prompt:
      "Character film still, 'The GenCreator': a creator in their twenties with cropped hair standing in a dark studio surrounded by large floating projected frames of their own artwork and storyboard panels, reaching out to rearrange one, the projections casting gold and cyan light across their face and jacket, seen in three-quarter view. Real skin texture, candid moment. 35mm lens, volumetric haze, cinema not stock. No readable text.",
    model: MODEL,
    featured: false,
    createdAt: CREATED,
  },
  {
    slug: 'the-navigator',
    collection: 'builders',
    src: '/images/gallery/builders/the-navigator.jpg',
    title: 'The navigator',
    alt: 'A silver-haired man at the wheel of a wooden sailboat at dawn, looking toward the horizon as the sun breaks through clouds',
    category: 'Navigator',
    tags: ['sailing', 'dawn', 'ocean', 'portrait'],
    prompt:
      "Character film still, 'The Navigator': an older man with silver hair and a sailing jacket at the wheel of a wooden sailboat at dawn, open ocean, wind in the sails, spray in the air, he is looking toward the horizon where the sun breaks through clouds, seen from behind the shoulder. Natural weathered skin. 50mm lens, golden backlight, deep teal sea, a feeling of steady courage. No text, no logos.",
    model: MODEL,
    featured: true,
    createdAt: CREATED,
  },
]
