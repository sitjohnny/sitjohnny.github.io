import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { QuestSheet } from '@/components/quests/QuestSheet'
import { useDexStore } from '@/store/dexStore'
import { useProgressStore } from '@/store/progressStore'
import type { DexData, QuestsSave } from '@/types/save'

function caughtDex(count: number): DexData {
  return Object.fromEntries(
    Array.from({ length: count }, (_, index) => [
      String(index + 1),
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

function quests(overrides: Partial<QuestsSave> = {}): QuestsSave {
  return {
    active: [
      {
        templateId: 'catch-water',
        kind: 'catch-type',
        target: 3,
        progress: 3,
        claimed: false,
      },
      {
        templateId: 'catch-bug',
        kind: 'catch-type',
        target: 3,
        progress: 1,
        claimed: false,
      },
      {
        templateId: 'visit-wetland',
        kind: 'explore-pocket',
        target: 1,
        progress: 0,
        claimed: false,
      },
    ],
    completedTemplateIds: [],
    stamps: [],
    lurePending: false,
    boardSeed: 1234,
    ...overrides,
  }
}

function seed({
  caught = 10,
  defeated = false,
  save = quests(),
}: {
  caught?: number
  defeated?: boolean
  save?: QuestsSave
} = {}) {
  useDexStore.setState({ dex: caughtDex(caught), saveSoftFail: false })
  useProgressStore.setState({
    quests: save,
    wardens: {
      defeatedIds: defeated ? ['forest-warden'] : [],
      master: defeated,
    },
  })
}

beforeEach(() => {
  seed()
})

afterEach(() => {
  cleanup()
  useDexStore.setState({ dex: {}, saveSoftFail: false })
  useProgressStore.setState({
    quests: quests({ active: [] }),
    wardens: { defeatedIds: [], master: false },
  })
})

describe('QuestSheet field quests', () => {
  it('lists three field quests with title, description, progress, and Claim', () => {
    render(<QuestSheet onClose={() => {}} />)

    expect(screen.getByRole('heading', { name: 'Water Watch' })).toBeInTheDocument()
    expect(screen.getByText('Catch 3 Water Pokémon in the Forest.')).toBeInTheDocument()
    expect(screen.getByText('Catch 3 Bug Pokémon in the Forest.')).toBeInTheDocument()
    expect(screen.getByText('Visit the wetland pocket.')).toBeInTheDocument()
    expect(screen.getByText('3/3')).toBeInTheDocument()
    expect(screen.getByText('1/3')).toBeInTheDocument()
    expect(screen.getByText('0/1')).toBeInTheDocument()

    const water = screen.getByRole('heading', { name: 'Water Watch' }).closest('article')!
    expect(within(water).getByRole('button', { name: 'Claim' })).toBeEnabled()
    const bug = screen.getByRole('heading', { name: 'Bug Scout' }).closest('article')!
    expect(within(bug).getByRole('button', { name: 'Claim' })).toBeDisabled()
  })

  it('claims a completed quest, stamps it, replaces it, and sets the Lure', async () => {
    const user = userEvent.setup()
    render(<QuestSheet onClose={() => {}} />)

    const water = screen.getByRole('heading', { name: 'Water Watch' }).closest('article')!
    await user.click(within(water).getByRole('button', { name: 'Claim' }))

    const state = useProgressStore.getState().quests
    expect(state.stamps).toContain('Water Watcher')
    expect(state.completedTemplateIds).toContain('catch-water')
    expect(state.lurePending).toBe(true)
    expect(state.active).toHaveLength(3)
    expect(state.active.some((entry) => entry.templateId === 'catch-water')).toBe(false)
    expect(screen.queryByRole('heading', { name: 'Water Watch' })).not.toBeInTheDocument()
    expect(screen.getByText('Lure ready: your next wild encounter is rare.')).toBeInTheDocument()
    expect(screen.getByText(/^Stamps 1/)).toBeInTheDocument()
  })

  it('does not claim an incomplete quest', async () => {
    const user = userEvent.setup()
    render(<QuestSheet onClose={() => {}} />)

    const bug = screen.getByRole('heading', { name: 'Bug Scout' }).closest('article')!
    await user.click(within(bug).getByRole('button', { name: 'Claim' }))

    expect(useProgressStore.getState().quests.stamps).toEqual([])
    expect(useProgressStore.getState().quests.lurePending).toBe(false)
    expect(screen.getByRole('heading', { name: 'Bug Scout' })).toBeInTheDocument()
  })
})

describe('QuestSheet story and Lure', () => {
  it('shows catch as current and the trail as closed before ten catches', () => {
    seed({ caught: 4 })
    render(<QuestSheet onClose={() => {}} />)

    expect(screen.getByText('4/10 caught')).toBeInTheDocument()
    expect(screen.getByText('The trail opens at 10 catches.')).toBeInTheDocument()
    expect(screen.queryByText('Open the Trail Button and talk to Fern.')).not.toBeInTheDocument()
  })

  it('opens the challenge step at ten catches but not the defeat step', () => {
    render(<QuestSheet onClose={() => {}} />)

    expect(screen.getByText('10/10 caught')).toBeInTheDocument()
    expect(
      screen.getByText('Open the Trail Button and talk to Fern.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Win the Forest Duel.')).toBeInTheDocument()
    expect(screen.queryByText('The Lake road is open.')).not.toBeInTheDocument()
  })

  it('derives the completed story and Lake road from the Warden win', () => {
    seed({ caught: 10, defeated: true })
    render(<QuestSheet onClose={() => {}} />)

    expect(screen.getByText('The Lake road is open.')).toBeInTheDocument()
    expect(screen.getByText('10/10 caught')).toBeInTheDocument()
    expect(screen.getAllByText('✓')).toHaveLength(3)
  })

  it('shows the pending Lure in the story card', () => {
    seed({ save: quests({ lurePending: true }) })
    render(<QuestSheet onClose={() => {}} />)

    expect(screen.getByText('Lure ready: your next wild encounter is rare.')).toBeInTheDocument()
  })
})

describe('QuestSheet dismissal', () => {
  it('closes on Escape', () => {
    const onClose = vi.fn()
    render(<QuestSheet onClose={onClose} />)

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('closes on a backdrop click but not inside the sheet', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<QuestSheet onClose={onClose} />)

    await user.click(screen.getByRole('heading', { name: 'Field Quests' }))
    expect(onClose).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('dialog'))
    expect(onClose).toHaveBeenCalledOnce()
  })
})
