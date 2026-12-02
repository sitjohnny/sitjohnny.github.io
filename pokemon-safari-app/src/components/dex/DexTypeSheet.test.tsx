import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DexTypeSheet } from '@/components/dex/DexTypeSheet'

afterEach(() => {
  cleanup()
})

function renderSheet(selected: string | null = null) {
  const onSelect = vi.fn()
  const onClose = vi.fn()
  render(<DexTypeSheet selected={selected} onSelect={onSelect} onClose={onClose} />)
  return { onSelect, onClose, dialog: screen.getByRole('dialog', { name: 'Filter by type' }) }
}

describe('DexTypeSheet', () => {
  it('lists every type with the current one pressed', () => {
    const { dialog } = renderSheet('fire')
    const group = within(dialog).getByRole('group', { name: 'Dex type filter' })

    expect(within(group).getByRole('button', { name: 'All types' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(within(group).getByRole('button', { name: 'Fire' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(within(group).getByRole('button', { name: 'Water' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('reports the chosen type and closes in one tap', async () => {
    const user = userEvent.setup()
    const { dialog, onSelect, onClose } = renderSheet('fire')

    await user.click(within(dialog).getByRole('button', { name: 'Water' }))

    expect(onSelect).toHaveBeenCalledWith('water')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('clears the type through All types', async () => {
    const user = userEvent.setup()
    const { dialog, onSelect } = renderSheet('fire')

    await user.click(within(dialog).getByRole('button', { name: 'All types' }))

    expect(onSelect).toHaveBeenCalledWith(null)
  })

  it('closes on Escape', async () => {
    const user = userEvent.setup()
    const { onClose } = renderSheet()

    await user.keyboard('{Escape}')

    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
