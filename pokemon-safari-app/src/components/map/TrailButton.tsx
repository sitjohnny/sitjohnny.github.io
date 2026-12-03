import wardenPortrait from '@/assets/warden/warden-fern.png'
import { PixelButton } from '@/components/PixelButton'
import { FOREST_WARDEN } from '@/data/wardens'
import type { WardenInteraction } from '@/hooks/useWardenInteraction'

type TrailButtonProps = {
  interaction: WardenInteraction
}

/**
 * Forest HUD progress control. The button is always available; below ten
 * catches the panel is a sighting card, and at ten it reveals Fern and Talk.
 */
export function TrailButton({ interaction }: TrailButtonProps) {
  const { progress, ready, panelOpen, togglePanel, openDuel, defeated } = interaction
  const pips = Math.min(10, progress)

  return (
    <div className="pointer-events-none absolute right-[max(12px,env(safe-area-inset-right))] top-[max(12px,env(safe-area-inset-top))] z-20 flex w-[min(280px,calc(100%-24px))] flex-col items-end gap-2">
      <button
        type="button"
        aria-expanded={panelOpen}
        aria-controls="warden-panel"
        aria-label={
          ready
            ? `Forest trail ready, ${progress} of ${FOREST_WARDEN.catchThreshold} catches`
            : `Forest trail progress, ${progress} of ${FOREST_WARDEN.catchThreshold} catches`
        }
        onClick={togglePanel}
        data-ready={ready}
        className={[
          'trail-button pointer-events-auto flex min-h-11 min-w-11 items-center gap-2 rounded-md border-2 border-text px-2 py-1.5 shadow-[2px_2px_0_#1a3324] touch-manipulation',
          ready ? 'trail-button--ready bg-accent' : 'bg-surface',
        ].join(' ')}
      >
        <span className="flex flex-col items-start gap-1">
          <span className="flex items-center gap-1.5">
            <span className="font-[family-name:var(--font-label)] text-[12px] font-semibold leading-none text-text">
              Trail
            </span>
            <span className="font-[family-name:var(--font-numeral)] text-[12px] leading-none text-text">
              {progress}/10
            </span>
            {ready ? (
              <span
                aria-hidden="true"
                className="trail-ready-mark font-[family-name:var(--font-display)] text-[16px] font-bold leading-none text-text"
              >
                !
              </span>
            ) : null}
          </span>
          <span className="flex items-center gap-[2px]" aria-hidden="true">
            {Array.from({ length: 10 }, (_, index) => (
              <span
                key={index}
                className={[
                  'h-1.5 w-1 rounded-[1px] border border-text/50',
                  index < pips ? 'bg-secondary' : 'bg-text/15',
                ].join(' ')}
              />
            ))}
          </span>
        </span>
        <span aria-hidden="true" className="text-[10px] leading-none text-muted">
          {panelOpen ? '▴' : '▾'}
        </span>
      </button>

      {panelOpen ? (
        <div
          id="warden-panel"
          role="region"
          aria-label="Forest trail"
          className="pointer-events-auto w-full rounded-md border-2 border-text bg-surface p-3 shadow-[4px_4px_0_rgba(26,51,36,0.28)]"
        >
          {ready ? (
            <div className="flex items-start gap-3">
              <img
                src={wardenPortrait}
                alt=""
                aria-hidden="true"
                className="pixelated h-16 w-auto shrink-0"
              />
              <div className="min-w-0">
                <p className="font-[family-name:var(--font-display)] text-[17px] font-bold leading-[1.2] text-text">
                  {FOREST_WARDEN.name}
                </p>
                <p className="font-[family-name:var(--font-body)] text-[12px] leading-[1.35] text-muted">
                  {FOREST_WARDEN.title}
                </p>
                <p className="mt-1 font-[family-name:var(--font-body)] text-[13px] leading-[1.4] text-text">
                  {defeated
                    ? 'The Green Trail is open. The Lake road waits beyond.'
                    : 'This trail is older than the trees. Show me you can read it.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              <p className="font-[family-name:var(--font-display)] text-[17px] font-bold leading-[1.2] text-text">
                Trail closed
              </p>
              <p className="font-[family-name:var(--font-body)] text-[13px] leading-[1.4] text-text">
                Catch {FOREST_WARDEN.catchThreshold} Pokémon to call the Warden.
                You have {progress}.
              </p>
              <p className="font-[family-name:var(--font-label)] text-[12px] leading-[1.4] text-muted">
                The Forest remembers every catch in your Pokédex.
              </p>
            </div>
          )}

          <div className="mt-3 flex flex-col gap-2">
            {ready ? (
              <PixelButton
                variant="primary"
                className="w-full"
                onClick={openDuel}
              >
                Talk
              </PixelButton>
            ) : null}
            <PixelButton variant="secondary" className="w-full" onClick={togglePanel}>
              Close
            </PixelButton>
          </div>
        </div>
      ) : null}
    </div>
  )
}
