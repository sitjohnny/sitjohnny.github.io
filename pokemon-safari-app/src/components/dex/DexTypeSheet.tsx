import { useEffect, useRef } from 'react'
import { DEX_TYPE_FILTER_OPTIONS } from '@/data/dexFilterCopy'
import { typeColors, typeLabel } from '@/data/typeColors'

type DexTypeSheetProps = {
  selected: string | null
  onSelect: (type: string | null) => void
  onClose: () => void
}

/**
 * Type picker (DEX filters). Docked bottom sheet so the 19 types stay scannable
 * and the Dex header stops growing: adding a type costs a row here, not width in
 * the header. Selecting applies and closes in one tap.
 */
export function DexTypeSheet({ selected, onSelect, onClose }: DexTypeSheetProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    dialogRef.current?.focus()

    return () => {
      const previous = previousFocusRef.current
      previousFocusRef.current = null
      if (previous?.isConnected) {
        previous.focus()
      }
    }
  }, [])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const options: (string | null)[] = [null, ...DEX_TYPE_FILTER_OPTIONS]

  // Fixed, not absolute: the sheet has to cover the bottom nav the screen makes inert.
  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dex-type-heading"
      tabIndex={-1}
      className="encounter-scrim fixed inset-0 z-30 flex flex-col justify-end"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div className="max-h-[85%] w-full overflow-y-auto rounded-t-lg border-2 border-b-0 border-text bg-surface px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-4">
        <h2
          id="dex-type-heading"
          className="mb-2 font-[family-name:var(--font-display)] text-[18px] font-bold leading-[1.2] tracking-[0.02em] text-text"
        >
          Filter by type
        </h2>
        <p className="mb-2 font-[family-name:var(--font-label)] text-[12px] leading-[1.4] text-muted">
          Only shows the Pokémon you’ve caught.
        </p>
        <div role="group" aria-label="Dex type filter" className="grid grid-cols-2 gap-x-2">
          {options.map((type) => {
            const pressed = selected === type
            return (
              <button
                key={type ?? 'all'}
                type="button"
                aria-pressed={pressed}
                onClick={() => {
                  onSelect(type)
                  onClose()
                }}
                className={[
                  'flex min-h-11 items-center gap-2 rounded-md px-2 text-left',
                  'font-[family-name:var(--font-label)] text-[14px] leading-none touch-manipulation',
                  pressed ? 'bg-secondary/10 text-text' : 'text-muted active:bg-text/10',
                ].join(' ')}
              >
                {type ? (
                  <span
                    aria-hidden="true"
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: typeColors[type] }}
                  />
                ) : null}
                {type ? typeLabel(type) : 'All types'}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
