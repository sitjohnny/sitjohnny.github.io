import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { TrailButton } from '@/components/map/TrailButton'
import { FOREST_WARDEN } from '@/data/wardens'
import type { WardenInteraction } from '@/hooks/useWardenInteraction'

function makeInteraction(
  overrides: Partial<WardenInteraction> = {},
): WardenInteraction {
  return {
    progress: 4,
    threshold: 10,
    ready: false,
    eligible: false,
    panelOpen: false,
    togglePanel: vi.fn(),
    closePanel: vi.fn(),
    openDuel: vi.fn(),
    team: [],
    defeated: false,
    warden: FOREST_WARDEN,
    biome: 'forest',
    trails: [
      { biome: 'forest', name: 'Forest', unlocked: true, current: true, lockReason: null },
      {
        biome: 'lake',
        name: 'Lake',
        unlocked: false,
        current: false,
        lockReason: 'Defeat Warden Fern to open this trail.',
      },
      {
        biome: 'mountain',
        name: 'Mountain',
        unlocked: false,
        current: false,
        lockReason: 'Defeat Warden Brook to open this trail.',
      },
    ],
    travelTo: vi.fn(),
    ...overrides,
  }
}

function pips(button: HTMLElement): HTMLElement[] {
  return Array.from(button.querySelectorAll<HTMLElement>('.h-1\\.5'))
}

afterEach(cleanup)

describe('TrailButton', () => {
  it('reads real progress into the count and ten pips', () => {
    render(<TrailButton interaction={makeInteraction({ progress: 4 })} />)

    const button = screen.getByRole('button', {
      name: 'Forest trail progress, 4 of 10 sightings',
    })
    expect(button).toHaveAttribute('data-ready', 'false')
    expect(button).toHaveTextContent('4/10')
    expect(pips(button)).toHaveLength(10)
    expect(pips(button).filter((pip) => pip.className.includes('bg-secondary'))).toHaveLength(4)
    expect(screen.queryByRole('button', { name: 'Talk' })).not.toBeInTheDocument()
  })

  it('toggles the closed panel and shows the catch hint with no Talk action', async () => {
    const user = userEvent.setup()
    const interaction = makeInteraction({ progress: 4, panelOpen: true })
    render(<TrailButton interaction={interaction} />)

    expect(screen.getByText('Trail closed')).toBeInTheDocument()
    expect(
      screen.getByText('Catch 10 Pokémon on this trail to call the Warden. You have 4.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('The Forest trail counts only what you catch here.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Talk' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(interaction.togglePanel).toHaveBeenCalledOnce()
  })

  it('marks the ready state gold with a ! and an accessible ready name', () => {
    render(
      <TrailButton
        interaction={makeInteraction({ progress: 10, ready: true, eligible: true })}
      />,
    )

    const button = screen.getByRole('button', {
      name: 'Forest trail ready, 10 of 10 sightings',
    })
    expect(button).toHaveAttribute('data-ready', 'true')
    expect(button.className).toContain('trail-button--ready')
    expect(button.className).toContain('bg-accent')
    expect(button).toHaveTextContent('!')
    expect(pips(button).every((pip) => pip.className.includes('bg-secondary'))).toBe(true)
  })

  it('shows Fern, Talk, and Close in the ready panel and wires Talk to the duel', async () => {
    const user = userEvent.setup()
    const interaction = makeInteraction({
      progress: 10,
      ready: true,
      eligible: true,
      panelOpen: true,
    })
    render(<TrailButton interaction={interaction} />)

    expect(screen.getByText('Warden Fern')).toBeInTheDocument()
    expect(screen.getByText('Keeper of the Green Trail')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Talk' }))
    expect(interaction.openDuel).toHaveBeenCalledOnce()

    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(interaction.togglePanel).toHaveBeenCalledOnce()
  })

  it('keeps the trigger at least 44px in both dimensions', () => {
    render(<TrailButton interaction={makeInteraction()} />)
    const button = screen.getByRole('button', {
      name: 'Forest trail progress, 4 of 10 sightings',
    })
    expect(button.className).toContain('min-h-11')
    expect(button.className).toContain('min-w-11')
  })
})
