import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { FOREST_WARDEN } from '@/data/wardens'
import { useWardenInteraction } from '@/hooks/useWardenInteraction'
import { clearSave } from '@/services/save'
import { useDexStore } from '@/store/dexStore'
import { useExploreStore } from '@/store/exploreStore'
import { resetProgressStoreForTests, useProgressStore } from '@/store/progressStore'
import type { BiomeSightings, DexData } from '@/types/save'
import type { BiomeId } from '@/types/map'

function caughtDex(count: number): DexData {
  return Object.fromEntries(
    Array.from({ length: count }, (_, index) => {
      const id = index + 1
      return [
        String(id),
        {
          seen: true,
          firstEncounteredAt: '2026-01-01T00:00:00.000Z',
          firstCapturedAt: '2026-01-01T00:00:00.000Z',
          catchCount: 1,
          shinyOwned: false,
        },
      ]
    }),
  )
}

function sightingsOn(biome: BiomeId, count: number): BiomeSightings {
  const ids = Array.from({ length: count }, (_, index) => index + 1)
  return {
    forest: biome === 'forest' ? ids : [],
    lake: biome === 'lake' ? ids : [],
    mountain: biome === 'mountain' ? ids : [],
  }
}

beforeEach(() => {
  cleanup()
  clearSave()
  resetProgressStoreForTests()
  useDexStore.setState({ dex: {}, saveSoftFail: false })
  act(() => useExploreStore.setState({ biome: 'forest' }))
})

afterEach(() => {
  cleanup()
  clearSave()
  resetProgressStoreForTests()
  useDexStore.setState({ dex: {}, saveSoftFail: false })
  act(() => useExploreStore.setState({ biome: 'forest' }))
})

describe('useWardenInteraction', () => {
  it('derives readiness from sightings on this trail, not the Pokédex total', () => {
    const threshold = FOREST_WARDEN.catchThreshold
    useDexStore.setState({
      dex: caughtDex(threshold + 5),
      saveSoftFail: false,
    })
    useProgressStore.setState({ sightings: sightingsOn('forest', 0) })
    const { result } = renderHook(() => useWardenInteraction())

    expect(result.current.progress).toBe(0)
    expect(result.current.threshold).toBe(threshold)
    expect(result.current.ready).toBe(false)

    act(() => {
      useProgressStore.setState({ sightings: sightingsOn('forest', threshold - 1) })
    })
    expect(result.current.progress).toBe(threshold - 1)
    expect(result.current.ready).toBe(false)

    act(() => {
      useProgressStore.setState({ sightings: sightingsOn('forest', threshold) })
    })
    expect(result.current.progress).toBe(threshold)
    expect(result.current.ready).toBe(true)
  })

  it('keeps a full Forest trail from filling the Lake bar and tracks the trail in view', () => {
    const threshold = FOREST_WARDEN.catchThreshold
    useDexStore.setState({ dex: caughtDex(threshold), saveSoftFail: false })
    useProgressStore.setState({ sightings: sightingsOn('forest', threshold) })
    const { result, rerender } = renderHook(() => useWardenInteraction())

    expect(result.current.progress).toBe(threshold)
    expect(result.current.ready).toBe(true)

    act(() => {
      useExploreStore.setState({ biome: 'lake' })
    })
    rerender()

    expect(result.current.biome).toBe('lake')
    expect(result.current.progress).toBe(0)
    expect(result.current.ready).toBe(false)
  })

  it('opens and closes the non-modal panel without changing team progress', () => {
    useDexStore.setState({ dex: caughtDex(10), saveSoftFail: false })
    useProgressStore.setState({ sightings: sightingsOn('forest', 10) })
    const { result } = renderHook(() => useWardenInteraction())

    act(() => result.current.togglePanel())
    expect(result.current.panelOpen).toBe(true)
    act(() => result.current.togglePanel())
    expect(result.current.panelOpen).toBe(false)

    expect(useProgressStore.getState().team.speciesIds).toEqual([])
  })
})
