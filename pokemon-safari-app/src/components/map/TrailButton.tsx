import { wardenPortrait } from '@/data/wardenArt'
import { PixelButton } from '@/components/PixelButton'
import type { WardenInteraction } from '@/hooks/useWardenInteraction'

type TrailButtonProps = {
  interaction: WardenInteraction
}

/**
 * Biome HUD progress control and trail pass. The button is always available;
 * below the catch threshold the panel is a sighting card, and at the threshold
 * it reveals the Warden and Talk. Progress counts the species caught on the
 * trail the player stands on, so each trail fills on its own.
 */
export function TrailButton({ interaction }: TrailButtonProps) {
  const {
    progress,
    threshold,
    ready,
    panelOpen,
    togglePanel,
    openDuel,
    defeated,
    warden,
    biome,
    trails,
    travelTo,
  } = interaction
  const pipCount = Math.max(1, Math.min(10, threshold))
  // Proportional: a bar fills against the Warden's cap, not against its pips.
  const shown = Math.min(progress, threshold)
  const pips = Math.round((shown / threshold) * pipCount)
  const biomeName = biomeLabel(biome)

  return (
    <div className="pointer-events-none absolute right-[max(12px,env(safe-area-inset-right))] top-[max(12px,env(safe-area-inset-top))] z-20 flex w-[min(280px,calc(100%-24px))] flex-col items-end gap-2">
      <button
        type="button"
        aria-expanded={panelOpen}
        aria-controls="warden-panel"
        aria-label={
          ready
            ? `${biomeName} trail ready, ${shown} of ${threshold} sightings`
            : `${biomeName} trail progress, ${shown} of ${threshold} sightings`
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
              {biome === 'forest' ? 'Trail' : biomeName}
            </span>
            <span className="font-[family-name:var(--font-numeral)] text-[12px] leading-none text-text">
              {shown}/{threshold}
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
            {Array.from({ length: pipCount }, (_, index) => (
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
          aria-label={`${biomeName} trail`}
          className="pointer-events-auto w-full rounded-md border-2 border-text bg-surface p-3 shadow-[4px_4px_0_rgba(26,51,36,0.28)]"
        >
          {ready ? (
            <div className="flex items-start gap-3">
              <img
                src={wardenPortrait(warden.id)}
                alt=""
                aria-hidden="true"
                className="pixelated h-16 w-auto shrink-0"
              />
              <div className="min-w-0">
                <p className="font-[family-name:var(--font-display)] text-[17px] font-bold leading-[1.2] text-text">
                  {warden.name}
                </p>
                <p className="font-[family-name:var(--font-body)] text-[12px] leading-[1.35] text-muted">
                  {warden.title}
                </p>
                <p className="mt-1 font-[family-name:var(--font-body)] text-[13px] leading-[1.4] text-text">
                  {defeated
                    ? 'This trail is open. A new road waits in the trail pass.'
                    : warden.intro}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              <p className="font-[family-name:var(--font-display)] text-[17px] font-bold leading-[1.2] text-text">
                Trail closed
              </p>
              <p className="font-[family-name:var(--font-body)] text-[13px] leading-[1.4] text-text">
                Catch {threshold} Pokémon on this trail to call the Warden. You have {progress}.
              </p>
              <p className="font-[family-name:var(--font-label)] text-[12px] leading-[1.4] text-muted">
                The {biomeName} trail counts only what you catch here.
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

          <div className="mt-3 border-t-2 border-text/20 pt-3">
            <p className="font-[family-name:var(--font-label)] text-[11px] uppercase tracking-[0.1em] text-muted">
              Trail pass
            </p>
            <ul className="mt-1 flex flex-col gap-1">
              {trails.map((trail) => (
                <li key={trail.biome}>
                  <button
                    type="button"
                    disabled={!trail.unlocked || trail.current}
                    aria-current={trail.current ? 'true' : undefined}
                    aria-describedby={
                      trail.lockReason ? `trail-lock-${trail.biome}` : undefined
                    }
                    onClick={() => travelTo(trail.biome)}
                    className={[
                      'flex min-h-11 w-full items-center justify-between gap-2 rounded-md border-2 border-text px-2 py-1 text-left touch-manipulation',
                      trail.current ? 'bg-accent/40' : 'bg-dominant',
                      trail.unlocked && !trail.current ? 'active:bg-text/10' : '',
                      !trail.unlocked ? 'opacity-60' : '',
                    ].join(' ')}
                  >
                    <span className="font-[family-name:var(--font-label)] text-[13px] font-semibold leading-none text-text">
                      {trail.name}
                    </span>
                    <span className="font-[family-name:var(--font-label)] text-[11px] leading-none text-muted">
                      {trail.current
                        ? 'Here'
                        : trail.unlocked
                          ? 'Travel'
                          : 'Locked'}
                    </span>
                  </button>
                  {trail.lockReason ? (
                    <p
                      id={`trail-lock-${trail.biome}`}
                      className="mt-1 font-[family-name:var(--font-label)] text-[11px] leading-[1.4] text-muted"
                    >
                      {trail.lockReason}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function biomeLabel(biome: WardenInteraction['biome']): string {
  if (biome === 'lake') return 'Lake'
  if (biome === 'mountain') return 'Mountain'
  return 'Forest'
}
