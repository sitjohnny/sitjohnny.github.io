import {
  useEffect,
  useRef,
  type ComponentProps,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { PixelButton } from '@/components/PixelButton'

/** Movement beyond this many px is a scroll/drag, not a tap (platform touch slop). */
export const encounterTapSlopPx = 12

type PixelButtonProps = ComponentProps<typeof PixelButton>

export type EncounterActionButtonProps = {
  children: ReactNode
  onActivate: () => void
  variant?: PixelButtonProps['variant']
  className?: string
  disabled?: boolean
}

/** The press currently tracked on this button; replaced by the next press. */
type Press = {
  readonly x: number
  readonly y: number
  /** The finger travelled past the tap slop, or a second finger joined. */
  moved: boolean
  /** The encounter pane scrolled while this press was down. */
  scrolled: boolean
  /** The pointer came up (or was cancelled); the click may still follow. */
  released: boolean
}

/**
 * Encounter action button (Submit Answer / Capture) that only reacts to a
 * deliberate tap.
 *
 * Mobile browsers can deliver the end of a scroll/drag as a `click` on the
 * element under the finger. Treating that as a tap lets a swipe submit an
 * answer or throw the ball — the "scroll and it catches the Pokémon" bypass.
 * A click is therefore ignored only when that same press moved past the touch
 * slop, was taken over by the browser, or scrolled the pane; a tap after an
 * unrelated scroll still works. Keyboard and assistive activation
 * (`detail === 0`) always works.
 */
export function EncounterActionButton({
  children,
  onActivate,
  variant,
  className,
  disabled,
}: EncounterActionButtonProps) {
  const pressRef = useRef<Press | null>(null)

  useEffect(() => {
    function onScroll(): void {
      // Scroll events do not bubble; capture them from the encounter pane so a
      // press that pans the card counts as a scroll, not a tap.
      const press = pressRef.current
      if (press !== null) {
        press.scrolled = true
      }
    }
    window.addEventListener('scroll', onScroll, { capture: true, passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll, { capture: true })
    }
  }, [])

  function beginPress(event: ReactPointerEvent<HTMLButtonElement>): void {
    const press = pressRef.current
    if (press !== null && !press.released) {
      // A second finger is a pinch/scroll gesture, never a tap.
      press.moved = true
      return
    }
    pressRef.current = {
      x: event.clientX,
      y: event.clientY,
      moved: false,
      scrolled: false,
      released: false,
    }
    // Track an out-and-back drag that leaves and re-enters the button.
    // jsdom (and some older engines) lack pointer capture — skip when unavailable.
    if (typeof event.currentTarget.setPointerCapture === 'function') {
      event.currentTarget.setPointerCapture(event.pointerId)
    }
  }

  function trackPress(event: ReactPointerEvent<HTMLButtonElement>): void {
    const press = pressRef.current
    if (press === null) {
      return
    }
    if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > encounterTapSlopPx) {
      press.moved = true
    }
  }

  function endPress(): void {
    const press = pressRef.current
    if (press === null) {
      return
    }
    // Keep the press until its click arrives; the next press replaces it.
    press.released = true
  }

  /** The browser took the gesture over (scroll/drag): it is no longer a tap. */
  function cancelPress(): void {
    const press = pressRef.current
    if (press !== null) {
      press.moved = true
      press.released = true
    }
  }

  function handleClick(event: ReactMouseEvent<HTMLButtonElement>): void {
    const press = pressRef.current
    pressRef.current = null
    if (disabled) {
      return
    }
    // Keyboard and assistive activation carry no press behind them.
    if (event.detail === 0) {
      onActivate()
      return
    }
    if (press === null || press.moved || press.scrolled) {
      return
    }
    onActivate()
  }

  return (
    <PixelButton
      type="button"
      variant={variant}
      className={className}
      disabled={disabled}
      onPointerDown={beginPress}
      onPointerMove={trackPress}
      onPointerUp={endPress}
      onPointerCancel={cancelPress}
      onClick={handleClick}
    >
      {children}
    </PixelButton>
  )
}
