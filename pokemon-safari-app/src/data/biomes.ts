/** Biome definitions — palette, travel, decor, and encounter identity. Edit here only. */

import type { DecorId } from '@/data/decorConfig'
import { WARDEN_TILE, WORLD_SEED, WORLD_SPAWN } from '@/data/worldConfig'
import type { BiomeId, TileId, Vec2 } from '@/types/map'

export type BiomeTilePalette = {
  /** Fallback fill when a tile image is missing. */
  fallback: string
}

export type BiomeDef = {
  id: BiomeId
  name: string
  /** Warden who guards this biome's trailhead. */
  wardenId: string
  /** Warden whose defeat opens this trail; null for Forest. */
  requiresWardenId: string | null
  seed: number
  spawn: Vec2
  wardenTile: Vec2
  tiles: Record<TileId, BiomeTilePalette>
  /** Types native here; matching species get an encounter weight bump. */
  signatureTypes: readonly string[]
  signatureWeight: number
  /** Fixed prop set; null keeps the Forest's pocket-driven props. */
  decor: { density: number; choices: readonly DecorId[] } | null
}

/** Trail order, which is also the unlock order. */
export const BIOME_IDS = ['forest', 'lake', 'mountain'] as const satisfies readonly BiomeId[]

export const BIOMES: Record<BiomeId, BiomeDef> = {
  forest: {
    id: 'forest',
    name: 'Forest',
    wardenId: 'forest-warden',
    requiresWardenId: null,
    seed: WORLD_SEED,
    spawn: WORLD_SPAWN,
    wardenTile: WARDEN_TILE,
    tiles: {
      ground: { fallback: '#6b8f4e' },
      grass: { fallback: '#3d6b2f' },
      obstacle: { fallback: '#2a4a1f' },
    },
    signatureTypes: ['grass', 'bug', 'poison', 'flying'],
    signatureWeight: 4,
    decor: null,
  },
  lake: {
    id: 'lake',
    name: 'Lake',
    wardenId: 'lake-warden',
    requiresWardenId: 'forest-warden',
    seed: WORLD_SEED + 7919,
    spawn: WORLD_SPAWN,
    wardenTile: WARDEN_TILE,
    tiles: {
      ground: { fallback: '#c9b06e' },
      grass: { fallback: '#4f8aa8' },
      obstacle: { fallback: '#2f5a4a' },
    },
    signatureTypes: ['water', 'grass', 'flying', 'bug'],
    signatureWeight: 6,
    decor: { density: 0.2, choices: ['reed', 'lily', 'cattail'] },
  },
  mountain: {
    id: 'mountain',
    name: 'Mountain',
    wardenId: 'mountain-warden',
    requiresWardenId: 'lake-warden',
    seed: WORLD_SEED + 15887,
    spawn: WORLD_SPAWN,
    wardenTile: WARDEN_TILE,
    tiles: {
      ground: { fallback: '#8a8a80' },
      grass: { fallback: '#d0e4ec' },
      obstacle: { fallback: '#5a5a52' },
    },
    signatureTypes: ['rock', 'ground', 'steel', 'ice', 'flying', 'fire'],
    signatureWeight: 6,
    decor: { density: 0.16, choices: ['moss-rock', 'snow-rock', 'pine'] },
  },
}

export function biomeById(id: BiomeId): BiomeDef {
  return BIOMES[id]
}

export function biomeForWarden(wardenId: string): BiomeDef | undefined {
  return BIOME_IDS.map((id) => BIOMES[id]).find((biome) => biome.wardenId === wardenId)
}

/** Forest is always open; every other trail waits on the previous Warden. */
export function isBiomeUnlocked(
  biome: BiomeId,
  defeatedWardenIds: readonly string[],
): boolean {
  const requires = BIOMES[biome].requiresWardenId
  return requires === null || defeatedWardenIds.includes(requires)
}
