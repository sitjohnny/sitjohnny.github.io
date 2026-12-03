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
    asset: 'Trailhead and original leaf props',
    files: [
      'src/assets/decor/sign.png',
      'src/assets/decor/ranger-post.png',
      'src/assets/decor/stump.png',
      'src/assets/decor/fern.png',
      'src/assets/decor/lily.png',
      'src/assets/decor/cattail.png',
    ],
    artist: ORIGINAL_ARTIST,
    sourceUrl: ORIGINAL_SOURCE,
    terms: ORIGINAL_TERMS,
    edits: 'None',
    creditText: 'Trailhead and original leaf props — original project art, CC0-1.0.',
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
    artist: ORIGINAL_ARTIST,
    sourceUrl: ORIGINAL_SOURCE,
    terms: ORIGINAL_TERMS,
    edits:
      'Generated for the Forest Warden, chroma-keyed and reduced to a 59×77 pixel sprite',
    creditText: 'Warden Fern portrait — original project art, CC0-1.0.',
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
    asset: 'Terrain tiles',
    files: [
      'src/assets/tiles/grass.png',
      'src/assets/tiles/ground.png',
      'src/assets/tiles/obstacle.png',
      'src/assets/tiles/ground-mountain.png',
      'src/assets/tiles/grass-mountain.png',
    ],
    artist: ORIGINAL_ARTIST,
    sourceUrl: ORIGINAL_SOURCE,
    terms: ORIGINAL_TERMS,
    edits: 'None',
    creditText: 'Terrain tiles — original project art, CC0-1.0.',
  },
  {
    asset: 'Pokémon FireRed/LeafGreen overworld props and tile sprites',
    files: [
      'src/assets/tiles/obstacle-lake.png',
      'src/assets/tiles/obstacle-mountain.png',
      'src/assets/decor/tree.png',
      'src/assets/decor/pine.png',
      'src/assets/decor/moss-rock.png',
      'src/assets/decor/snow-rock.png',
      'src/assets/decor/flower-red.png',
      'src/assets/decor/flower-blue.png',
      'src/assets/decor/flower-white.png',
      'src/assets/decor/mushroom-red.png',
      'src/assets/decor/mushroom-brown.png',
      'src/assets/decor/reed.png',
    ],
    artist: 'Game Freak / Nintendo; sheet ripped by Hoeloe for The Spriters Resource',
    sourceUrl: 'https://www.spriters-resource.com/game_boy_advance/pokemonfireredleafgreen/asset/3870/',
    terms: 'Pokémon © Nintendo/Creatures/GAME FREAK; non-commercial fan use recorded under ADR 0005',
    edits:
      'Keyed the magenta sheet background and cropped each sprite, composited two rocks into terrain tiles, tinted one mushroom and the snow rock, and recoloured the pine through a snow ramp',
    creditText:
      'Pokémon FireRed/LeafGreen overworld props and tile sprites — © Nintendo / Creatures Inc. / GAME FREAK inc.; sheet 3870 from The Spriters Resource (ripped by Hoeloe).',
  },
  {
    asset: 'Pokémon FireRed/LeafGreen Lake tiles',
    files: [
      'src/assets/tiles/ground-lake.png',
      'src/assets/tiles/grass-lake.png',
    ],
    artist: 'Game Freak / Nintendo; outdoor tileset ripped by fabnt for The Spriters Resource',
    sourceUrl: 'https://www.spriters-resource.com/game_boy_advance/pokemonfireredleafgreen/asset/3863/',
    terms: 'Pokémon © Nintendo/Creatures/GAME FREAK; non-commercial fan use recorded under ADR 0005',
    edits: 'Cropped the sand and rippled open-water tiles',
    creditText:
      'Pokémon FireRed/LeafGreen Lake tiles — © Nintendo / Creatures Inc. / GAME FREAK inc.; sheet 3863 from The Spriters Resource (ripped by fabnt).',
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
