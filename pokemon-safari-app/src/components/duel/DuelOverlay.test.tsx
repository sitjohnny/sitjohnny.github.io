import userEvent from '@testing-library/user-event'
import { act, cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DuelOverlay } from '@/components/duel/DuelOverlay'
import { FOREST_WARDEN } from '@/data/wardens'
import { startDuel } from '@/hooks/useDuelFlow'
import { hydrateFromStorage, resetCacheMemoryForTests } from '@/services/pokeapi/cache'
import { clearSave } from '@/services/save'
import { useDuelStore } from '@/store/duelStore'
import { resetProgressStoreForTests, useProgressStore } from '@/store/progressStore'
import {
  clearPokeCacheKey,
  makeFullRosterDtos,
  makePokemonDto,
  seedPokeCache,
} from '@/test/pokeapi-test-helpers'

const TYPES: Record<number, string[]> = {
  1: ['grass'],
  2: ['fire'],
  3: ['water'],
  4: ['fire'],
  7: ['water'],
  25: ['electric'],
}

function seedTypedRoster(): void {
  seedPokeCache(
    makeFullRosterDtos().map((pokemon) =>
      TYPES[pokemon.id]
        ? makePokemonDto(pokemon.id, { types: TYPES[pokemon.id] })
        : pokemon,
    ),
  )
  hydrateFromStorage()
}

beforeEach(() => {
  cleanup()
  clearSave()
  clearPokeCacheKey()
  resetCacheMemoryForTests()
  seedTypedRoster()
  useDuelStore.getState().close()
  resetProgressStoreForTests()
  useProgressStore.setState({ team: { speciesIds: [4, 7, 25] } })
})

afterEach(() => {
  cleanup()
  useDuelStore.getState().close()
  clearSave()
  clearPokeCacheKey()
  resetCacheMemoryForTests()
  resetProgressStoreForTests()
})

describe('DuelOverlay pre-duel card', () => {
  it('renders a focused dialog with Fern, the quote, rules strip, and both teams', () => {
    startDuel(FOREST_WARDEN.id)
    render(<DuelOverlay />)

    const dialog = screen.getByRole('dialog', { name: 'Forest Duel with Warden Fern' })
    expect(dialog).toHaveFocus()
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(screen.getAllByRole('heading', { name: 'Warden Fern' })).toHaveLength(1)
    expect(screen.getByText(`“${FOREST_WARDEN.intro}”`)).toBeInTheDocument()
    expect(screen.getByText(FOREST_WARDEN.title)).toBeInTheDocument()

    for (const label of ['Warden Pokémon', 'Your hearts', 'Super effective']) {
      expect(screen.getByText(label)).toBeInTheDocument()
    }
    expect(screen.getByLabelText("Fern's team")).toBeInTheDocument()
    expect(screen.getByLabelText('Your Chosen Team')).toBeInTheDocument()
    expect(screen.getByText('Lead')).toBeInTheDocument()
    expect(screen.getByText('Mid')).toBeInTheDocument()
    expect(screen.getByText('Ace')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Challenge' })).toBeEnabled()
  })

  it('disables Challenge below three chosen members', () => {
    useProgressStore.setState({ team: { speciesIds: [4, 7] } })
    startDuel(FOREST_WARDEN.id)
    render(<DuelOverlay />)

    expect(screen.getByRole('button', { name: 'Challenge' })).toBeDisabled()
  })

  it('opens the caught-team builder from Edit team', async () => {
    const user = userEvent.setup()
    startDuel(FOREST_WARDEN.id)
    render(<DuelOverlay />)

    await user.click(screen.getByRole('button', { name: 'Edit team' }))

    expect(screen.getByRole('dialog', { name: 'Chosen Team' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Chosen Team' })).toBeInTheDocument()
  })

  it('hands Challenge off to the teammate choice', async () => {
    const user = userEvent.setup()
    startDuel(FOREST_WARDEN.id)
    render(<DuelOverlay />)

    await user.click(screen.getByRole('button', { name: 'Challenge' }))

    expect(useDuelStore.getState().stage).toBe('choose')
    expect(screen.getByText(/Choose a teammate for this question/)).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /p(4|7|25)/ })).toHaveLength(3)
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveAttribute('data-arena', 'forest')
    expect(dialog.style.backgroundImage).toContain('forest-arena')
  })
})

describe('DuelOverlay result', () => {
  it('shows the earned Green Trail Badge on a win', () => {
    useDuelStore.setState({
      stage: 'result',
      result: 'win',
      wardenId: FOREST_WARDEN.id,
      team: [4, 7, 25],
    })
    render(<DuelOverlay />)

    expect(screen.getByRole('heading', { name: 'Green Trail earned!' })).toBeInTheDocument()
    expect(screen.getByAltText('Green Trail Badge')).toBeInTheDocument()
    expect(screen.getByText('Green Trail Badge')).toBeInTheDocument()
    expect(screen.getByText(FOREST_WARDEN.win)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument()
  })

  it('shows the grey badge and a free retry on a loss', () => {
    useDuelStore.setState({
      stage: 'result',
      result: 'lose',
      wardenId: FOREST_WARDEN.id,
      team: [4, 7, 25],
    })
    const { container } = render(<DuelOverlay />)

    expect(
      screen.getByRole('heading', { name: 'The trail keeps its secrets.' }),
    ).toBeInTheDocument()
    expect(screen.getByText(FOREST_WARDEN.lose)).toBeInTheDocument()
    expect(container.querySelector('img')).toHaveClass('grayscale')
    expect(screen.getByRole('button', { name: 'Try Again' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Leave' })).toBeInTheDocument()
  })

  it('hands a win over to the legendary reward card and closes from there', async () => {
    const user = userEvent.setup()
    useDuelStore.setState({
      stage: 'result',
      result: 'win',
      wardenId: FOREST_WARDEN.id,
      team: [4, 7, 25],
      reward: { speciesId: 144, openedTrailId: 'lake' },
    })
    render(<DuelOverlay />)

    await user.click(screen.getByRole('button', { name: 'Continue' }))

    await waitFor(() => expect(useDuelStore.getState().stage).toBe('reward'))
    expect(screen.getByText('Legendary reward')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'A legend joins you' })).toBeInTheDocument()
    expect(screen.getByText(/The Lake trail is open\./)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Back to the trail' }))
    expect(useDuelStore.getState().stage).toBe('idle')
  })

  it('renders nothing while idle and restores focus when it closes', async () => {
    const { container } = render(
      <>
        <button type="button">Outside</button>
        <DuelOverlay />
      </>,
    )
    expect(container.querySelector('[role="dialog"]')).toBeNull()

    const outside = screen.getByRole('button', { name: 'Outside' })
    outside.focus()
    act(() => startDuel(FOREST_WARDEN.id))

    const dialog = await screen.findByRole('dialog', {
      name: 'Forest Duel with Warden Fern',
    })
    await waitFor(() => expect(dialog).toHaveFocus())

    act(() => useDuelStore.getState().close())
    await waitFor(() => expect(outside).toHaveFocus())
    expect(container.querySelector('[role="dialog"]')).toBeNull()
  })
})
