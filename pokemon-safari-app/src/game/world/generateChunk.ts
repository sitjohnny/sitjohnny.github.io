import {
  FOREST_WARDEN_CLEARING_RADIUS,
  FOREST_WARDEN_TILE,
  GRASS_THRESHOLD,
  LAKE_POND_CENTER,
  LAKE_POND_RADIUS,
  LAKE_WATER_SCALE,
  LAKE_WATER_SALT,
  LAKE_WATER_THRESHOLD,
  NOISE_SCALE,
  OBSTACLE_THRESHOLD,
  SPAWN_CARVE_RADIUS,
  WORLD_SPAWN,
} from '@/data/worldConfig'
import type { BiomeId, TileId } from '@/types/map'
import { noise2D } from './noise'

export function tileIdAt(
  seed: number,
  x: number,
  y: number,
  biome: BiomeId = 'forest',
): TileId {
  const carveX = Math.abs(x - WORLD_SPAWN.x)
  const carveY = Math.abs(y - WORLD_SPAWN.y)
  if (Math.max(carveX, carveY) <= SPAWN_CARVE_RADIUS) {
    return 'ground'
  }

  const clearingX = Math.abs(x - FOREST_WARDEN_TILE.x)
  const clearingY = Math.abs(y - FOREST_WARDEN_TILE.y)
  if (
    Math.max(clearingX, clearingY) <= FOREST_WARDEN_CLEARING_RADIUS
  ) {
    return 'ground'
  }

  const n = noise2D(seed, x / NOISE_SCALE, y / NOISE_SCALE)

  if (biome === 'lake') {
    // A second, much larger-scale field gives the Lake a real body of water
    // with sandy banks; a soft boost near spawn guarantees a pond in view on
    // arrival without cutting a straight-edged hole in the field.
    const dx = x - LAKE_POND_CENTER.x
    const dy = y - LAKE_POND_CENTER.y
    const dist = Math.sqrt(dx * dx + dy * dy)
    const pondBoost =
      dist < LAKE_POND_RADIUS ? 0.5 * (1 - dist / LAKE_POND_RADIUS) : 0
    const water =
      noise2D(
        seed + LAKE_WATER_SALT,
        x / LAKE_WATER_SCALE,
        y / LAKE_WATER_SCALE,
      ) + pondBoost
    if (water > LAKE_WATER_THRESHOLD) {
      return 'grass'
    }
    if (n < OBSTACLE_THRESHOLD) {
      return 'obstacle'
    }
    return 'ground'
  }

  if (n < OBSTACLE_THRESHOLD) {
    return 'obstacle'
  }
  if (n < GRASS_THRESHOLD) {
    return 'grass'
  }
  return 'ground'
}

/** Row-major TileId[chunkSize * chunkSize] for chunk (chunkX, chunkY). */
export function generateChunk(
  seed: number,
  chunkX: number,
  chunkY: number,
  chunkSize: number,
  biome: BiomeId = 'forest',
): TileId[] {
  const tiles: TileId[] = new Array(chunkSize * chunkSize)
  const originX = chunkX * chunkSize
  const originY = chunkY * chunkSize
  for (let ly = 0; ly < chunkSize; ly++) {
    for (let lx = 0; lx < chunkSize; lx++) {
      tiles[ly * chunkSize + lx] = tileIdAt(seed, originX + lx, originY + ly, biome)
    }
  }
  return tiles
}
