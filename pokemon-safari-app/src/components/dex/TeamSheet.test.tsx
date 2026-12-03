import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { TeamSheet } from '@/components/dex/TeamSheet'
import { hydrateFromStorage, resetCacheMemoryForTests } from '@/services/pokeapi/cache'
import { clearSave, loadSave } from '@/services/save'
import { resetProgressStoreForTests, useProgressStore } from '@/store/progressStore'
import { useDexStore } from '@/store/dexStore'
import type { DexData } from '@/types/save'
import {
  clearPokeCacheKey,
  makeFullRosterDtos,
  makePokemonDto,
  seedPokeCache,
} from '@/test/pokeapi-test-helpers'

function caughtDex(ids: number[], shinyIds: number[] = []): DexData {
  return Object.fromEntries(
    ids.map((id) => [
      String(id),
      {
        seen: true,
        firstEncounteredAt: '2026-01-01T00:00:00.000Z',
        firstCapturedAt: '2026-01-01T00:00:00.000Z',
        catchCount: 1,
        shinyOwned: shinyIds.includes(id),
      },
    ]),
  )
}

function seedCaught(ids: number[], shinyIds: number[] = []) {
  seedPokeCache(
    makeFullRosterDtos().map((pokemon) =>
      ids.includes(pokemon.id)
        ? makePokemonDto(pokemon.id, {
            name: `p${pokemon.id}`,
            types: pokemon.id === 4 ? ['fire'] : ['grass'],
          })
        : pokemon,
    ),
  )
  hydrateFromStorage()
  useProgressStore.setState({
    team: { speciesIds: [] },
    wardens: { defeatedIds: [], master: false },
  })
  const dex = caughtDex(ids, shinyIds)
  useDexStore.setState({ dex, saveSoftFail: false })
  return dex
}

beforeEach(() => {
  clearSave()
  resetProgressStoreForTests()
  useDexStore.setState({ dex: {}, saveSoftFail: false })
  clearPokeCacheKey()
  resetCacheMemoryForTests()
})

afterEach(() => {
  cleanup()
  clearSave()
  resetProgressStoreForTests()
  useDexStore.setState({ dex: {}, saveSoftFail: false })
  clearPokeCacheKey()
  resetCacheMemoryForTests()
})

describe('TeamSheet', () => {
  it('shows every caught species, including more than five', () => {
    const dex = seedCaught([1, 2, 3, 4, 5, 6])
    render(<TeamSheet dex={dex} onClose={() => {}} />)

    expect(screen.getAllByRole('button', { name: /Add p\d+ to team/ })).toHaveLength(6)
  })

  it('adds three unique members, blocks a fourth, and removes a selected member', async () => {
    const user = userEvent.setup()
    const dex = seedCaught([1, 2, 3, 4])
    render(<TeamSheet dex={dex} onClose={() => {}} />)

    await user.click(screen.getByRole('button', { name: 'Add p1 to team' }))
    await user.click(screen.getByRole('button', { name: 'Add p2 to team' }))
    await user.click(screen.getByRole('button', { name: 'Add p3 to team' }))

    expect(useProgressStore.getState().team.speciesIds).toEqual([1, 2, 3])
    expect(screen.queryByRole('button', { name: 'Add p4 to team' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Add p4 to team' }))
    expect(screen.getByText('Team is full')).toBeInTheDocument()
    expect(useProgressStore.getState().team.speciesIds).toEqual([1, 2, 3])

    await user.click(screen.getByRole('button', { name: 'Remove p1 from team' }))
    expect(useProgressStore.getState().team.speciesIds).toEqual([2, 3])
    expect(screen.queryByText('Team is full')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Add p4 to team' }))
    expect(useProgressStore.getState().team.speciesIds).toEqual([2, 3, 4])
  })

  it('shows the catch-three hint for fewer than three caught', () => {
    const dex = seedCaught([1, 2])
    render(<TeamSheet dex={dex} onClose={() => {}} />)

    expect(screen.getByText('Catch 3 Pokémon to build a team.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Lock in' })).toBeDisabled()
  })

  it('persists the team through a save flush', async () => {
    const user = userEvent.setup()
    const dex = seedCaught([1, 2, 3])
    render(<TeamSheet dex={dex} onClose={() => {}} />)

    await user.click(screen.getByRole('button', { name: 'Add p1 to team' }))
    await user.click(screen.getByRole('button', { name: 'Add p2 to team' }))
    await user.click(screen.getByRole('button', { name: 'Add p3 to team' }))
    useProgressStore.getState().flushNow()

    expect(loadSave().team.speciesIds).toEqual([1, 2, 3])
  })

  it('marks shiny members and shows their type badges', () => {
    const dex = seedCaught([4], [4])
    render(<TeamSheet dex={dex} onClose={() => {}} />)

    expect(screen.getAllByLabelText('Shiny').length).toBeGreaterThan(0)
    expect(screen.getByText('Fire')).toBeInTheDocument()
  })
})
