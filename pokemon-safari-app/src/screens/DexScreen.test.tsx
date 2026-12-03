import { MemoryRouter } from 'react-router-dom'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { BottomNav } from '@/components/BottomNav'
import { MEGA_CATALOG_LENGTH } from '@/data/megaCatalog'
import { hydrateFromStorage, resetCacheMemoryForTests } from '@/services/pokeapi/cache'
import { SAVE_KEY, TOTAL_ROSTER_COUNT } from '@/services/pokeapi/keys'
import { clearSave } from '@/services/save'
import { DexScreen } from '@/screens/DexScreen'
import { useUiStore } from '@/store'
import { useDexStore } from '@/store/dexStore'
import { resetProgressStoreForTests, useProgressStore } from '@/store/progressStore'
import {
  clearPokeCacheKey,
  makeFullRosterDtos,
  makePokemonDto,
  seedPokeCache,
} from '@/test/pokeapi-test-helpers'

function resetDexForTests() {
  useDexStore.setState({ dex: {}, saveSoftFail: false })
  useDexStore.getState().flushNow()
  localStorage.removeItem(SAVE_KEY)
}

afterEach(() => {
  cleanup()
  clearPokeCacheKey()
  resetCacheMemoryForTests()
  useUiStore.setState({ dexSheetOpen: false })
  resetDexForTests()
  clearSave()
  resetProgressStoreForTests()
})

beforeEach(() => {
  clearPokeCacheKey()
  resetCacheMemoryForTests()
  useUiStore.setState({ dexSheetOpen: false })
  resetDexForTests()
  clearSave()
  resetProgressStoreForTests()
  seedPokeCache(
    makeFullRosterDtos().map((pokemon) =>
      pokemon.id === 25
        ? {
            ...pokemon,
            name: 'pikachu',
          }
        : pokemon,
    ),
  )
  hydrateFromStorage()
})

function renderDex() {
  return render(
    <MemoryRouter basename="/pokemon-safari" initialEntries={['/pokemon-safari/dex']}>
      <DexScreen />
    </MemoryRouter>,
  )
}

function dexTileButtons() {
  return screen
    .getAllByRole('button')
    .filter((el) =>
      /Pokémon #\d{3}|#\d{3}/.test(el.getAttribute('aria-label') ?? el.textContent ?? ''),
    )
}

function renderDexWithNav() {
  return render(
    <MemoryRouter basename="/pokemon-safari" initialEntries={['/pokemon-safari/dex']}>
      <DexScreen />
      <BottomNav />
    </MemoryRouter>,
  )
}

describe('DexScreen browse + stub sheet (DEX-03)', () => {
  it('renders Pokédex heading and expanded All mode counters', () => {
    renderDex()
    expect(screen.getByRole('heading', { name: 'Pokédex' })).toBeInTheDocument()
    expect(
      screen.getByRole('group', { name: `Seen 0 of ${TOTAL_ROSTER_COUNT}` }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('group', { name: `Caught 0 of ${TOTAL_ROSTER_COUNT}` }),
    ).toBeInTheDocument()
  })

  it('renders National Dex tile buttons and no EmptyState placeholder', () => {
    renderDex()
    const tiles = dexTileButtons()
    expect(tiles.length).toBe(TOTAL_ROSTER_COUNT)
    expect(screen.queryByText('Safari isn’t ready yet')).not.toBeInTheDocument()
  })

  it('tap uncaught opens dialog with ???, types, and Not caught yet; Close dismisses', async () => {
    const user = userEvent.setup()
    renderDex()

    const tile =
      screen.queryByRole('button', { name: /Pokémon #025/i }) ??
      screen.getByRole('button', { name: /#025/ })
    await user.click(tile)

    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText('???')).toBeInTheDocument()
    expect(
      within(dialog).getByText(
        'Not caught yet. Catch one in the grass to reveal this entry.',
      ),
    ).toBeInTheDocument()
    expect(within(dialog).queryByText(/pikachu/i)).not.toBeInTheDocument()
    // Types stay visible: the grid filter already narrows by type.
    expect(within(dialog).getByText('Normal')).toBeInTheDocument()
    expect(within(dialog).queryByText(/Mouse Pokémon/)).not.toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('marks Main nav inert while the stub sheet is open and clears it after Close', async () => {
    const user = userEvent.setup()
    renderDexWithNav()

    const tile = screen.getByRole('button', { name: /Pokémon #025/i })
    await user.click(tile)
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    const navOpen = document.querySelector('nav[aria-label="Main"]')
    expect(navOpen).not.toBeNull()
    expect(navOpen!.hasAttribute('inert')).toBe(true)

    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    const navClosed = document.querySelector('nav[aria-label="Main"]')
    expect(navClosed).not.toBeNull()
    expect(navClosed!.hasAttribute('inert')).toBe(false)
  })

  it('seeded catch lifts silhouette and increments Caught counter (DEX-01)', () => {
    useDexStore.setState({
      dex: {
        '25': {
          seen: true,
          catchCount: 1,
          firstEncounteredAt: '2026-01-01T00:00:00.000Z',
          firstCapturedAt: '2026-01-01T00:00:00.000Z',
          shinyOwned: false,
        },
      },
      saveSoftFail: false,
    })
    renderDex()

    expect(
      screen.getByRole('group', { name: `Seen 1 of ${TOTAL_ROSTER_COUNT}` }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('group', { name: `Caught 1 of ${TOTAL_ROSTER_COUNT}` }),
    ).toBeInTheDocument()
    const tile = screen.getByRole('button', { name: /#025 Pikachu/i })
    const img = within(tile).getByRole('img')
    expect(img.className).not.toMatch(/sprite-silhouette/)
    expect(img).toHaveAttribute('src', 'https://example.test/25.png')
  })
})

describe('DexScreen filters (DEX filters)', () => {
  it('Missing filter shows fewer tiles when some species are caught', async () => {
    const user = userEvent.setup()
    useDexStore.setState({
      dex: {
        '25': {
          seen: true,
          catchCount: 1,
          firstEncounteredAt: '2026-01-01T00:00:00.000Z',
          firstCapturedAt: '2026-01-01T00:00:00.000Z',
          shinyOwned: false,
        },
      },
      saveSoftFail: false,
    })
    renderDex()
    expect(dexTileButtons().length).toBe(TOTAL_ROSTER_COUNT)

    await user.click(screen.getByRole('button', { name: 'Missing' }))
    expect(dexTileButtons().length).toBe(TOTAL_ROSTER_COUNT - 1)
  })

  it('Shiny filter with no shinies shows empty-state heading', async () => {
    const user = userEvent.setup()
    renderDex()
    await user.click(screen.getByRole('button', { name: 'Shiny' }))
    expect(
      screen.getByRole('heading', { name: 'No shiny catches yet.' }),
    ).toBeInTheDocument()
    expect(dexTileButtons().length).toBe(0)
  })

  it('Mega mode shows the mega denominator and only Mega roster tiles', async () => {
    const user = userEvent.setup()
    renderDex()

    await user.click(screen.getByRole('button', { name: 'Mega' }))

    expect(
      screen.getByRole('group', { name: `Seen 0 of ${MEGA_CATALOG_LENGTH}` }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('group', { name: `Caught 0 of ${MEGA_CATALOG_LENGTH}` }),
    ).toBeInTheDocument()
    expect(dexTileButtons().length).toBe(MEGA_CATALOG_LENGTH)
  })

  function seedFireSpecies() {
    seedPokeCache(
      makeFullRosterDtos().map((pokemon) =>
        pokemon.id === 4 || pokemon.id === 6 ? { ...pokemon, types: ['fire'] } : pokemon,
      ),
    )
    hydrateFromStorage()
  }

  it('type picker filters an empty dex by type and keeps the nav inert while open', async () => {
    const user = userEvent.setup()
    seedFireSpecies()
    renderDexWithNav()

    await user.click(screen.getByRole('button', { name: 'All types' }))
    const dialog = screen.getByRole('dialog', { name: 'Filter by type' })
    expect(document.querySelector('nav[aria-label="Main"]')!.hasAttribute('inert')).toBe(
      true,
    )

    await user.click(within(dialog).getByRole('button', { name: 'Fire' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(document.querySelector('nav[aria-label="Main"]')!.hasAttribute('inert')).toBe(
      false,
    )
    expect(dexTileButtons()).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Fire' })).toBeInTheDocument()
  })

  it('Missing + type shows uncaught species of that type for a new trainer', async () => {
    const user = userEvent.setup()
    seedFireSpecies()
    renderDex()

    await user.click(screen.getByRole('button', { name: 'Missing' }))
    expect(dexTileButtons()).toHaveLength(TOTAL_ROSTER_COUNT)

    await user.click(screen.getByRole('button', { name: 'All types' }))
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Fire' }),
    )

    expect(dexTileButtons()).toHaveLength(2)
  })

  it('type filter with no matching species shows the empty copy', async () => {
    const user = userEvent.setup()
    renderDex()

    await user.click(screen.getByRole('button', { name: 'All types' }))
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Fire' }),
    )

    expect(dexTileButtons()).toHaveLength(0)
    expect(screen.getByRole('heading', { name: 'No Fire Pokémon.' })).toBeInTheDocument()
  })

  it('Mega mode progress ignores caught National species', async () => {
    const user = userEvent.setup()
    useDexStore.setState({
      dex: {
        '25': {
          seen: true,
          catchCount: 1,
          firstEncounteredAt: '2026-01-01T00:00:00.000Z',
          firstCapturedAt: '2026-01-01T00:00:00.000Z',
          shinyOwned: false,
        },
      },
      saveSoftFail: false,
    })
    renderDex()

    await user.click(screen.getByRole('button', { name: 'Mega' }))

    expect(
      screen.getByRole('group', { name: `Seen 0 of ${MEGA_CATALOG_LENGTH}` }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('group', { name: `Caught 0 of ${MEGA_CATALOG_LENGTH}` }),
    ).toBeInTheDocument()
  })
})

describe('DexScreen Chosen Team and badge row', () => {
  function caughtEntries(ids: number[]) {
    return Object.fromEntries(
      ids.map((id) => [
        String(id),
        {
          seen: true,
          firstEncounteredAt: '2026-01-01T00:00:00.000Z',
          firstCapturedAt: '2026-01-01T00:00:00.000Z',
          catchCount: 1,
          shinyOwned: false,
        },
      ]),
    )
  }

  it('shows the team count and opens the Chosen Team sheet', async () => {
    const user = userEvent.setup()
    useProgressStore.setState({
      team: { speciesIds: [1, 2] },
      wardens: { defeatedIds: [], master: false },
    })
    renderDex()

    await user.click(screen.getByRole('button', { name: 'Team 2/3' }))

    expect(screen.getByRole('dialog', { name: 'Chosen Team' })).toBeInTheDocument()
    expect(screen.getByText('Catch 3 Pokémon to build a team.')).toBeInTheDocument()
  })

  it('lists every caught species in the team builder, not just five', async () => {
    const user = userEvent.setup()
    useDexStore.setState({
      dex: caughtEntries([1, 2, 3, 4, 5, 6]),
      saveSoftFail: false,
    })
    renderDex()

    await user.click(screen.getByRole('button', { name: 'Team 0/3' }))

    expect(screen.getAllByRole('button', { name: /Add p\d+ to team/ })).toHaveLength(6)
  })

  it('marks Main nav inert while the team sheet is open and clears it on close', async () => {
    const user = userEvent.setup()
    renderDexWithNav()

    await user.click(screen.getByRole('button', { name: 'Team 0/3' }))
    const navOpen = document.querySelector('nav[aria-label="Main"]')
    expect(navOpen).not.toBeNull()
    expect(navOpen!.hasAttribute('inert')).toBe(true)

    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog', { name: 'Chosen Team' })).not.toBeInTheDocument()
    const navClosed = document.querySelector('nav[aria-label="Main"]')
    expect(navClosed).not.toBeNull()
    expect(navClosed!.hasAttribute('inert')).toBe(false)
  })

  it('shows the Green Trail Badge only after Fern is defeated', () => {
    const { rerender } = renderDex()
    expect(screen.queryByText('Green Trail Badge')).not.toBeInTheDocument()

    useProgressStore.setState({
      wardens: { defeatedIds: ['forest-warden'], master: true },
    })
    rerender(
      <MemoryRouter basename="/pokemon-safari" initialEntries={['/pokemon-safari/dex']}>
        <DexScreen />
      </MemoryRouter>,
    )

    expect(screen.getByText('Green Trail Badge')).toBeInTheDocument()
  })
})

describe('DexScreen caught detail + quota (DEX-01/02/03, D-21)', () => {
  function seedCaughtPikachu(
    overrides: { shinyOwned?: boolean; flavorText?: string | null } = {},
  ) {
    const flavorText =
      overrides.flavorText === undefined
        ? 'When several of these Pokémon gather, their electricity can cause lightning storms.'
        : overrides.flavorText
    seedPokeCache(
      makeFullRosterDtos().map((pokemon) =>
        makePokemonDto(pokemon.id, {
          ...pokemon,
          name: pokemon.id === 25 ? 'pikachu' : pokemon.name,
          flavorText: pokemon.id === 25 ? flavorText : pokemon.flavorText,
          ...(pokemon.id === 25
            ? {
                types: ['electric'],
                genus: 'Mouse Pokémon',
                height: 4,
                weight: 60,
                sprites: {
                  front_default: 'https://example.test/25.png',
                  front_shiny: 'https://example.test/s25.png',
                  official_artwork: 'https://example.test/art/25.png',
                },
              }
            : {}),
        }),
      ),
    )
    hydrateFromStorage()
    useDexStore.setState({
      dex: {
        '25': {
          seen: true,
          catchCount: 2,
          firstEncounteredAt: '2026-07-26T12:00:00.000Z',
          firstCapturedAt: '2026-07-25T12:00:00.000Z',
          shinyOwned: overrides.shinyOwned ?? false,
        },
      },
      saveSoftFail: false,
    })
  }

  it('opening a caught tile shows lore fields and Close', async () => {
    const user = userEvent.setup()
    seedCaughtPikachu()
    renderDex()

    await user.click(screen.getByRole('button', { name: /#025 Pikachu/i }))
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: /pikachu/i })).toBeInTheDocument()
    expect(within(dialog).getByText('#025')).toBeInTheDocument()
    expect(within(dialog).getByText('Mouse Pokémon')).toBeInTheDocument()
    expect(within(dialog).getByText('Electric')).toBeInTheDocument()
    expect(within(dialog).getByRole('img', { name: /pikachu/i })).toHaveAttribute(
      'src',
      'https://example.test/art/25.png',
    )
    expect(within(dialog).getByText('0.4 m')).toBeInTheDocument()
    expect(within(dialog).getByText('6.0 kg')).toBeInTheDocument()
    expect(
      within(dialog).getByText(/electricity can cause lightning storms/i),
    ).toBeInTheDocument()
    expect(within(dialog).getByText(/Caught:\s*2/)).toBeInTheDocument()
    expect(within(dialog).getByText(/First seen:/)).toBeInTheDocument()
    expect(within(dialog).getByText(/First caught:/)).toBeInTheDocument()
    expect(within(dialog).queryByText('???')).not.toBeInTheDocument()
  })

  it('null flavor shows placeholder; shinyOwned exposes Show normal toggle', async () => {
    const user = userEvent.setup()
    seedCaughtPikachu({ shinyOwned: true, flavorText: null })
    renderDex()

    await user.click(screen.getByRole('button', { name: /#025 Pikachu.*shiny owned/i }))
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText('No Pokédex entry yet.')).toBeInTheDocument()
    expect(
      within(dialog).getByRole('button', { name: 'Show normal' }),
    ).toBeInTheDocument()
  })

  it('saveSoftFail shows Pokédex quota copy and Got it dismisses', async () => {
    const user = userEvent.setup()
    useDexStore.setState({ saveSoftFail: true })
    renderDex()

    const quotaCopy =
      'Couldn\u2019t save your Pokédex on this device. You can still play this visit.'
    expect(screen.getByText(quotaCopy)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Got it' }))
    expect(screen.queryByText(quotaCopy)).not.toBeInTheDocument()
    expect(useDexStore.getState().saveSoftFail).toBe(false)
  })

  it('marks Main nav inert while the caught sheet is open and clears it after Close', async () => {
    const user = userEvent.setup()
    seedCaughtPikachu()
    renderDexWithNav()

    await user.click(screen.getByRole('button', { name: /#025 Pikachu/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    const navOpen = document.querySelector('nav[aria-label="Main"]')
    expect(navOpen).not.toBeNull()
    expect(navOpen!.hasAttribute('inert')).toBe(true)

    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    const navClosed = document.querySelector('nav[aria-label="Main"]')
    expect(navClosed).not.toBeNull()
    expect(navClosed!.hasAttribute('inert')).toBe(false)
  })
})
