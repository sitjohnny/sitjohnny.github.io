export type AssetCredit = {
  asset: string
  files: readonly string[]
  artist: string
  sourceUrl: string | null
  terms: string
  edits: string
  creditText: string
}

const ORIGINAL_ARTIST = 'Original project art (script-assisted pixel art)'
const ORIGINAL_TERMS = 'CC0-1.0'
const ORIGINAL_SOURCE = null

export const ASSET_CREDITS: readonly AssetCredit[] = [
  {
    asset: 'Forest pocket props',
    files: [
      'src/assets/decor/reed.png',
      'src/assets/decor/lily.png',
      'src/assets/decor/cattail.png',
      'src/assets/decor/flower-red.png',
      'src/assets/decor/flower-blue.png',
      'src/assets/decor/flower-white.png',
      'src/assets/decor/stump.png',
      'src/assets/decor/mushroom-red.png',
      'src/assets/decor/mushroom-brown.png',
      'src/assets/decor/fern.png',
      'src/assets/decor/moss-rock.png',
      'src/assets/decor/sign.png',
      'src/assets/decor/ranger-post.png',
    ],
    artist: ORIGINAL_ARTIST,
    sourceUrl: ORIGINAL_SOURCE,
    terms: ORIGINAL_TERMS,
    edits: 'None',
    creditText: 'Forest pocket props — original project art, CC0-1.0.',
  },
  {
    asset: 'Warden Fern sprite',
    files: ['src/assets/warden/warden-fern.png'],
    artist: ORIGINAL_ARTIST,
    sourceUrl: ORIGINAL_SOURCE,
    terms: ORIGINAL_TERMS,
    edits: 'None',
    creditText: 'Warden Fern sprite — original project art, CC0-1.0.',
  },
  {
    asset: 'Green Trail Badge',
    files: ['src/assets/overlays/trail-badge.png'],
    artist: ORIGINAL_ARTIST,
    sourceUrl: ORIGINAL_SOURCE,
    terms: ORIGINAL_TERMS,
    edits: 'None',
    creditText: 'Green Trail Badge — original project art, CC0-1.0.',
  },
  {
    asset: 'Forest duel arena',
    files: ['src/assets/overlays/forest-arena.png'],
    artist: ORIGINAL_ARTIST,
    sourceUrl: ORIGINAL_SOURCE,
    terms: ORIGINAL_TERMS,
    edits: 'None',
    creditText: 'Forest duel arena — original project art, CC0-1.0.',
  },
]
