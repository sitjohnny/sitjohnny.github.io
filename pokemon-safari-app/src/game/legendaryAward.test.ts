import { describe, expect, it } from 'vitest'
import { LEGENDARY_IDS } from '@/data/legendaryIds'
import type { Rng } from '@/utils/rng'
import { pickLegendary } from './legendaryAward'

function stubRng(value: number): Rng {
  return { next: () => value }
}

describe('pickLegendary', () => {
  it('picks the first legendary on a zero roll', () => {
    expect(pickLegendary(stubRng(0), [])).toBe(LEGENDARY_IDS[0])
  })

  it('never picks a legendary the player already caught', () => {
    const owned = LEGENDARY_IDS.slice(0, 12)
    for (const roll of [0, 0.1, 0.25, 0.5, 0.75, 0.99, 1]) {
      const id = pickLegendary(stubRng(roll), owned)
      expect(LEGENDARY_IDS).toContain(id)
      expect(owned).not.toContain(id)
    }
  })

  it('falls back to the whole roster once every legendary is caught', () => {
    const id = pickLegendary(stubRng(0.5), [...LEGENDARY_IDS])
    expect(LEGENDARY_IDS).toContain(id)
  })

  it('clamps a roll of exactly 1 to the last candidate', () => {
    const owned = LEGENDARY_IDS.slice(0, LEGENDARY_IDS.length - 2)
    expect(pickLegendary(stubRng(1), owned)).toBe(LEGENDARY_IDS.at(-1))
  })
})
