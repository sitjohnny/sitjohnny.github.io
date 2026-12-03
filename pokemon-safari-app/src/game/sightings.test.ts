import { describe, expect, it } from 'vitest'
import { countSightings, emptySightings, recordSighting } from '@/game/sightings'

describe('recordSighting', () => {
  it('adds a species once to the trail it was caught on', () => {
    const first = recordSighting(emptySightings(), 'forest', 1)
    const repeat = recordSighting(first, 'forest', 1)
    const second = recordSighting(repeat, 'forest', 4)

    expect(first).toEqual({ forest: [1], lake: [], mountain: [] })
    expect(repeat).toBe(first)
    expect(second.forest).toEqual([1, 4])
    expect(countSightings(second, 'forest')).toBe(2)
  })

  it('never moves a sighting onto another trail', () => {
    const forest = recordSighting(emptySightings(), 'forest', 1)
    const lake = recordSighting(forest, 'lake', 7)

    expect(countSightings(lake, 'forest')).toBe(1)
    expect(countSightings(lake, 'lake')).toBe(1)
    expect(countSightings(lake, 'mountain')).toBe(0)
  })

  it('ignores ids that are not positive integers', () => {
    const sightings = emptySightings()
    expect(recordSighting(sightings, 'forest', 0)).toBe(sightings)
    expect(recordSighting(sightings, 'forest', 1.5)).toBe(sightings)
  })
})
