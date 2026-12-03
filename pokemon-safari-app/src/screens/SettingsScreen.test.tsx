import { MemoryRouter } from 'react-router-dom'
import userEvent from '@testing-library/user-event'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ASSET_CREDITS } from '@/data/credits'
import { mathSettingsCopy, subjectCopy } from '@/data/educationConfig'
import { privacyCopy } from '@/data/privacyCopy'
import {
  defaultMathEducationSettings,
  MATH_SETTINGS_KEY,
  persistMathEducationSettings,
} from '@/game/education/mathSettings'
import { CACHE_KEY, EDU_STATS_KEY, SAVE_KEY } from '@/services/pokeapi/keys'
import { persistSave } from '@/services/save'
import { useDexStore } from '@/store/dexStore'
import { useExploreStore } from '@/store/exploreStore'
import {
  resetProgressStoreForTests,
  useProgressStore,
} from '@/store/progressStore'
import { eraseProgress, SettingsScreen } from './SettingsScreen'

const SEEDED_CACHE = JSON.stringify({
  version: 1,
  fetchedAt: '2026-01-01T00:00:00.000Z',
  pokemon: [{ id: 1, name: 'bulbasaur' }],
})

beforeEach(() => {
  localStorage.setItem(CACHE_KEY, SEEDED_CACHE)
  localStorage.setItem(
    EDU_STATS_KEY,
    JSON.stringify({ version: 1, facts: { '7x8': { correct: 1, incorrect: 0 } } }),
  )
  persistSave({
    dex: {
      '25': {
        seen: true,
        firstEncounteredAt: '2026-07-26T12:00:00.000Z',
        firstCapturedAt: null,
        catchCount: 0,
        shinyOwned: false,
      },
    },
    explore: { x: 4, y: 5, facing: 'up' },
  })
  useDexStore.setState({
    dex: {
      '25': {
        seen: true,
        firstEncounteredAt: '2026-07-26T12:00:00.000Z',
        firstCapturedAt: null,
        catchCount: 0,
        shinyOwned: false,
      },
    },
  })
  useExploreStore.setState({ tile: { x: 4, y: 5 }, facing: 'up' })
  resetProgressStoreForTests()
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  localStorage.removeItem(SAVE_KEY)
  localStorage.removeItem(EDU_STATS_KEY)
  localStorage.removeItem(CACHE_KEY)
  localStorage.removeItem(MATH_SETTINGS_KEY)
  localStorage.removeItem('pokemon-safari:analytics:v1')
  resetProgressStoreForTests()
})

describe('SettingsScreen erase progress', () => {
  it('shows Reset Save and math settings section', () => {
    render(
      <MemoryRouter>
        <SettingsScreen />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: /^settings$/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /reset save/i })).toBeInTheDocument()
    expect(
      screen.getByRole('group', { name: mathSettingsCopy.operatorsHeading }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('group', { name: mathSettingsCopy.levelsHeading }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/safari isn’t ready yet/i)).not.toBeInTheDocument()
  })

  it('puts math levels in a vertically scrollable region', () => {
    render(
      <MemoryRouter>
        <SettingsScreen />
      </MemoryRouter>,
    )
    const levels = screen.getByRole('group', { name: mathSettingsCopy.levelsHeading })
    expect(levels.closest('.overflow-y-auto')).not.toBeNull()
  })

  it('renders operator and level controls with level descriptions', () => {
    render(
      <MemoryRouter>
        <SettingsScreen />
      </MemoryRouter>,
    )
    expect(screen.getByRole('checkbox', { name: /addition/i })).toBeChecked()
    expect(screen.getByText(/one-digit with two-digit/i)).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: /level 2/i })).toBeChecked()
  })

  it('does not allow unchecking the last operator', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <SettingsScreen />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('checkbox', { name: /addition/i }))
    await user.click(screen.getByRole('checkbox', { name: /subtraction/i }))
    await user.click(screen.getByRole('checkbox', { name: /multiplication/i }))

    const division = screen.getByRole('checkbox', { name: /division/i })
    expect(division).toBeChecked()
    await user.click(division)
    expect(division).toBeChecked()
  })

  it('eraseProgress clears save + edu-stats, keeps poke-cache, resets stores, reloads', () => {
    const reload = vi.fn()
    vi.stubGlobal('location', { ...window.location, reload })

    eraseProgress()

    expect(localStorage.getItem(SAVE_KEY)).toBeNull()
    expect(localStorage.getItem(EDU_STATS_KEY)).toBeNull()
    expect(localStorage.getItem(CACHE_KEY)).toBe(SEEDED_CACHE)
    expect(useDexStore.getState().dex).toEqual({})
    expect(useExploreStore.getState().tile).toEqual(
      expect.objectContaining({ x: expect.any(Number), y: expect.any(Number) }),
    )
    expect(reload).toHaveBeenCalledOnce()
  })

  it('eraseProgress clears math settings key', () => {
    const custom = defaultMathEducationSettings()
    custom.operators.addition = false
    custom.levels[1] = true
    persistMathEducationSettings(custom)

    const reload = vi.fn()
    vi.stubGlobal('location', { ...window.location, reload })

    eraseProgress()

    expect(localStorage.getItem(MATH_SETTINGS_KEY)).toBeNull()
    expect(reload).toHaveBeenCalledOnce()
  })

  it('Erase Progress button runs eraseProgress', async () => {
    const user = userEvent.setup()
    const reload = vi.fn()
    vi.stubGlobal('location', { ...window.location, reload })

    render(
      <MemoryRouter>
        <SettingsScreen />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: /reset save/i }))
    await user.click(screen.getByRole('button', { name: /erase progress/i }))

    expect(localStorage.getItem(SAVE_KEY)).toBeNull()
    expect(reload).toHaveBeenCalledOnce()
  })
})

describe('SettingsScreen question subjects and level', () => {
  it('keeps Math always on and Science/World off by default', () => {
    render(
      <MemoryRouter>
        <SettingsScreen />
      </MemoryRouter>,
    )

    const math = screen.getByRole('checkbox', { name: /math/i })
    expect(math).toBeChecked()
    expect(math).toBeDisabled()
    expect(screen.getByText(subjectCopy.mathAlways)).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: /science/i })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: /world/i })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: /sprout/i })).toBeChecked()
    expect(screen.getByRole('radio', { name: /explorer/i })).not.toBeChecked()
  })

  it('persists Science and World toggles to the progress store and save', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <SettingsScreen />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('checkbox', { name: /science/i }))
    await user.click(screen.getByRole('checkbox', { name: /world/i }))

    expect(useProgressStore.getState().settings.subjects).toEqual({
      science: true,
      world: true,
    })
    useProgressStore.getState().flushNow()
    const envelope = JSON.parse(localStorage.getItem(SAVE_KEY)!) as {
      data: { settings: { subjects: { science: boolean; world: boolean } } }
    }
    expect(envelope.data.settings.subjects).toEqual({ science: true, world: true })
  })

  it('changes the question level and persists it', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <SettingsScreen />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('radio', { name: /explorer/i }))

    expect(useProgressStore.getState().settings.questionLevel).toBe('explorer')
    useProgressStore.getState().flushNow()
    const envelope = JSON.parse(localStorage.getItem(SAVE_KEY)!) as {
      data: { settings: { questionLevel: string } }
    }
    expect(envelope.data.settings.questionLevel).toBe('explorer')
  })

  it('eraseProgress resets in-memory progress settings too', () => {
    const reload = vi.fn()
    vi.stubGlobal('location', { ...window.location, reload })
    useProgressStore.setState({
      settings: {
        subjects: { science: true, world: true },
        questionLevel: 'explorer',
      },
    })

    eraseProgress()

    expect(useProgressStore.getState().settings).toEqual({
      subjects: { science: false, world: false },
      questionLevel: 'sprout',
    })
    expect(reload).toHaveBeenCalledOnce()
  })
})

describe('SettingsScreen credits', () => {
  it('opens the credits details and lists every asset with artist and terms', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <SettingsScreen />
      </MemoryRouter>,
    )

    const summary = screen.getByText(subjectCopy.creditsHeading)
    const details = summary.closest('details')
    expect(details).not.toBeNull()
    expect(details!.open).toBe(false)

    await user.click(summary)
    expect(details!.open).toBe(true)

    for (const credit of ASSET_CREDITS) {
      const item = screen.getByText(credit.asset).closest('li')
      expect(item).not.toBeNull()
      expect(item!.textContent).toContain(credit.artist)
      expect(item!.textContent).toContain(credit.terms)
    }
  })
})

describe('SettingsScreen privacy', () => {
  it('offers the usage-data toggle and the privacy page link', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <SettingsScreen />
      </MemoryRouter>,
    )

    const toggle = screen.getByRole('checkbox', { name: privacyCopy.share })
    expect(toggle).toBeChecked()

    await user.click(toggle)
    expect(toggle).not.toBeChecked()
    expect(localStorage.getItem('pokemon-safari:analytics:v1')).toBe('off')
    expect(screen.getByRole('link', { name: privacyCopy.more })).toHaveAttribute(
      'href',
      '/privacy',
    )
  })
})
