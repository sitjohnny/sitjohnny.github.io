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
      'src/assets/decor/snow-rock.png',
      'src/assets/decor/pine.png',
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
    asset: 'Warden Fern portrait',
    files: ['src/assets/warden/warden-fern-portrait.png'],
    artist: 'Pokémon Showdown contributors',
    sourceUrl: 'https://play.pokemonshowdown.com/sprites/trainers/pokemonranger.png',
    terms: 'Pokémon © Nintendo/Creatures/GAME FREAK; fan project, non-commercial',
    edits: 'Cropped to 59×77 with 2px padding',
    creditText: 'Warden Fern portrait — Pokémon Showdown trainer sprites.',
  },
  {
    asset: 'Warden Brook portrait',
    files: ['src/assets/warden/warden-brook-portrait.png'],
    artist: ORIGINAL_ARTIST,
    sourceUrl: ORIGINAL_SOURCE,
    terms: ORIGINAL_TERMS,
    edits: 'Generated for the Lake Warden, chroma-keyed and reduced to a 59×77 pixel sprite',
    creditText: 'Warden Brook portrait — original project art, CC0-1.0.',
  },
  {
    asset: 'Warden Rook portrait',
    files: ['src/assets/warden/warden-rook-portrait.png'],
    artist: ORIGINAL_ARTIST,
    sourceUrl: ORIGINAL_SOURCE,
    terms: ORIGINAL_TERMS,
    edits: 'Generated for the Mountain Warden, chroma-keyed and reduced to a 59×77 pixel sprite',
    creditText: 'Warden Rook portrait — original project art, CC0-1.0.',
  },
  {
    asset: 'Biome tiles',
    files: [
      'src/assets/tiles/ground-lake.png',
      'src/assets/tiles/grass-lake.png',
      'src/assets/tiles/obstacle-lake.png',
      'src/assets/tiles/ground-mountain.png',
      'src/assets/tiles/grass-mountain.png',
      'src/assets/tiles/obstacle-mountain.png',
    ],
    artist: ORIGINAL_ARTIST,
    sourceUrl: ORIGINAL_SOURCE,
    terms: ORIGINAL_TERMS,
    edits: 'Forest tiles recoloured with the World Habitats study ramps',
    creditText: 'Lake and Mountain tiles — original project art recoloured from the Forest set, CC0-1.0.',
  },
  {
    asset: 'Forest duel arena',
    files: ['src/assets/overlays/forest-arena.svg'],
    artist: ORIGINAL_ARTIST,
    sourceUrl: ORIGINAL_SOURCE,
    terms: ORIGINAL_TERMS,
    edits: 'None',
    creditText: 'Forest duel arena — original project art, CC0-1.0.',
  },
  {
    asset: 'Lake duel arena',
    files: ['src/assets/overlays/lake-arena.jpg'],
    artist: ORIGINAL_ARTIST,
    sourceUrl: ORIGINAL_SOURCE,
    terms: ORIGINAL_TERMS,
    edits: 'Generated for the Lake Warden duel, resized to 720×1280',
    creditText: 'Lake duel arena — original project art, CC0-1.0.',
  },
  {
    asset: 'Mountain duel arena',
    files: ['src/assets/overlays/mountain-arena.jpg'],
    artist: ORIGINAL_ARTIST,
    sourceUrl: ORIGINAL_SOURCE,
    terms: ORIGINAL_TERMS,
    edits: 'Generated for the Mountain Warden duel, resized to 720×1280',
    creditText: 'Mountain duel arena — original project art, CC0-1.0.',
  },
]
