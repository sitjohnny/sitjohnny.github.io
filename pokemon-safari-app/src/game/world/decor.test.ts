import { describe, expect, it } from 'vitest'
import { pocketDecor } from '@/data/decorConfig'
import {
  FOREST_WARDEN_TILE,
  SPAWN_CARVE_RADIUS,
  WORLD_SEED,
  WORLD_SPAWN,
} from '@/data/worldConfig'
import type { PocketId } from '@/data/pocketConfig'
import { tileIdAt } from './generateChunk'
import { decorAt } from './decor'
import { pocketAt } from './pocket'

const POCKETS: readonly PocketId[] = ['wetland', 'meadow', 'woodland', 'canopy']

function findDecorSample(pocket: PocketId): { x: number; y: number } {
  for (let y = -90; y <= 90; y++) {
    for (let x = -90; x <= 90; x++) {
      if (pocketAt(WORLD_SEED, x, y) !== pocket) continue
      if (decorAt(WORLD_SEED, x, y)) return { x, y }
    }
  }
  throw new Error(`no decor for ${pocket}`)
}

describe('decorAt', () => {
  it('places the ranger post and sign at the trailhead', () => {
    expect(decorAt(WORLD_SEED, FOREST_WARDEN_TILE.x, FOREST_WARDEN_TILE.y)).toBe(
      'ranger-post',
    )
    expect(
      decorAt(WORLD_SEED, FOREST_WARDEN_TILE.x, FOREST_WARDEN_TILE.y + 1),
    ).toBe('sign')
  })

  it('is deterministic for every pocket and uses only that pocket set', () => {
    for (const pocket of POCKETS) {
      const sample = findDecorSample(pocket)
      const first = decorAt(WORLD_SEED, sample.x, sample.y)
      expect(first).not.toBeNull()
      expect(first).toBe(decorAt(WORLD_SEED, sample.x, sample.y))
      expect(pocketDecor[pocket]).toContain(first)
    }
  })

  it('never decorates obstacles, the spawn carve, or non-walkable tiles', () => {
    for (let y = -50; y <= 50; y++) {
      for (let x = -50; x <= 50; x++) {
        const decor = decorAt(WORLD_SEED, x, y)
        if (!decor) continue
        const spawn =
          Math.abs(x - WORLD_SPAWN.x) <= SPAWN_CARVE_RADIUS &&
          Math.abs(y - WORLD_SPAWN.y) <= SPAWN_CARVE_RADIUS
        expect(spawn).toBe(false)
        const tile = tileIdAt(WORLD_SEED, x, y)
        expect(tile === 'grass' || tile === 'ground').toBe(true)
      }
    }
  })

  it('returns null for non-integer coordinates', () => {
    expect(decorAt(WORLD_SEED, 1.5, 2)).toBeNull()
    expect(decorAt(WORLD_SEED, 2, 3.5)).toBeNull()
  })
})
