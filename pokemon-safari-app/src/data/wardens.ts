import { FOREST_WARDEN_TILE } from '@/data/worldConfig'
import type { Vec2 } from '@/types/map'

export type WardenTeamMember = {
  speciesId: number
  hearts: 1 | 2 | 3
}

/** `team` is ordered lead → ace and must contain exactly three members. */
export type WardenDef = {
  id: 'forest-warden'
  biome: 'forest'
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
    name: 'Warden Fern',
    title: 'Keeper of the Green Trail',
    team: [
      { speciesId: 1, hearts: 1 },
      { speciesId: 2, hearts: 2 },
      { speciesId: 3, hearts: 3 },
    ],
    tile: FOREST_WARDEN_TILE,
    catchThreshold: 10,
    badgeName: 'Green Trail Badge',
    intro: 'This trail is older than the trees. Show me you can read it.',
    win: 'The green trail is yours. The Lake road opens behind me.',
    lose: 'The trail keeps its secrets a little longer. Come back when your team is ready.',
  },
]

export function wardenById(id: string): WardenDef | undefined {
  return WARDENS.find((warden) => warden.id === id)
}

export const FOREST_WARDEN = WARDENS[0]!
