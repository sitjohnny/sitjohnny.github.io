import { BIOMES } from '@/data/biomes'
import { decorDensity, pocketDecor, type DecorId } from '@/data/decorConfig'
import { SPAWN_CARVE_RADIUS, WARDEN_TILE, WORLD_SPAWN } from '@/data/worldConfig'
import { tileIdAt } from '@/game/world/generateChunk'
import { pocketAt } from '@/game/world/pocket'
import type { BiomeId } from '@/types/map'

const DENSITY_SEED = 0x6f4d2b13
const INDEX_SEED = 0x2c1b3d55
const SIGN_TILE = { x: WARDEN_TILE.x, y: WARDEN_TILE.y + 1 }

/** Stable 0..1 hash for a world tile; independent of chunk eviction. */
function hashTile(seed: number, x: number, y: number): number {
  let h =
    (seed | 0) ^
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function isSpawnCarve(x: number, y: number): boolean {
  return (
    Math.abs(x - WORLD_SPAWN.x) <= SPAWN_CARVE_RADIUS &&
    Math.abs(y - WORLD_SPAWN.y) <= SPAWN_CARVE_RADIUS
  )
}

/**
 * Deterministic prop lookup for the current biome.
 *
 * The ranger post and its sign are trailhead landmarks in every biome; every
 * other prop depends on that biome's prop set. Forest keeps the visible-pocket
 * mapping, Lake and Mountain use their own fixed props. No collision is added.
 */
export function decorAt(
  seed: number,
  x: number,
  y: number,
  biome: BiomeId = 'forest',
): DecorId | null {
  if (!Number.isInteger(x) || !Number.isInteger(y)) return null
  if (x === WARDEN_TILE.x && y === WARDEN_TILE.y) {
    return 'ranger-post'
  }
  if (x === SIGN_TILE.x && y === SIGN_TILE.y) {
    return 'sign'
  }
  if (isSpawnCarve(x, y)) return null

  const tile = tileIdAt(seed, x, y, biome)
  if (tile !== 'grass' && tile !== 'ground') return null
  // In the Lake the grass slot is open water; land props belong on the bank.
  if (biome === 'lake' && tile === 'grass') return null

  // Lake shore: the sand ring beside water grows reeds and pale flowers, which
  // softens the tile-step edge of the water body.
  const shore =
    biome === 'lake' &&
    tile === 'ground' &&
    [
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ].some(([nx, ny]) => tileIdAt(seed, nx!, ny!, biome) === 'grass')

  const fixed = BIOMES[biome].decor
  const pocket = pocketAt(seed, x, y)
  const density = shore ? 0.5 : fixed ? fixed.density : decorDensity[pocket]
  if (hashTile(seed ^ DENSITY_SEED, x, y) >= density) return null

  const choices: readonly DecorId[] = shore
    ? ['reed', 'flower-white']
    : fixed
      ? fixed.choices
      : pocketDecor[pocket]
  if (choices.length === 0) return null
  const index = Math.min(
    choices.length - 1,
    Math.floor(hashTile(seed ^ INDEX_SEED, x, y) * choices.length),
  )
  return choices[index] ?? null
}
