import type { ComponentType } from 'react'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MEGA_CATALOG_LENGTH } from '@/data/megaCatalog'
import { DexHeader } from '@/components/dex/DexHeader'
import type { DexFilterState, DexModeFilter, DexStatusFilter } from '@/game/dexFilters'
import { TOTAL_ROSTER_COUNT } from '@/services/pokeapi/keys'

type DexHeaderTestProps = {
  seen: number
  caught: number
  denominator: number
  filter: DexFilterState
  onStatusChange: (status: DexStatusFilter) => void
  onModeChange: (mode: DexModeFilter) => void
  onOpenTypePicker: () => void
  teamCount?: number
  onOpenTeam?: () => void
  badgeEarned?: boolean
}

const TestDexHeader = DexHeader as unknown as ComponentType<DexHeaderTestProps>

afterEach(() => {
  cleanup()
})

function renderHeader(
  overrides: Partial<
    Pick<DexHeaderTestProps, 'seen' | 'caught' | 'denominator' | 'filter'>
  > = {},
) {
  const onModeChange = vi.fn()
  const filter: DexFilterState = overrides.filter ?? {
    status: 'all',
    type: null,
    mode: 'all',
  }

  render(
    <TestDexHeader
      seen={overrides.seen ?? 0}
      caught={overrides.caught ?? 0}
      denominator={overrides.denominator ?? TOTAL_ROSTER_COUNT}
      filter={filter}
      onStatusChange={() => {}}
      onModeChange={onModeChange}
      onOpenTypePicker={() => {}}
    />,
  )

  return { onModeChange }
}

describe('DexHeader mode filters', () => {
  it('shows Seen/Caught over the mega denominator in mega mode', () => {
    renderHeader({
      seen: 1,
      caught: 0,
      denominator: MEGA_CATALOG_LENGTH,
      filter: { status: 'all', type: null, mode: 'mega' },
    })

    expect(
      screen.getByRole('group', { name: `Seen 1 of ${MEGA_CATALOG_LENGTH}` }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('group', { name: `Caught 0 of ${MEGA_CATALOG_LENGTH}` }),
    ).toBeInTheDocument()
  })

  it('renders mode chips and reports mode changes', async () => {
    const user = userEvent.setup()
    const { onModeChange } = renderHeader()

    const group = screen.getByRole('group', { name: 'Dex mode filter' })
    expect(within(group).getByRole('button', { name: 'All dexes' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(within(group).getByRole('button', { name: 'National' })).toBeInTheDocument()

    await user.click(within(group).getByRole('button', { name: 'Mega' }))

    expect(onModeChange).toHaveBeenCalledWith('mega')
  })
})

describe('DexHeader team and badge', () => {
  it('renders the Chosen Team count and opens the team sheet', async () => {
    const user = userEvent.setup()
    const onOpenTeam = vi.fn()
    render(
      <TestDexHeader
        seen={0}
        caught={0}
        denominator={TOTAL_ROSTER_COUNT}
        filter={{ status: 'all', type: null, mode: 'all' }}
        onStatusChange={() => {}}
        onModeChange={() => {}}
        onOpenTypePicker={() => {}}
        teamCount={2}
        onOpenTeam={onOpenTeam}
      />,
    )

    const button = screen.getByRole('button', { name: 'Team 2/3' })
    expect(button).toHaveAttribute('aria-haspopup', 'dialog')
    await user.click(button)
    expect(onOpenTeam).toHaveBeenCalledTimes(1)
  })

  it('hides the Green Trail Badge until the Warden is defeated', () => {
    const props = {
      seen: 0,
      caught: 0,
      denominator: TOTAL_ROSTER_COUNT,
      filter: { status: 'all' as const, type: null, mode: 'all' as const },
      onStatusChange: () => {},
      onModeChange: () => {},
      onOpenTypePicker: () => {},
    }
    const { rerender } = render(<TestDexHeader {...props} badgeEarned={false} />)
    expect(screen.queryByText('Green Trail Badge')).not.toBeInTheDocument()

    rerender(<TestDexHeader {...props} badgeEarned />)
    expect(screen.getByText('Green Trail Badge')).toBeInTheDocument()
    expect(
      screen.getByRole('status', { name: 'Green Trail Badge earned' }),
    ).toBeInTheDocument()
  })
})

describe('DexHeader type picker trigger', () => {
  it('names the active type and opens the picker', async () => {
    const user = userEvent.setup()
    const onOpenTypePicker = vi.fn()

    render(
      <TestDexHeader
        seen={0}
        caught={0}
        denominator={TOTAL_ROSTER_COUNT}
        filter={{ status: 'all', type: 'fire', mode: 'all' }}
        onStatusChange={() => {}}
        onModeChange={() => {}}
        onOpenTypePicker={onOpenTypePicker}
      />,
    )

    const trigger = screen.getByRole('button', { name: 'Fire' })
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')

    await user.click(trigger)

    expect(onOpenTypePicker).toHaveBeenCalledTimes(1)
  })

  it('falls back to All types when no type is filtered', () => {
    renderHeader()
    expect(screen.getByRole('button', { name: 'All types' })).toBeInTheDocument()
  })
})
