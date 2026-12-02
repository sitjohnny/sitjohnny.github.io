import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useWardenInteraction } from '@/hooks/useWardenInteraction'
import { clearSave } from '@/services/save'
import { useDexStore } from '@/store/dexStore'
import { resetProgressStoreForTests, useProgressStore } from '@/store/progressStore'
import type { DexData } from '@/types/save'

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

beforeEach(() => {
  cleanup()
  clearSave()
  resetProgressStoreForTests()
  useDexStore.setState({ dex: {}, saveSoftFail: false })
})

afterEach(() => {
  cleanup()
  clearSave()
  resetProgressStoreForTests()
  useDexStore.setState({ dex: {}, saveSoftFail: false })
})

describe('useWardenInteraction', () => {
  it('derives readiness from the real Dex catch count, not a saved counter', () => {
    useDexStore.setState({ dex: caughtDex(9), saveSoftFail: false })
    const { result } = renderHook(() => useWardenInteraction())

    expect(result.current.progress).toBe(9)
    expect(result.current.ready).toBe(false)

    act(() => {
      useDexStore.setState({ dex: caughtDex(10), saveSoftFail: false })
    })

    expect(result.current.progress).toBe(10)
    expect(result.current.ready).toBe(true)
  })

  it('opens and closes the non-modal panel without changing team progress', () => {
    useDexStore.setState({ dex: caughtDex(10), saveSoftFail: false })
    const { result } = renderHook(() => useWardenInteraction())

    act(() => result.current.togglePanel())
    expect(result.current.panelOpen).toBe(true)
    act(() => result.current.togglePanel())
    expect(result.current.panelOpen).toBe(false)

    expect(useProgressStore.getState().team.speciesIds).toEqual([])
  })
})
