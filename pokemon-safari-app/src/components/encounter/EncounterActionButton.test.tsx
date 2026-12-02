import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  EncounterActionButton,
  encounterTapSlopPx,
} from '@/components/encounter/EncounterActionButton'

function renderButton(disabled = false) {
  const onActivate = vi.fn()
  render(
    <EncounterActionButton onActivate={onActivate} disabled={disabled}>
      Capture
    </EncounterActionButton>,
  )
  const button = screen.getByRole('button', { name: 'Capture' })
  return { onActivate, button }
}

/** A real pointer tap: press and release without moving. */
function tap(button: HTMLElement) {
  fireEvent.pointerDown(button, { clientX: 10, clientY: 10 })
  fireEvent.pointerUp(button, { clientX: 10, clientY: 10 })
  fireEvent.click(button, { detail: 1 })
}

/** Drag the press by `dy` px and release, then deliver the trailing click. */
function swipe(button: HTMLElement, dy: number) {
  fireEvent.pointerDown(button, { clientX: 10, clientY: 10 })
  fireEvent.pointerMove(button, { clientX: 10, clientY: 10 + dy })
  fireEvent.pointerUp(button, { clientX: 10, clientY: 10 + dy })
  fireEvent.click(button, { detail: 1 })
}

describe('EncounterActionButton — only a deliberate tap activates', () => {
  afterEach(() => {
    cleanup()
  })

  it('activates on a stationary tap', () => {
    const { onActivate, button } = renderButton()
    tap(button)
    expect(onActivate).toHaveBeenCalledTimes(1)
  })

  it('ignores a swipe whose tail arrives as a click (mobile scroll ghost tap)', () => {
    const { onActivate, button } = renderButton()
    swipe(button, 80)
    expect(onActivate).not.toHaveBeenCalled()
  })

  it('still activates exactly up to the touch slop', () => {
    const { onActivate, button } = renderButton()
    swipe(button, encounterTapSlopPx)
    expect(onActivate).toHaveBeenCalledTimes(1)
  })

  it('ignores movement one px past the touch slop', () => {
    const { onActivate, button } = renderButton()
    swipe(button, encounterTapSlopPx + 1)
    expect(onActivate).not.toHaveBeenCalled()
  })

  it('ignores a drag that leaves the button and comes back', () => {
    const { onActivate, button } = renderButton()
    fireEvent.pointerDown(button, { clientX: 10, clientY: 10 })
    fireEvent.pointerMove(button, { clientX: 10, clientY: 200 })
    fireEvent.pointerMove(button, { clientX: 10, clientY: 10 })
    fireEvent.pointerUp(button, { clientX: 10, clientY: 10 })
    fireEvent.click(button, { detail: 1 })
    expect(onActivate).not.toHaveBeenCalled()
  })

  it('ignores a click the browser delivered after taking the gesture over', () => {
    const { onActivate, button } = renderButton()
    fireEvent.pointerDown(button, { clientX: 10, clientY: 10 })
    fireEvent.pointerCancel(button, { clientX: 10, clientY: 10 })
    fireEvent.click(button, { detail: 1 })
    expect(onActivate).not.toHaveBeenCalled()
  })

  it('ignores a second finger joining the press (two-finger scroll)', () => {
    const { onActivate, button } = renderButton()
    fireEvent.pointerDown(button, { clientX: 10, clientY: 10, pointerId: 1 })
    fireEvent.pointerDown(button, { clientX: 14, clientY: 14, pointerId: 2 })
    fireEvent.pointerUp(button, { clientX: 14, clientY: 14, pointerId: 2 })
    fireEvent.pointerUp(button, { clientX: 10, clientY: 10, pointerId: 1 })
    fireEvent.click(button, { detail: 1 })
    expect(onActivate).not.toHaveBeenCalled()
  })

  it('still activates on a deliberate tap after a blocked swipe', () => {
    const { onActivate, button } = renderButton()
    swipe(button, 80)
    tap(button)
    expect(onActivate).toHaveBeenCalledTimes(1)
  })

  it('still activates when a previous press ended with no click', () => {
    const { onActivate, button } = renderButton()
    fireEvent.pointerDown(button, { clientX: 10, clientY: 10 })
    fireEvent.pointerUp(button, { clientX: 10, clientY: 10 })
    tap(button)
    expect(onActivate).toHaveBeenCalledTimes(1)
  })

  it('still activates when a scroll happened before the press started', () => {
    const { onActivate, button } = renderButton()
    fireEvent.scroll(window)
    tap(button)
    expect(onActivate).toHaveBeenCalledTimes(1)
  })

  it('ignores a click when the pane scrolled during that same press', () => {
    const { onActivate, button } = renderButton()
    fireEvent.pointerDown(button, { clientX: 10, clientY: 10 })
    fireEvent.scroll(window)
    fireEvent.pointerUp(button, { clientX: 10, clientY: 10 })
    fireEvent.click(button, { detail: 1 })
    expect(onActivate).not.toHaveBeenCalled()
  })

  it('keeps keyboard and assistive activation working (detail 0)', () => {
    const { onActivate, button } = renderButton()
    fireEvent.click(button)
    expect(onActivate).toHaveBeenCalledTimes(1)
  })

  it('ignores a synthetic click that carries no press', () => {
    const { onActivate, button } = renderButton()
    fireEvent.click(button, { detail: 1 })
    expect(onActivate).not.toHaveBeenCalled()
  })

  it('never activates while disabled', () => {
    const { onActivate, button } = renderButton(true)
    tap(button)
    expect(onActivate).not.toHaveBeenCalled()
  })
})
