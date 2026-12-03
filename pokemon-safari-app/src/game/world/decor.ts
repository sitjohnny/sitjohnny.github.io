import { decorDensity, pocketDecor, type DecorId } from '@/data/decorConfig'
import {
  FOREST_WARDEN_TILE,
  SPAWN_CARVE_RADIUS,
  WORLD_SPAWN,
} from '@/data/worldConfig'
import { tileIdAt } from '@/game/world/generateChunk'
import { pocketAt } from '@/game/world/pocket'

const DENSITY_SEED = 0x6f4d2b13
const INDEX_SEED = 0x2c1b3d55
const SIGN_TILE = { x: FOREST_WARDEN_TILE.x, y: FOREST_WARDEN_TILE.y + 1 }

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
 * Deterministic Forest prop lookup.
 *
 * The ranger post and its sign are landmarks; every other prop depends on the
 * visible pocket plus two independent tile hashes. No collision is introduced.
 */
export function decorAt(seed: number, x: number, y: number): DecorId | null {
  if (!Number.isInteger(x) || !Number.isInteger(y)) return null
  if (x === FOREST_WARDEN_TILE.x && y === FOREST_WARDEN_TILE.y) {
    return 'ranger-post'
  }
  if (x === SIGN_TILE.x && y === SIGN_TILE.y) {
    return 'sign'
  }
  if (isSpawnCarve(x, y)) return null

  const tile = tileIdAt(seed, x, y)
  if (tile !== 'grass' && tile !== 'ground') return null

  const pocket = pocketAt(seed, x, y)
  const density = decorDensity[pocket]
  if (hashTile(seed ^ DENSITY_SEED, x, y) >= density) return null

  const choices = pocketDecor[pocket]
  if (choices.length === 0) return null
  const index = Math.min(
    choices.length - 1,
    Math.floor(hashTile(seed ^ INDEX_SEED, x, y) * choices.length),
  )
  return choices[index] ?? null
}
