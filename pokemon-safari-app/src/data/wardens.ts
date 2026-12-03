import { WARDEN_TILE } from '@/data/worldConfig'
import type { BiomeId, Vec2 } from '@/types/map'

export type WardenTeamMember = {
  speciesId: number
  hearts: 1 | 2 | 3
}

export type WardenId = 'forest-warden' | 'lake-warden' | 'mountain-warden'

/**
 * Catches that call a Warden. One number for every biome: the trail HUD caps
 * out at the same value wherever the player stands, so moving on after a win
 * never restarts the bar against a different requirement.
 */
export const WARDEN_CATCH_THRESHOLD = 30

/** `team` is ordered lead → ace and must contain exactly three members. */
export type WardenDef = {
  id: WardenId
  biome: BiomeId
  /** First name only, for possessive copy such as "Fern's team". */
  shortName: string
  name: string
  title: string
  team: readonly WardenTeamMember[]
  tile: Vec2
  catchThreshold: number
  badgeName: string
  intro: string
  win: string
  lose: string
}

export const WARDENS: readonly WardenDef[] = [
  {
    id: 'forest-warden',
    biome: 'forest',
    shortName: 'Fern',
    name: 'Warden Fern',
    title: 'Keeper of the Green Trail',
    team: [
      { speciesId: 1, hearts: 1 }, // Bulbasaur
      { speciesId: 2, hearts: 2 }, // Ivysaur
      { speciesId: 3, hearts: 3 }, // Venusaur
    ],
    tile: WARDEN_TILE,
    catchThreshold: WARDEN_CATCH_THRESHOLD,
    badgeName: 'Green Trail Badge',
    intro: 'This trail is older than the trees. Show me you can read it.',
    win: 'The green trail is yours. The Lake road opens behind me.',
    lose: 'The trail keeps its secrets a little longer. Come back when your team is ready.',
  },
  {
    id: 'lake-warden',
    biome: 'lake',
    shortName: 'Brook',
    name: 'Warden Brook',
    title: 'Keeper of the Blue Trail',
    team: [
      { speciesId: 54, hearts: 1 }, // Psyduck
      { speciesId: 8, hearts: 2 }, // Wartortle
      { speciesId: 130, hearts: 3 }, // Gyarados
    ],
    tile: WARDEN_TILE,
    catchThreshold: WARDEN_CATCH_THRESHOLD,
    badgeName: 'Blue Trail Badge',
    intro: 'The lake remembers every ripple. Show me you can read the water.',
    win: 'The blue trail is yours. The mountain road rises beyond the shore.',
    lose: 'The water keeps its secrets a little longer. Come back when your team is ready.',
  },
  {
    id: 'mountain-warden',
    biome: 'mountain',
    shortName: 'Rook',
    name: 'Warden Rook',
    title: 'Keeper of the Stone Trail',
    team: [
      { speciesId: 74, hearts: 1 }, // Geodude
      { speciesId: 75, hearts: 2 }, // Graveler
      { speciesId: 95, hearts: 3 }, // Onix
    ],
    tile: WARDEN_TILE,
    catchThreshold: WARDEN_CATCH_THRESHOLD,
    badgeName: 'Stone Trail Badge',
    intro: 'The mountain has stood longer than any of us. Show me you can read the stone.',
    win: 'The stone trail is yours. You have walked the whole Safari.',
    lose: 'The mountain keeps its secrets a little longer. Come back when your team is ready.',
  },
]

export function wardenById(id: string): WardenDef | undefined {
  return WARDENS.find((warden) => warden.id === id)
}

export function wardenForBiome(biome: BiomeId): WardenDef {
  return WARDENS.find((warden) => warden.biome === biome) ?? WARDENS[0]!
}

export const FOREST_WARDEN = WARDENS[0]!
export const LAKE_WARDEN = WARDENS[1]!
export const MOUNTAIN_WARDEN = WARDENS[2]!
